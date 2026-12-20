import { Output, streamText } from "ai";
import type { TutorTurnKind } from "@/lib/tutor/practice-session";
import {
  findFinishedLines,
  settleTurn,
  tutorTurnOutputSchema,
  type TutorTurnEvent,
} from "@/lib/tutor/tutor-turn";
import type { TutorTurnRequest } from "@/lib/validators/tutor";
import { getTutorModel } from "./model";
import { buildGuideInstructions } from "./prompts";

// Cukup untuk beberapa kalimat ucapan beserta kolom penilaian dalam JSON.
const MAX_TURN_TOKENS = 700;

// Giliran tanpa jawaban pelajar tetap butuh pesan terakhir dari pengguna agar model membalas.
const TURN_CUES: Record<Exclude<TutorTurnKind, "answer">, string> = {
  opening: "Mulai sesinya, Nusa.",
  "next-task": "Lanjut ke tugas berikutnya.",
  closing: "Aku mau menutup sesi.",
};

type Learner = { level: number; nickname: string };

// Kalimat dikirim begitu utuh agar suara Nusa bisa mulai sebelum seluruh keluaran selesai ditulis.
export async function* streamGuideTurn(
  request: TutorTurnRequest,
  learner: Learner,
): AsyncGenerator<TutorTurnEvent> {
  const result = streamText({
    model: getTutorModel(),
    instructions: buildGuideInstructions({ ...request, ...learner }),
    messages: [
      ...request.history.map(({ role, text }) => ({
        role: role === "learner" ? ("user" as const) : ("assistant" as const),
        content: text,
      })),
      {
        role: "user" as const,
        content:
          request.turn === "answer"
            ? (request.learnerText ?? "")
            : TURN_CUES[request.turn],
      },
    ],
    output: Output.object({ schema: tutorTurnOutputSchema }),
    maxOutputTokens: MAX_TURN_TOKENS,
  });

  let sentCount = 0;
  try {
    for await (const partial of result.partialOutputStream) {
      for (const line of findFinishedLines(partial, sentCount)) {
        yield { type: "line", line };
      }
      sentCount = Math.max(sentCount, (partial.lines?.length ?? 0) - 1);
    }
    const rawOutput = await result.output;
    const output =
      request.learnerText === undefined
        ? rawOutput
        : settleTurn(rawOutput, request.learnerText);
    for (const line of output.lines.slice(sentCount)) {
      yield { type: "line", line };
    }
    yield { type: "result", output };
  } catch {
    yield { type: "error" };
  }
}
