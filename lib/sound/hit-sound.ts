import {
  playSynthSound,
  type SynthSound,
  type SynthTone,
} from "./sound-engine";

const STAB_CHORD_HZ = [130.81, 155.56, 196, 261.63] as const;

// Hentakan terompet C minor yang pendek, seperti aba-aba pukulan telak di film laga.
const brassStab: SynthTone[] = STAB_CHORD_HZ.map((frequencyHz) => ({
  wave: "sawtooth",
  envelope: "swell",
  frequencyHz,
  startSeconds: 0,
  durationSeconds: 0.45,
  volume: 0.12,
}));

// Benturan keris yang megah: ledakan derau, dentum rendah, gong yang bergema, hentakan terompet, dan denting logam.
export const HIT_SOUND: SynthSound = {
  lowpassHz: 5000,
  noises: [
    { bandpassHz: 3000, startSeconds: 0, durationSeconds: 0.25, volume: 0.35 },
    { bandpassHz: 300, startSeconds: 0, durationSeconds: 0.5, volume: 0.4 },
  ],
  tones: [
    {
      wave: "sine",
      envelope: "pluck",
      frequencyHz: 120,
      endFrequencyHz: 35,
      startSeconds: 0,
      durationSeconds: 0.7,
      volume: 0.5,
    },
    {
      wave: "sine",
      envelope: "pluck",
      frequencyHz: 82,
      startSeconds: 0,
      durationSeconds: 1.4,
      volume: 0.25,
    },
    {
      wave: "sine",
      envelope: "pluck",
      frequencyHz: 170,
      startSeconds: 0,
      durationSeconds: 1,
      volume: 0.12,
    },
    ...brassStab,
    {
      wave: "triangle",
      envelope: "pluck",
      frequencyHz: 1250,
      startSeconds: 0.01,
      durationSeconds: 0.55,
      volume: 0.2,
    },
    {
      wave: "triangle",
      envelope: "pluck",
      frequencyHz: 1870,
      startSeconds: 0.01,
      durationSeconds: 0.45,
      volume: 0.14,
    },
  ],
};

export function playHitSound() {
  playSynthSound(HIT_SOUND);
}
