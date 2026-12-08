import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { readEnv } from "@/lib/env";

// Netra Runtime kompatibel dengan format OpenAI; DeepSeek di sana hanya menangani teks.
const NETRA_BASE_URL = "https://api.netra.sh/v1";

export function getTutorModel() {
  const netra = createOpenAICompatible({
    name: "netra",
    baseURL: NETRA_BASE_URL,
    apiKey: readEnv("NETRA_API_KEY"),
    // Netra menolak response_format json_object (400) tetapi menerima json_schema.
    supportsStructuredOutputs: true,
  });
  return netra.chatModel(readEnv("AI_MODEL_ID"));
}
