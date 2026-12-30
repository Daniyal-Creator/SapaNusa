import {
  playSynthSound,
  type SynthSound,
  type SynthTone,
} from "./sound-engine";

export type AnswerOutcome = "correct" | "wrong";

type ChordOptions = Omit<SynthTone, "frequencyHz" | "endFrequencyHz"> & {
  endFrequenciesHz?: readonly number[];
};

function brassChord(
  frequenciesHz: readonly number[],
  { endFrequenciesHz, ...tone }: ChordOptions,
): SynthTone[] {
  return frequenciesHz.map((frequencyHz, index) => ({
    ...tone,
    frequencyHz,
    endFrequencyHz: endFrequenciesHz?.[index],
  }));
}

function brassNote(frequencyHz: number, startSeconds: number): SynthTone {
  return {
    wave: "sawtooth",
    envelope: "swell",
    frequencyHz,
    startSeconds,
    durationSeconds: FANFARE_STEP_SECONDS,
    volume: 0.3,
  };
}

function bell(
  frequencyHz: number,
  startSeconds: number,
  volume: number,
): SynthTone {
  return {
    wave: "triangle",
    envelope: "pluck",
    frequencyHz,
    startSeconds,
    durationSeconds: 0.6,
    volume,
  };
}

function timpani(frequencyHz: number, startSeconds: number): SynthTone {
  return {
    wave: "sine",
    envelope: "pluck",
    frequencyHz,
    endFrequencyHz: frequencyHz / 2,
    startSeconds,
    durationSeconds: 0.6,
    volume: 0.6,
  };
}

const FANFARE_STEP_SECONDS = 0.1;
const FANFARE_CHORD_START = 0.3;
const SAD_CHORD_SECONDS = 0.25;
const SAD_STEP_SECONDS = 0.28;
const SAD_FINAL_START = SAD_STEP_SECONDS * 2;

export const ANSWER_SOUNDS: Record<AnswerOutcome, SynthSound> = {
  // Fanfar kemenangan: tiga nada terompet naik (G4 C5 E5), akor C mayor besar, dentum timpani, dan denting lonceng.
  correct: {
    lowpassHz: 4500,
    tones: [
      brassNote(392, 0),
      brassNote(523.25, FANFARE_STEP_SECONDS),
      brassNote(659.25, FANFARE_STEP_SECONDS * 2),
      ...brassChord([261.63, 392, 523.25], {
        wave: "sawtooth",
        envelope: "swell",
        startSeconds: FANFARE_CHORD_START,
        durationSeconds: 0.9,
        volume: 0.22,
      }),
      ...brassChord([659.25, 783.99], {
        wave: "sawtooth",
        envelope: "swell",
        startSeconds: FANFARE_CHORD_START,
        durationSeconds: 0.9,
        volume: 0.2,
        vibratoHz: 5,
      }),
      timpani(130.81, FANFARE_CHORD_START),
      bell(2093, FANFARE_CHORD_START, 0.16),
      bell(2637, FANFARE_CHORD_START + 0.1, 0.12),
      bell(3136, FANFARE_CHORD_START + 0.2, 0.1),
    ],
  },
  // Terompet sedih yang megah: tiga akor minor turun, akor terakhir merosot sambil bergetar di atas dentum timpani.
  wrong: {
    lowpassHz: 1600,
    tones: [
      ...brassChord([246.94, 329.63, 392], {
        wave: "sawtooth",
        envelope: "swell",
        startSeconds: 0,
        durationSeconds: SAD_CHORD_SECONDS,
        volume: 0.26,
      }),
      ...brassChord([233.08, 311.13, 369.99], {
        wave: "sawtooth",
        envelope: "swell",
        startSeconds: SAD_STEP_SECONDS,
        durationSeconds: SAD_CHORD_SECONDS,
        volume: 0.26,
      }),
      ...brassChord([220, 293.66, 349.23], {
        wave: "sawtooth",
        envelope: "swell",
        endFrequenciesHz: [196, 261.63, 311.13],
        startSeconds: SAD_FINAL_START,
        durationSeconds: 0.8,
        volume: 0.26,
        vibratoHz: 6,
      }),
      timpani(98, SAD_FINAL_START),
    ],
  },
};

export function getAnswerOutcome(
  isCorrect: boolean | null,
): AnswerOutcome | null {
  if (isCorrect === null) return null;
  return isCorrect ? "correct" : "wrong";
}

export function playAnswerSound(outcome: AnswerOutcome) {
  playSynthSound(ANSWER_SOUNDS[outcome]);
}
