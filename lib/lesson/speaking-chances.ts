export const SPEAKING_CHANCES = 3;

type SpeakingOutcome = "passed" | "retry" | "exhausted";

export type SpeakingVerdict = {
  outcome: SpeakingOutcome;
  chancesLeft: number;
};

// Setiap ucapan yang selesai diperiksa memakai satu Kesempatan. Habis tanpa lulus berarti lanjut tanpa poin.
export function judgeSpeakingAttempt(
  chancesLeft: number,
  passed: boolean,
): SpeakingVerdict {
  const remaining = Math.max(0, chancesLeft - 1);

  if (passed) return { outcome: "passed", chancesLeft: remaining };
  return {
    outcome: remaining > 0 ? "retry" : "exhausted",
    chancesLeft: remaining,
  };
}
