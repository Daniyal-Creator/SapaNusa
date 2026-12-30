// Semua suara dibangkitkan langsung oleh Web Audio, jadi tidak ada satu pun file audio yang harus diunduh.

// "swell" menahan nada seperti tiupan terompet; "pluck" langsung memudar seperti lonceng atau pukulan timpani;
// "pad" muncul dan hilang perlahan untuk alas musik latar.
type ToneEnvelope = "swell" | "pluck" | "pad";

export type SynthTone = {
  wave: OscillatorType;
  envelope: ToneEnvelope;
  frequencyHz: number;
  // Bila diisi, nada meluncur ke frekuensi ini sampai habis.
  endFrequencyHz?: number;
  startSeconds: number;
  durationSeconds: number;
  volume: number;
  vibratoHz?: number;
};

// Semburan derau untuk bunyi benturan; bandpass menentukan apakah terdengar "tak" tajam atau "duk" berat.
export type NoiseBurst = {
  bandpassHz: number;
  startSeconds: number;
  durationSeconds: number;
  volume: number;
};

export type SynthSound = {
  // Saringan lolos-bawah melunakkan gelombang gergaji agar terdengar seperti terompet, bukan dengung.
  lowpassHz: number;
  tones: readonly SynthTone[];
  noises?: readonly NoiseBurst[];
};

export type SoundOutput = { context: AudioContext; input: AudioNode };

// Dua suara yang sedikit sumbang per nada memberi kesan paduan beberapa alat musik.
export const CHORUS_DETUNE_CENTS = [-8, 8] as const;
export const REVERB_SECONDS = 1.6;
export const REVERB_MIX = 0.6;
const ATTACK_SECONDS = { swell: 0.03, pluck: 0.005, pad: 1.5 } as const;
const MAX_RELEASE_SECONDS = { swell: 0.25, pad: 1.5 } as const;
const VIBRATO_DEPTH_RATIO = 0.02;
const MASTER_VOLUME = 0.7;
const COMPRESSOR_THRESHOLD_DB = -18;
const COMPRESSOR_RATIO = 4;
const NOISE_BANDPASS_Q = 1.2;
// Gain eksponensial tidak boleh menyentuh nol, jadi nada memudar ke nilai yang tak terdengar.
const SILENT_VOLUME = 0.0001;

let sharedOutput: SoundOutput | null = null;

// Gema dibuat dari derau yang memudar, jadi kesan ruangan besar ini pun tidak butuh file.
function createReverbImpulse(context: AudioContext): AudioBuffer {
  const length = Math.floor(context.sampleRate * REVERB_SECONDS);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let index = 0; index < length; index++) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 3;
    }
  }
  return impulse;
}

// Kompresor menaikkan kerasnya suara secara merata tanpa membuat puncaknya pecah.
function buildSoundOutput(context: AudioContext): SoundOutput {
  const input = context.createGain();
  const reverb = context.createConvolver();
  const reverbVolume = context.createGain();
  const compressor = context.createDynamicsCompressor();
  const master = context.createGain();

  reverb.buffer = createReverbImpulse(context);
  reverbVolume.gain.value = REVERB_MIX;
  compressor.threshold.value = COMPRESSOR_THRESHOLD_DB;
  compressor.ratio.value = COMPRESSOR_RATIO;
  master.gain.value = MASTER_VOLUME;

  input.connect(compressor);
  input.connect(reverb).connect(reverbVolume).connect(compressor);
  compressor.connect(master).connect(context.destination);
  return { context, input };
}

// Satu AudioContext dipakai bersama karena peramban membatasi jumlahnya per halaman.
export function getSoundOutput(): SoundOutput | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") {
    return null;
  }
  sharedOutput ??= buildSoundOutput(new AudioContext());
  // Suara hanya pelengkap, jadi peramban yang menolak memutar suara dibiarkan senyap.
  if (sharedOutput.context.state === "suspended") {
    sharedOutput.context.resume().catch(() => undefined);
  }
  return sharedOutput;
}

function shapeVolume(
  gain: AudioParam,
  tone: SynthTone,
  startAt: number,
  endAt: number,
) {
  gain.setValueAtTime(SILENT_VOLUME, startAt);
  gain.exponentialRampToValueAtTime(
    tone.volume,
    startAt + ATTACK_SECONDS[tone.envelope],
  );
  if (tone.envelope !== "pluck") {
    const releaseAt =
      endAt -
      Math.min(MAX_RELEASE_SECONDS[tone.envelope], tone.durationSeconds / 2);
    gain.setValueAtTime(tone.volume, releaseAt);
  }
  gain.exponentialRampToValueAtTime(SILENT_VOLUME, endAt);
}

function startOscillator(
  context: AudioContext,
  tone: SynthTone,
  detuneCents: number,
  startAt: number,
  endAt: number,
): OscillatorNode {
  const oscillator = context.createOscillator();
  oscillator.type = tone.wave;
  oscillator.detune.value = detuneCents;
  oscillator.frequency.setValueAtTime(tone.frequencyHz, startAt);
  if (tone.endFrequencyHz !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(
      tone.endFrequencyHz,
      endAt,
    );
  }
  oscillator.start(startAt);
  oscillator.stop(endAt);
  return oscillator;
}

function addVibrato(
  context: AudioContext,
  targets: readonly OscillatorNode[],
  tone: SynthTone & { vibratoHz: number },
  startAt: number,
  endAt: number,
) {
  const wobble = context.createOscillator();
  const depth = context.createGain();
  wobble.frequency.value = tone.vibratoHz;
  depth.gain.value = tone.frequencyHz * VIBRATO_DEPTH_RATIO;
  wobble.connect(depth);
  targets.forEach((target) => depth.connect(target.frequency));
  wobble.start(startAt);
  wobble.stop(endAt);
}

/** Menjadwalkan satu nada; baseTime adalah waktu AudioContext tempat startSeconds dihitung. */
export function scheduleTone(
  context: AudioContext,
  destination: AudioNode,
  tone: SynthTone,
  baseTime: number,
) {
  const startAt = baseTime + tone.startSeconds;
  const endAt = startAt + tone.durationSeconds;
  const volume = context.createGain();
  shapeVolume(volume.gain, tone, startAt, endAt);
  volume.connect(destination);

  const oscillators = CHORUS_DETUNE_CENTS.map((detuneCents) =>
    startOscillator(context, tone, detuneCents, startAt, endAt),
  );
  oscillators.forEach((oscillator) => oscillator.connect(volume));
  if (tone.vibratoHz !== undefined) {
    addVibrato(
      context,
      oscillators,
      { ...tone, vibratoHz: tone.vibratoHz },
      startAt,
      endAt,
    );
  }
}

/** Menjadwalkan satu semburan derau; baseTime sama seperti scheduleTone. */
export function scheduleNoise(
  context: AudioContext,
  destination: AudioNode,
  burst: NoiseBurst,
  baseTime: number,
) {
  const startAt = baseTime + burst.startSeconds;
  const endAt = startAt + burst.durationSeconds;
  const length = Math.ceil(context.sampleRate * burst.durationSeconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < length; index++) {
    samples[index] = Math.random() * 2 - 1;
  }

  const source = context.createBufferSource();
  const bandpass = context.createBiquadFilter();
  const volume = context.createGain();
  source.buffer = buffer;
  bandpass.type = "bandpass";
  bandpass.frequency.value = burst.bandpassHz;
  bandpass.Q.value = NOISE_BANDPASS_Q;
  volume.gain.setValueAtTime(burst.volume, startAt);
  volume.gain.exponentialRampToValueAtTime(SILENT_VOLUME, endAt);

  source.connect(bandpass).connect(volume).connect(destination);
  source.start(startAt);
  source.stop(endAt);
}

export function createLowpass(
  context: AudioContext,
  frequencyHz: number,
): BiquadFilterNode {
  const lowpass = context.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = frequencyHz;
  return lowpass;
}

export function playSynthSound(sound: SynthSound) {
  const output = getSoundOutput();
  if (output === null) return;
  const { context, input } = output;
  const lowpass = createLowpass(context, sound.lowpassHz);
  lowpass.connect(input);
  const baseTime = context.currentTime;
  sound.tones.forEach((tone) => scheduleTone(context, lowpass, tone, baseTime));
  sound.noises?.forEach((burst) =>
    scheduleNoise(context, lowpass, burst, baseTime),
  );
}
