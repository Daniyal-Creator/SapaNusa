// Urutan isi Ruang Tunggu muncul bertahap setelah Gerbang Nusantara keluar layar (gaya di globals.css).
// Ditulis utuh supaya Tailwind menemukan kelasnya.
const ENTRANCE_ORDER_CLASSES = {
  roomCode: "[--entrance-order:0]",
  players: "[--entrance-order:1]",
  guide: "[--entrance-order:2]",
  addBot: "[--entrance-order:3]",
  ready: "[--entrance-order:4]",
} as const;

export type GateEntranceItem = keyof typeof ENTRANCE_ORDER_CLASSES;

export function gateEntranceClass(item: GateEntranceItem): string {
  return `gate-entrance-item ${ENTRANCE_ORDER_CLASSES[item]}`;
}
