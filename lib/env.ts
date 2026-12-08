// Membaca variabel lingkungan wajib; gagal di awal lebih jelas daripada panggilan layanan yang gagal diam-diam.
export function readEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variabel lingkungan ${name} belum diisi.`);
  return value;
}
