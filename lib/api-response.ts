const API_ERRORS = {
  unauthorized: { status: 401, message: "Masuk dulu untuk memakai fitur ini." },
  forbidden: { status: 403, message: "Kamu bukan pemain di Room ini." },
  "not-found": { status: 404, message: "Data yang diminta tidak ditemukan." },
  conflict: { status: 409, message: "Permintaan ini sudah tidak berlaku." },
  "invalid-request": { status: 400, message: "Isi permintaan tidak valid." },
  "rate-limited": {
    status: 429,
    message: "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.",
  },
  "server-error": {
    status: 500,
    message: "Terjadi kesalahan di server. Coba lagi sebentar lagi.",
  },
  "service-failed": {
    status: 502,
    message: "Layanan luar sedang bermasalah. Coba lagi sebentar lagi.",
  },
} as const;

export type ApiErrorCode = keyof typeof API_ERRORS;

// Bentuk respons yang sama untuk semua route: { data } atau { error: { code, message } }.
export function jsonData<T>(data: T): Response {
  return Response.json({ data });
}

export function jsonError(code: ApiErrorCode): Response {
  const { status, message } = API_ERRORS[code];
  return Response.json({ error: { code, message } }, { status });
}

// Dilempar logika route untuk menolak permintaan dengan kode yang sudah dikenal klien.
export class ApiError extends Error {
  constructor(readonly code: ApiErrorCode) {
    super(API_ERRORS[code].message);
  }
}

// Menjalankan isi route: ApiError menjadi jawaban berkode, kesalahan lain menjadi 500 tanpa membocorkan detail.
export async function respondWith(
  handle: () => Promise<Response>,
): Promise<Response> {
  try {
    return await handle();
  } catch (error) {
    return jsonError(error instanceof ApiError ? error.code : "server-error");
  }
}
