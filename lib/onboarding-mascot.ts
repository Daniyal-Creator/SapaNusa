import { findHomeLanguage } from "@/lib/regions/home-language";
import { isIndonesianProvince } from "@/lib/regions/provinces";
import { UI_TEXT } from "@/lib/ui-text";
import {
  SPOKEN_LANGUAGE_NAMES,
  type FluencyLevel,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.mascot;

export const NUSA_POSES = [
  "calm",
  "greeting",
  "asking",
  "happy",
  "delighted",
  "cheer",
  "welcome-wave",
  "welcome-cheer",
  "surprised",
  "confused",
  "thumbs-up",
  "jumping",
  "sad",
  "bored",
] as const;
export type NusaPose = (typeof NUSA_POSES)[number];

/** Gerak kepala yang menyertai reaksi: setuju, menolak, atau menimbang. */
export const NUSA_CUES = ["nod", "shake", "think"] as const;
export type NusaCue = (typeof NUSA_CUES)[number];

export type MascotSpeech = {
  text: string;
  /** Diisi saat Nusa bicara dalam bahasa daerah, supaya pembaca layar memakai lafal yang benar. */
  languageCode?: string;
  translation?: string;
};

export type MascotReaction = {
  pose: NusaPose;
  speech: MascotSpeech;
  /** Reaksi meriah yang diiringi konfeti. */
  celebrate?: boolean;
  cue?: NusaCue;
};

export type MascotEvent =
  | { kind: "step-entered"; stepIndex: number; direction: StepDirection }
  | { kind: "origin-missing" }
  | { kind: "province-picked"; province: string }
  | { kind: "regency-picked"; regency: string }
  | {
      kind: "language-added";
      languageName: string;
      /** Semua bahasa yang dikuasai setelah penambahan, termasuk bahasa Lainnya. */
      knownLanguageNames: string[];
    }
  | { kind: "language-removed" }
  | { kind: "other-language-opened" }
  | { kind: "fluency-changed"; languageName: string; fluency: FluencyLevel }
  | {
      kind: "region-greeted";
      greeting: string;
      meaning: string;
      languageCode: string;
    }
  | { kind: "region-unavailable" }
  | { kind: "save-started" }
  | { kind: "save-failed" }
  | { kind: "idle" };

export type StepDirection = "forward" | "back";

// Pose pembuka tiap langkah, urutannya sama dengan UI_TEXT.onboarding.stepNames. Maju ke langkah
// berikutnya disambut senang; kembali ke langkah sebelumnya cukup disapa biasa.
const STEP_POSES: readonly NusaPose[] = ["greeting", "asking", "greeting"];
const STEP_FORWARD_POSE: NusaPose = "happy";

const FLUENCY_POSES: Record<FluencyLevel, NusaPose> = {
  beginner: "happy",
  conversational: "happy",
  fluent: "thumbs-up",
};

// Lebih dari tiga bahasa sudah layak dikagumi; mulai enam, Nusa memuji bahasa tersulit yang dikuasai.
const APPRECIATED_LANGUAGE_COUNT = 4;
const PRAISED_LANGUAGE_COUNT = 6;

// Dari yang paling menantang bagi pelajar: punya aksara sendiri, bunyi yang jarang ada di bahasa Indonesia,
// atau Tingkat Tutur yang rumit (Bali dan Jawa).
const HARD_LANGUAGE_CODES: readonly SpokenLanguageCode[] = [
  "bug",
  "btk",
  "mad",
  "ban",
  "jv",
];
const HARD_LANGUAGE_NAMES = HARD_LANGUAGE_CODES.map(
  (code) => SPOKEN_LANGUAGE_NAMES[code],
);
const ALL_SPOKEN_LANGUAGE_NAMES = Object.values(SPOKEN_LANGUAGE_NAMES);

const REGENCY_PREFIX = /^(Kabupaten|Kota)( Administrasi)? /;

export function getMascotReaction(event: MascotEvent): MascotReaction {
  switch (event.kind) {
    case "step-entered":
      return getStepReaction(event.stepIndex, event.direction);
    case "origin-missing":
      return {
        pose: "confused",
        speech: { text: text.originMissing },
        cue: "think",
      };
    // Busananya berganti: Nusa kaget sekilas, lalu senang.
    case "province-picked":
      return {
        pose: "delighted",
        speech: { text: getProvinceGreeting(event.province) },
        cue: "nod",
      };
    case "regency-picked":
      return {
        pose: "happy",
        speech: { text: text.regencyPicked(shortenRegencyName(event.regency)) },
        cue: "nod",
      };
    case "language-added":
      return getLanguageAddedReaction(
        event.languageName,
        event.knownLanguageNames,
      );
    case "language-removed":
      return { pose: "sad", speech: { text: text.languageRemoved } };
    case "other-language-opened":
      return { pose: "surprised", speech: { text: text.otherLanguageOpened } };
    case "fluency-changed":
      return {
        pose: FLUENCY_POSES[event.fluency],
        speech: {
          text: text.fluencyChanged[event.fluency](event.languageName),
        },
        cue: "nod",
      };
    case "region-greeted":
      return {
        pose: "happy",
        speech: {
          text: event.greeting,
          languageCode: event.languageCode,
          translation: event.meaning,
        },
        cue: "nod",
      };
    case "region-unavailable":
      return {
        pose: "sad",
        speech: { text: text.regionUnavailable },
        cue: "shake",
      };
    case "save-started":
      return { pose: "asking", speech: { text: text.saving }, cue: "think" };
    case "save-failed":
      return {
        pose: "sad",
        speech: { text: text.saveFailed },
        cue: "shake",
      };
    case "idle":
      return { pose: "bored", speech: { text: text.idle } };
  }
}

// Makin banyak bahasa yang dikuasai, makin besar apresiasi Nusa.
export function getLanguageAddedReaction(
  languageName: string,
  knownLanguageNames: string[],
): MascotReaction {
  const count = knownLanguageNames.length;
  const knowsEverySpokenLanguage = ALL_SPOKEN_LANGUAGE_NAMES.every((name) =>
    knownLanguageNames.includes(name),
  );
  if (knowsEverySpokenLanguage) {
    return {
      pose: "jumping",
      speech: { text: text.allLanguagesCelebrated(count) },
      celebrate: true,
    };
  }
  if (count >= PRAISED_LANGUAGE_COUNT) {
    return {
      pose: "thumbs-up",
      speech: { text: praiseLanguages(knownLanguageNames) },
    };
  }
  if (count >= APPRECIATED_LANGUAGE_COUNT) {
    return {
      pose: "surprised",
      speech: { text: text.languagesAppreciated(count, languageName) },
    };
  }
  return {
    pose: "happy",
    speech: { text: text.languageAdded(languageName) },
    cue: "nod",
  };
}

function praiseLanguages(knownLanguageNames: string[]): string {
  const hardest = HARD_LANGUAGE_NAMES.find((name) =>
    knownLanguageNames.includes(name),
  );
  if (!hardest) {
    return text.manyLanguagesPraised(
      knownLanguageNames.length,
      joinNames(knownLanguageNames),
    );
  }
  const others = knownLanguageNames.filter((name) => name !== hardest);
  return text.hardLanguagePraised(hardest, joinNames(others));
}

// "Jawa dan Sunda" atau "Jawa, Sunda, dan Bali", seperti cara orang menyebut daftar.
export function joinNames(names: string[]): string {
  if (names.length <= 2) return names.join(" dan ");
  return `${names.slice(0, -1).join(", ")}, dan ${names.at(-1)}`;
}

function getStepReaction(
  stepIndex: number,
  direction: StepDirection,
): MascotReaction {
  const index = Math.min(Math.max(stepIndex, 0), STEP_POSES.length - 1);
  const isMovingOn = direction === "forward" && index > 0;
  return {
    pose: isMovingOn ? STEP_FORWARD_POSE : STEP_POSES[index],
    speech: { text: text.stepIntros[index] },
  };
}

// Sapaan memakai bahasa daerah yang dominan di provinsi itu; provinsi lain disapa dengan namanya.
export function getProvinceGreeting(province: string): string {
  const homeLanguage = isIndonesianProvince(province)
    ? findHomeLanguage(province, "")
    : null;
  return homeLanguage
    ? text.provinceGreetings[homeLanguage]
    : text.provinceFallback(province);
}

export function shortenRegencyName(regency: string): string {
  return regency.trim().replace(REGENCY_PREFIX, "");
}

type OriginChoice = { province: string; regency: string };

export function describeOriginChange(
  previous: OriginChoice,
  next: OriginChoice,
): MascotEvent | null {
  if (next.province !== previous.province) {
    return { kind: "province-picked", province: next.province };
  }
  if (next.regency && next.regency !== previous.regency) {
    return { kind: "regency-picked", regency: next.regency };
  }
  return null;
}

export type NamedFluency = { name: string; fluency: FluencyLevel };

// Bahasa yang dilepas membuat Nusa sedih dengan nada bercanda, bukan menegur.
export function describeLanguagesChange(
  previous: NamedFluency[],
  next: NamedFluency[],
): MascotEvent | null {
  if (next.length < previous.length) return { kind: "language-removed" };
  const added = next.find(
    (language) => !previous.some(({ name }) => name === language.name),
  );
  if (added) {
    return {
      kind: "language-added",
      languageName: added.name,
      knownLanguageNames: next.map(({ name }) => name),
    };
  }

  const changed = next.find((language) =>
    previous.some(
      ({ name, fluency }) =>
        name === language.name && fluency !== language.fluency,
    ),
  );
  if (!changed) return null;
  return {
    kind: "fluency-changed",
    languageName: changed.name,
    fluency: changed.fluency,
  };
}
