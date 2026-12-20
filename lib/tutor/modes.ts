export const TUTOR_MODES = ["chat", "correct", "card"] as const;
export type TutorMode = (typeof TUTOR_MODES)[number];
