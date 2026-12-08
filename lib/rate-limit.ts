export type RateLimit = { maxRequests: number; windowMs: number };

type RateLimitSlot = { isAllowed: boolean; recentRequests: number[] };

// Sliding window: hanya permintaan dalam jendela waktu terakhir yang dihitung.
export function takeRateLimitSlot(
  recentRequests: number[],
  now: number,
  { maxRequests, windowMs }: RateLimit,
): RateLimitSlot {
  const stillRecent = recentRequests.filter((time) => now - time < windowMs);
  if (stillRecent.length >= maxRequests) {
    return { isAllowed: false, recentRequests: stillRecent };
  }
  return { isAllowed: true, recentRequests: [...stillRecent, now] };
}

// Batas untuk route yang memanggil layanan berbayar (AI dan transkripsi), demi melindungi kuota.
const PAID_SERVICE_LIMIT: RateLimit = { maxRequests: 20, windowMs: 60_000 };

const globalForRateLimit = globalThis as typeof globalThis & {
  sapanusaRequestTimes?: Map<string, number[]>;
};

// shortcut: hitungan disimpan di memori tiap instance server, jadi di serverless batasnya per instance. Pindahkan ke tabel bila kuota benar-benar terancam.
export function allowPaidServiceRequest(userId: string): boolean {
  const requestTimes = (globalForRateLimit.sapanusaRequestTimes ??= new Map());
  const slot = takeRateLimitSlot(
    requestTimes.get(userId) ?? [],
    Date.now(),
    PAID_SERVICE_LIMIT,
  );
  requestTimes.set(userId, slot.recentRequests);
  return slot.isAllowed;
}
