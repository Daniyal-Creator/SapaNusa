import { z } from "zod";

export class ApiRequestError extends Error {
  constructor(readonly code: string) {
    super(`Permintaan API gagal: ${code}.`);
  }
}

const errorBodySchema = z.object({ error: z.object({ code: z.string() }) });

// Memanggil route kita dan membaca { data } dengan skema; respons gagal menjadi ApiRequestError berisi kodenya.
export async function requestApi<T>(
  path: string,
  init: RequestInit,
  dataSchema: z.ZodType<T>,
): Promise<T> {
  const response = await fetch(path, init);
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsedError = errorBodySchema.safeParse(body);
    throw new ApiRequestError(
      parsedError.success
        ? parsedError.data.error.code
        : String(response.status),
    );
  }
  return z.object({ data: dataSchema }).parse(body).data;
}
