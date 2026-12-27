const OWNER_DATE_FORMAT = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Tulisan peraih di kaki medali, misalnya "MANU · 25 DES 2026", agar medalinya terasa milik pribadi. */
export function formatMedalOwner(
  learnerName: string,
  achievedOn: Date,
): string {
  return `${learnerName} · ${OWNER_DATE_FORMAT.format(achievedOn)}`.toUpperCase();
}
