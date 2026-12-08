import { generateText, Output } from "ai";
import { z } from "zod";
import type { LanguageCode } from "@/lib/languages";
import {
  alignCorrections,
  correctionSchema,
  type Correction,
} from "@/lib/tutor/correction";
import { getTutorModel } from "./model";
import { buildCorrectionInstructions } from "./prompts";

// Catatan Koreksi untuk satu kalimat pelajar; keluaran AI divalidasi dengan skema yang sama dengan tampilan.
export async function correctSentence(
  sentence: string,
  languageCode: LanguageCode,
): Promise<Correction> {
  const { output } = await generateText({
    model: getTutorModel(),
    instructions: buildCorrectionInstructions(languageCode),
    prompt: sentence,
    output: Output.object({ schema: correctionSchema }),
  });
  return { ...output, learnerSentence: sentence };
}

const sessionCorrectionSchema = z.object({
  sentences: z.array(correctionSchema),
});

// Semua kalimat satu sesi Ruang Peran dikoreksi dalam satu panggilan AI agar hemat token.
export async function correctSentences(
  sentences: string[],
  languageCode: LanguageCode,
): Promise<Correction[]> {
  if (sentences.length === 0) return [];
  const { output } = await generateText({
    model: getTutorModel(),
    instructions: `${buildCorrectionInstructions(languageCode)}\nKoreksi setiap kalimat bernomor berikut, dengan urutan yang sama.`,
    prompt: sentences
      .map((sentence, index) => `${index + 1}. ${sentence}`)
      .join("\n"),
    output: Output.object({ schema: sessionCorrectionSchema }),
  });
  return alignCorrections(sentences, output.sentences);
}
