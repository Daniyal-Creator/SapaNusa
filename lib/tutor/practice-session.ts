import type { Correction } from "./correction";
import type { ImitationResult } from "./imitation";

export const TASKS_PER_SESSION = 5;
export const IMITATION_CHANCES = 2;

export const PRACTICE_METHODS = ["voice", "text"] as const;
export type PracticeMethod = (typeof PRACTICE_METHODS)[number];

export const TUTOR_VERDICTS = [
  "correct",
  "needs-fix",
  "too-short",
  "indonesian",
  "off-topic",
] as const;
export type TutorVerdict = (typeof TUTOR_VERDICTS)[number];

export const TUTOR_TURN_KINDS = [
  "opening",
  "answer",
  "next-task",
  "closing",
] as const;
export type TutorTurnKind = (typeof TUTOR_TURN_KINDS)[number];

export const TASK_OUTCOMES = ["passed", "gave-up"] as const;
/** Cara Tugas Bicara sebelumnya selesai, agar Nusa tahu harus memuji atau menyemangati. */
export type TaskOutcome = (typeof TASK_OUTCOMES)[number];

export type PracticePhase =
  | "choosing-topic"
  | "waiting-for-nusa"
  | "awaiting-answer"
  | "awaiting-imitation"
  | "closing"
  | "finished";

export type PendingImitation = {
  correctSentence: string;
  focusWords: string[];
  chancesLeft: number;
};

export type CorrectionReport = {
  correctSentences: string[];
  missedImitations: string[];
  corrections: Correction[];
};

export type NusaMood = "neutral" | "proud" | "encouraging";

export type PracticeSession = {
  method: PracticeMethod;
  phase: PracticePhase;
  topic: string | null;
  task: string | null;
  /** Jawaban pelajar yang sedang dinilai Nusa. */
  pendingAnswer: string | null;
  taskNumber: number;
  completedTasks: number;
  imitation: PendingImitation | null;
  mood: NusaMood;
  report: CorrectionReport;
};

export type PracticeEvent =
  | { type: "topic-chosen"; topic: string }
  | { type: "task-given"; task: string }
  | { type: "answer-heard"; text: string }
  | { type: "unclear" }
  | {
      type: "answer-judged";
      verdict: TutorVerdict;
      corrections: Correction[];
      correctSentence?: string;
      focusWords?: string[];
    }
  | { type: "imitation-checked"; result: ImitationResult }
  | { type: "method-changed"; method: PracticeMethod }
  | { type: "stopped" }
  | { type: "closed" };

export type PracticeAction =
  | { type: "ask-nusa"; turn: "opening" }
  | { type: "ask-nusa"; turn: "answer"; learnerText: string }
  | {
      type: "ask-nusa";
      turn: "next-task" | "closing";
      previousOutcome?: TaskOutcome;
    }
  | { type: "ask-to-repeat" }
  | { type: "replay-focus-words"; words: string[] }
  | { type: "replay-correct-sentence" }
  | { type: "save-session"; completedTasks: number };

type Step = { session: PracticeSession; actions: PracticeAction[] };

// Batas 80% kata sama dengan aturan lolos tiruan, jadi skor di atasnya berarti hanya kata fokus yang meleset.
const MOSTLY_RIGHT_SCORE = 80;

export function startPracticeSession(method: PracticeMethod): PracticeSession {
  return {
    method,
    phase: "choosing-topic",
    topic: null,
    task: null,
    pendingAnswer: null,
    taskNumber: 0,
    completedTasks: 0,
    imitation: null,
    mood: "neutral",
    report: { correctSentences: [], missedImitations: [], corrections: [] },
  };
}

function unchanged(session: PracticeSession): Step {
  return { session, actions: [] };
}

// Tugas Bicara selesai: lanjut ke tugas berikutnya, atau tutup sesi setelah tugas kelima.
function completeTask(
  session: PracticeSession,
  outcome: TaskOutcome,
  report: CorrectionReport,
): Step {
  const isLastTask = session.taskNumber >= TASKS_PER_SESSION;
  return {
    session: {
      ...session,
      phase: isLastTask ? "closing" : "waiting-for-nusa",
      completedTasks: session.completedTasks + 1,
      imitation: null,
      mood: outcome === "passed" ? "proud" : "encouraging",
      report,
    },
    actions: [
      {
        type: "ask-nusa",
        turn: isLastTask ? "closing" : "next-task",
        previousOutcome: outcome,
      },
    ],
  };
}

function judgeAnswer(
  session: PracticeSession,
  learnerText: string,
  event: Extract<PracticeEvent, { type: "answer-judged" }>,
): Step {
  const report = {
    ...session.report,
    corrections: [...session.report.corrections, ...event.corrections],
  };
  if (event.verdict === "correct") {
    return completeTask(session, "passed", {
      ...report,
      correctSentences: [...report.correctSentences, learnerText],
    });
  }
  if (
    (event.verdict === "needs-fix" || event.verdict === "indonesian") &&
    event.correctSentence
  ) {
    return {
      session: {
        ...session,
        phase: "awaiting-imitation",
        imitation: {
          correctSentence: event.correctSentence,
          focusWords: event.focusWords ?? [],
          chancesLeft: IMITATION_CHANCES,
        },
        mood: "encouraging",
        report,
      },
      actions: [],
    };
  }
  // Jawaban terlalu pendek atau keluar topik: Nusa sudah memancing lewat balasannya, tugasnya tetap sama.
  return unchanged({ ...session, phase: "awaiting-answer", report });
}

function checkImitation(
  session: PracticeSession,
  imitation: PendingImitation,
  result: ImitationResult,
): Step {
  if (result.passed) {
    return completeTask(session, "passed", {
      ...session.report,
      correctSentences: [
        ...session.report.correctSentences,
        imitation.correctSentence,
      ],
    });
  }
  const chancesLeft = imitation.chancesLeft - 1;
  if (chancesLeft === 0) {
    return completeTask(session, "gave-up", {
      ...session.report,
      missedImitations: [
        ...session.report.missedImitations,
        imitation.correctSentence,
      ],
    });
  }
  const onlyFocusWordsMissed =
    result.missedFocusWords.length > 0 && result.score >= MOSTLY_RIGHT_SCORE;
  return {
    session: { ...session, imitation: { ...imitation, chancesLeft } },
    actions: [
      onlyFocusWordsMissed
        ? { type: "replay-focus-words", words: result.missedFocusWords }
        : { type: "replay-correct-sentence" },
    ],
  };
}

export function advancePracticeSession(
  session: PracticeSession,
  event: PracticeEvent,
): Step {
  const { phase } = session;
  const isListening =
    phase === "awaiting-answer" || phase === "awaiting-imitation";

  switch (event.type) {
    case "topic-chosen":
      if (phase !== "choosing-topic") return unchanged(session);
      return {
        session: { ...session, phase: "waiting-for-nusa", topic: event.topic },
        actions: [{ type: "ask-nusa", turn: "opening" }],
      };
    case "task-given":
      if (phase !== "waiting-for-nusa") return unchanged(session);
      return unchanged({
        ...session,
        phase: "awaiting-answer",
        task: event.task,
        taskNumber: session.taskNumber + 1,
      });
    case "answer-heard":
      if (phase !== "awaiting-answer") return unchanged(session);
      return {
        session: {
          ...session,
          phase: "waiting-for-nusa",
          pendingAnswer: event.text,
        },
        actions: [
          { type: "ask-nusa", turn: "answer", learnerText: event.text },
        ],
      };
    case "answer-judged":
      if (phase !== "waiting-for-nusa" || session.pendingAnswer === null) {
        return unchanged(session);
      }
      return judgeAnswer(
        { ...session, pendingAnswer: null },
        session.pendingAnswer,
        event,
      );
    case "unclear":
      if (!isListening) return unchanged(session);
      return { session, actions: [{ type: "ask-to-repeat" }] };
    case "imitation-checked":
      if (phase !== "awaiting-imitation" || !session.imitation) {
        return unchanged(session);
      }
      return checkImitation(session, session.imitation, event.result);
    case "method-changed":
      return unchanged({ ...session, method: event.method });
    case "stopped":
      if (
        phase === "choosing-topic" ||
        phase === "closing" ||
        phase === "finished"
      ) {
        return unchanged(session);
      }
      return {
        session: { ...session, phase: "closing", imitation: null },
        actions: [{ type: "ask-nusa", turn: "closing" }],
      };
    case "closed":
      if (phase !== "closing") return unchanged(session);
      return {
        session: { ...session, phase: "finished" },
        actions: [
          { type: "save-session", completedTasks: session.completedTasks },
        ],
      };
  }
}

export type NusaExpression = NusaMood | "listening" | "thinking";

export function getNusaExpression(
  session: PracticeSession,
  { isRecording }: { isRecording: boolean },
): NusaExpression {
  if (isRecording) return "listening";
  if (session.phase === "waiting-for-nusa") return "thinking";
  return session.mood;
}
