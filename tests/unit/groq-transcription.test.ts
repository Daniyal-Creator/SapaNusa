import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TranscriptionError, transcribeWithGroq } from "@/lib/speech/groq";

const PRIMARY_MODEL = "whisper-large-v3-turbo";
const FALLBACK_MODEL = "whisper-large-v3";
const RATE_LIMITED = 429;
const SERVER_ERROR = 500;

const request = {
  audio: new Blob(["suara"], { type: "audio/webm" }),
  languageCode: "jv",
  hint: "Sugeng enjing",
} as const;

function heard(text: string): Response {
  return Response.json({
    text,
    segments: [{ avg_logprob: -0.2, no_speech_prob: 0.01 }],
  });
}

function failed(status: number): Response {
  return new Response(null, { status });
}

// Groq tiruan: menjawab sesuai model yang diminta dan mencatat isi setiap permintaan.
function stubGroq(answers: Record<string, () => Response>): FormData[] {
  const sentForms: FormData[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: { body: FormData }) => {
    sentForms.push(init.body);
    return answers[String(init.body.get("model"))]();
  });
  return sentForms;
}

function modelsOf(forms: FormData[]) {
  return forms.map((form) => form.get("model"));
}

describe("transcribeWithGroq", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "kunci-uji");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("uses only the primary model while its quota lasts", async () => {
    const sentForms = stubGroq({ [PRIMARY_MODEL]: () => heard("Matur nuwun") });

    const { transcript } = await transcribeWithGroq(request);

    expect(transcript).toBe("Matur nuwun");
    expect(modelsOf(sentForms)).toEqual([PRIMARY_MODEL]);
  });

  it("sends the same recording to the fallback model when the primary quota runs out", async () => {
    const sentForms = stubGroq({
      [PRIMARY_MODEL]: () => failed(RATE_LIMITED),
      [FALLBACK_MODEL]: () => heard("Matur nuwun"),
    });

    const { transcript } = await transcribeWithGroq(request);

    expect(transcript).toBe("Matur nuwun");
    expect(modelsOf(sentForms)).toEqual([PRIMARY_MODEL, FALLBACK_MODEL]);
    const fallbackForm = sentForms[1];
    expect(await (fallbackForm.get("file") as File).text()).toBe("suara");
    expect(fallbackForm.get("language")).toBe("jv");
    expect(fallbackForm.get("prompt")).toBe("Sugeng enjing");
  });

  it("fails when both models are out of quota", async () => {
    stubGroq({
      [PRIMARY_MODEL]: () => failed(RATE_LIMITED),
      [FALLBACK_MODEL]: () => failed(RATE_LIMITED),
    });

    await expect(transcribeWithGroq(request)).rejects.toThrow(
      TranscriptionError,
    );
  });

  it("does not spend the fallback quota on failures other than quota", async () => {
    const sentForms = stubGroq({ [PRIMARY_MODEL]: () => failed(SERVER_ERROR) });

    await expect(transcribeWithGroq(request)).rejects.toThrow(
      TranscriptionError,
    );
    expect(modelsOf(sentForms)).toEqual([PRIMARY_MODEL]);
  });
});
