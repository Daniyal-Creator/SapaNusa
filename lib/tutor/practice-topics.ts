import type { Unit } from "@/lib/db/learning";

// Topik Latihan mengikuti Unit yang sudah terbuka, agar kosakatanya sudah pernah dipelajari.
export function listPracticeTopics(units: Unit[]): string[] {
  const firstUnfinished = units.findIndex((unit) =>
    unit.lessons.some((lesson) => !lesson.isCompleted),
  );
  const openUnits =
    firstUnfinished === -1 ? units : units.slice(0, firstUnfinished + 1);
  return openUnits.map((unit) => unit.title);
}

// Topik "Bebas" disampaikan ke Nusa sebagai izin memilih sendiri topik yang cocok.
export const FREE_TOPIC_FOR_NUSA =
  "bebas: pilih sendiri satu topik sehari-hari yang cocok untuk Level pelajar";
