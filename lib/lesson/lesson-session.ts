type LessonPhase = "answering" | "feedback" | "finished";

// Penjelasan menutupi fase yang sedang berjalan, jadi menutupnya kembali ke Soal atau layar hasil yang sama.
export type LessonSession = {
  questionCount: number;
  questionIndex: number;
  phase: LessonPhase;
  results: boolean[];
  showsExplanation: boolean;
  // Diingat agar reset (mengulang atau kembali ke Pelajaran) membuka Penjelasan lagi bila Pelajaran belum selesai.
  startsWithExplanation: boolean;
};

export type LessonEvent =
  | { type: "check"; isCorrect: boolean }
  | { type: "continue" }
  | { type: "reset"; startsWithExplanation?: boolean }
  | { type: "openExplanation" }
  | { type: "closeExplanation" };

type LessonSessionOptions = { startsWithExplanation?: boolean };

export function createLessonSession(
  questionCount: number,
  { startsWithExplanation = false }: LessonSessionOptions = {},
): LessonSession {
  return {
    questionCount,
    questionIndex: 0,
    phase: "answering",
    results: [],
    showsExplanation: startsWithExplanation,
    startsWithExplanation,
  };
}

// Penjelasan hanya boleh dibuka sebelum Soal pertama dijawab atau di layar hasil, agar tidak jadi contekan.
export function canOpenExplanation(session: LessonSession): boolean {
  if (session.showsExplanation) return false;
  if (session.phase === "finished") return true;
  return session.phase === "answering" && session.results.length === 0;
}

export function reduceLessonSession(
  session: LessonSession,
  event: LessonEvent,
): LessonSession {
  switch (event.type) {
    case "openExplanation":
      return canOpenExplanation(session)
        ? { ...session, showsExplanation: true }
        : session;
    case "closeExplanation":
      return session.showsExplanation
        ? { ...session, showsExplanation: false }
        : session;
    case "check":
      return session.phase === "answering" && !session.showsExplanation
        ? {
            ...session,
            phase: "feedback",
            results: [...session.results, event.isCorrect],
          }
        : session;
    case "continue":
      if (session.phase !== "feedback") return session;
      return session.questionIndex === session.questionCount - 1
        ? { ...session, phase: "finished" }
        : {
            ...session,
            phase: "answering",
            questionIndex: session.questionIndex + 1,
          };
    case "reset":
      return createLessonSession(session.questionCount, {
        startsWithExplanation:
          event.startsWithExplanation ?? session.startsWithExplanation,
      });
  }
}

export function getCorrectCount(session: LessonSession): number {
  return session.results.filter(Boolean).length;
}
