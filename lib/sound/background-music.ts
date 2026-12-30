import { isMusicEnabled, subscribeMusicPreference } from "./music-preference";
import {
  createLowpass,
  getSoundOutput,
  scheduleNoise,
  scheduleTone,
  type NoiseBurst,
  type SynthTone,
} from "./sound-engine";

// Musik latar gamelan Jawa yang santai, dirangkai acak di perangkat dari laras slendro: tanpa file, tanpa unduhan.
// Laras slendro membagi satu oktaf menjadi lima langkah yang hampir sama besar (sekitar 240 sen).
const SLENDRO_STEPS_PER_OCTAVE = 5;
const SLENDRO_BASE_HZ = 220;
export const SLENDRO_SCALE_HZ = Array.from(
  { length: SLENDRO_STEPS_PER_OCTAVE * 2 },
  (_, step) => SLENDRO_BASE_HZ * 2 ** (step / SLENDRO_STEPS_PER_OCTAVE),
);
// Nada seleh (nada akhir gongan) supaya setiap pukulan gong jatuh di nada dasar.
const SELEH_INDEX = SLENDRO_STEPS_PER_OCTAVE;
const BALUNGAN_STEPS = [-2, -1, -1, 1, 1, 2] as const;
const REST_CHANCE = 0.15;
const SULING_CHANCE = 0.6;

const BEAT_SECONDS = 0.9;
const HALF_BEAT_SECONDS = BEAT_SECONDS / 2;
const GATRA_BEATS = 4;
const GONGAN_BEATS = 16;
const SULING_EVERY_BEATS = 8;
const GONG_HZ = 55;
// Gong dipukul berpasangan dengan nada sedikit sumbang agar terdengar "ombak" yang berdengung.
const GONG_OVERTONE_RATIO = 2.01;
// Bilah logam gamelan punya nada atas yang tidak harmonis; dua rasio ini yang memberi warna "ting" khasnya.
const METAL_OVERTONE_RATIOS = [2.76, 5.4] as const;

type KendangStroke = "dhung" | "tak";
// Pola kendang per setengah ketukan selama satu gatra (empat ketukan).
const KENDANG_PATTERN: readonly (KendangStroke | null)[] = [
  "dhung",
  null,
  null,
  "tak",
  "dhung",
  "dhung",
  null,
  "tak",
];

// Samar tapi tetap terdengar; saat Nusa bicara atau mikrofon merekam, musik turun lagi.
const MUSIC_VOLUME = 0.12;
const QUIET_VOLUME_RATIO = 0.2;
const MUSIC_LOWPASS_HZ = 4000;
const VOLUME_GLIDE_SECONDS = 0.4;
const FADE_OUT_SECONDS = 1.2;
const FIRST_BEAT_DELAY_SECONDS = 0.1;
const SCHEDULE_AHEAD_SECONDS = 0.6;
const SCHEDULER_INTERVAL_MS = 200;

type MusicPlayer = {
  context: AudioContext;
  bus: GainNode;
  intervalId: ReturnType<typeof setInterval>;
  nextBeatTime: number;
  beatIndex: number;
  balunganIndex: number;
};

type BeatSound = { tones: SynthTone[]; noises: NoiseBurst[] };

let player: MusicPlayer | null = null;
let screenCount = 0;
let quietCount = 0;
let unsubscribePreference: (() => void) | null = null;

/** Nada balungan berikutnya: null berarti diam satu ketukan, selain itu indeks nada di SLENDRO_SCALE_HZ. */
export function nextBalunganIndex(
  currentIndex: number,
  beatIndex: number,
  random: () => number,
): number | null {
  if (beatIndex % GONGAN_BEATS === 0) return SELEH_INDEX;
  if (random() < REST_CHANCE) return null;
  const step = BALUNGAN_STEPS[Math.floor(random() * BALUNGAN_STEPS.length)];
  return Math.min(
    SLENDRO_SCALE_HZ.length - 1,
    Math.max(0, currentIndex + step),
  );
}

function metallophone(
  frequencyHz: number,
  volume: number,
  durationSeconds: number,
  startSeconds = 0,
): SynthTone[] {
  const base: SynthTone = {
    wave: "sine",
    envelope: "pluck",
    frequencyHz,
    startSeconds,
    durationSeconds,
    volume,
  };
  return [
    base,
    ...METAL_OVERTONE_RATIOS.map((ratio, index) => ({
      ...base,
      frequencyHz: frequencyHz * ratio,
      durationSeconds: durationSeconds / (index + 2),
      volume: volume / (3 * (index + 1)),
    })),
  ];
}

function gong(): SynthTone[] {
  const base: SynthTone = {
    wave: "sine",
    envelope: "pluck",
    frequencyHz: GONG_HZ,
    startSeconds: 0,
    durationSeconds: 4.5,
    volume: 0.5,
  };
  return [
    base,
    {
      ...base,
      frequencyHz: GONG_HZ * GONG_OVERTONE_RATIO,
      durationSeconds: 3,
      volume: 0.15,
    },
  ];
}

// Suling bambu sesekali melantunkan nada panjang yang bergetar di atas gamelan.
function suling(frequencyHz: number): SynthTone {
  return {
    wave: "sine",
    envelope: "swell",
    frequencyHz: frequencyHz * 2,
    startSeconds: 0,
    durationSeconds: BEAT_SECONDS * 2,
    volume: 0.07,
    vibratoHz: 5,
  };
}

function kendang(stroke: KendangStroke, startSeconds: number): BeatSound {
  if (stroke === "tak") {
    return {
      tones: [],
      noises: [
        { bandpassHz: 2000, startSeconds, durationSeconds: 0.06, volume: 0.25 },
      ],
    };
  }
  return {
    tones: [
      {
        wave: "sine",
        envelope: "pluck",
        frequencyHz: 110,
        endFrequencyHz: 70,
        startSeconds,
        durationSeconds: 0.3,
        volume: 0.35,
      },
    ],
    noises: [],
  };
}

function getKendangSound(beatIndex: number): BeatSound {
  const sound: BeatSound = { tones: [], noises: [] };
  const firstHalf = (beatIndex % GATRA_BEATS) * 2;
  [0, 1].forEach((half) => {
    const stroke = KENDANG_PATTERN[firstHalf + half];
    if (stroke === null) return;
    const hit = kendang(stroke, half * HALF_BEAT_SECONDS);
    sound.tones.push(...hit.tones);
    sound.noises.push(...hit.noises);
  });
  return sound;
}

function getBeatSound(
  beatIndex: number,
  balunganIndex: number | null,
  random: () => number,
): BeatSound {
  const sound = getKendangSound(beatIndex);
  if (beatIndex % GONGAN_BEATS === 0) sound.tones.push(...gong());
  if (balunganIndex === null) return sound;

  const frequencyHz = SLENDRO_SCALE_HZ[balunganIndex];
  const nextFrequencyHz =
    SLENDRO_SCALE_HZ[Math.min(balunganIndex + 1, SLENDRO_SCALE_HZ.length - 1)];
  // Saron memainkan balungan, bonang menganyam dua nada satu oktaf di atasnya.
  sound.tones.push(...metallophone(frequencyHz, 0.22, 1.2));
  sound.tones.push(...metallophone(frequencyHz * 2, 0.08, 0.6));
  sound.tones.push(
    ...metallophone(nextFrequencyHz * 2, 0.08, 0.6, HALF_BEAT_SECONDS),
  );
  // Kenong menandai akhir setiap gatra.
  if (beatIndex % GATRA_BEATS === GATRA_BEATS - 1) {
    sound.tones.push(...metallophone(frequencyHz / 2, 0.2, 2));
  }
  if (beatIndex % SULING_EVERY_BEATS === 2 && random() < SULING_CHANCE) {
    sound.tones.push(suling(frequencyHz));
  }
  return sound;
}

function scheduleAhead(current: MusicPlayer) {
  const { context, bus } = current;
  if (context.state === "suspended") context.resume().catch(() => undefined);
  const horizon = context.currentTime + SCHEDULE_AHEAD_SECONDS;
  while (current.nextBeatTime < horizon) {
    const balunganIndex = nextBalunganIndex(
      current.balunganIndex,
      current.beatIndex,
      Math.random,
    );
    if (balunganIndex !== null) current.balunganIndex = balunganIndex;
    const { tones, noises } = getBeatSound(
      current.beatIndex,
      balunganIndex,
      Math.random,
    );
    tones.forEach((tone) =>
      scheduleTone(context, bus, tone, current.nextBeatTime),
    );
    noises.forEach((burst) =>
      scheduleNoise(context, bus, burst, current.nextBeatTime),
    );
    current.nextBeatTime += BEAT_SECONDS;
    current.beatIndex += 1;
  }
}

function getTargetVolume() {
  return quietCount > 0 ? MUSIC_VOLUME * QUIET_VOLUME_RATIO : MUSIC_VOLUME;
}

function startPlayer(): MusicPlayer | null {
  const output = getSoundOutput();
  if (output === null) return null;
  const { context, input } = output;
  const bus = context.createGain();
  bus.gain.value = 0;
  bus.connect(createLowpass(context, MUSIC_LOWPASS_HZ)).connect(input);

  const started: MusicPlayer = {
    context,
    bus,
    intervalId: setInterval(
      () => scheduleAhead(started),
      SCHEDULER_INTERVAL_MS,
    ),
    nextBeatTime: context.currentTime + FIRST_BEAT_DELAY_SECONDS,
    beatIndex: 0,
    balunganIndex: SELEH_INDEX,
  };
  scheduleAhead(started);
  return started;
}

function stopPlayer({ context, bus, intervalId }: MusicPlayer) {
  clearInterval(intervalId);
  bus.gain.setTargetAtTime(0, context.currentTime, FADE_OUT_SECONDS / 3);
  setTimeout(() => bus.disconnect(), FADE_OUT_SECONDS * 1000);
}

function refreshMusic() {
  const shouldPlay = screenCount > 0 && isMusicEnabled();
  if (shouldPlay && player === null) player = startPlayer();
  if (!shouldPlay && player !== null) {
    stopPlayer(player);
    player = null;
  }
  player?.bus.gain.setTargetAtTime(
    getTargetVolume(),
    player.context.currentTime,
    VOLUME_GLIDE_SECONDS,
  );
}

/** Dipanggil oleh layar yang memakai musik latar; musik berhenti saat layar terakhir ditutup. */
export function attachMusicScreen(): () => void {
  screenCount += 1;
  unsubscribePreference ??= subscribeMusicPreference(refreshMusic);
  refreshMusic();
  return () => {
    screenCount -= 1;
    refreshMusic();
  };
}

/** Memelankan musik selama ada suara lain yang lebih penting, seperti Nusa bicara atau mikrofon merekam. */
export function holdMusicQuiet(): () => void {
  quietCount += 1;
  refreshMusic();
  return () => {
    quietCount -= 1;
    refreshMusic();
  };
}
