export const LEARNING_MODE_PARAM = "mode";

export const LEARNING_MODES = ["kosakata", "aksara"] as const;

export type LearningMode = (typeof LEARNING_MODES)[number];

export const DEFAULT_LEARNING_MODE: LearningMode = "kosakata";

export function parseLearningMode(
  requested: string | string[] | undefined,
): LearningMode {
  return (
    LEARNING_MODES.find((mode) => mode === requested) ?? DEFAULT_LEARNING_MODE
  );
}

/** Parameter URL untuk mode; mode bawaan tidak ditulis agar tautan lama tetap sama. */
export function learningModeParams(mode: LearningMode): Record<string, string> {
  return mode === DEFAULT_LEARNING_MODE ? {} : { [LEARNING_MODE_PARAM]: mode };
}
