// Google mengembalikan error=access_denied ketika pengguna menekan Batal di layar persetujuan.
const CANCELLED_ERROR = "access_denied";

export type GoogleCallback =
  | { kind: "exchange-code"; code: string }
  | { kind: "cancelled" }
  | { kind: "failed" };

// Membaca parameter yang dibawa Supabase ke alamat kembali, sebelum kode ditukar dengan sesi.
export function readGoogleCallback(params: URLSearchParams): GoogleCallback {
  const error = params.get("error");
  if (error === CANCELLED_ERROR) return { kind: "cancelled" };
  if (error) return { kind: "failed" };

  const code = params.get("code");
  return code ? { kind: "exchange-code", code } : { kind: "failed" };
}
