import { z } from "zod";

/** Pelajaran tempat pengguna berhenti; tautannya dibangun dari ID Unit dan ID Pelajaran (ADR 0001). */
export const comebackLessonSchema = z.object({
  unitId: z.string().min(1),
  lessonId: z.string().min(1),
  title: z.string().min(1),
});

/**
 * Kontrak data "Balik Belajar" antara backend dan sapaan Nusa.
 * Rincian tugas backend ada di .scratch/balik-belajar/.
 */
export const comebackStatusSchema = z.object({
  /** true bila Hari Beruntun terakhir sudah putus (ada satu hari WIB penuh tanpa XP). */
  isStreakBroken: z.boolean(),
  /** Tombol "Lanjut belajar": Pelajaran yang sedang berjalan saat pengguna berhenti. */
  resumeLesson: comebackLessonSchema,
});

export type ComebackLesson = z.infer<typeof comebackLessonSchema>;
export type ComebackStatus = z.infer<typeof comebackStatusSchema>;

/** Data yang dikirim ke sapaan Nusa di dashboard. */
export type ComebackGreeting = {
  resumeLesson: ComebackLesson;
  isSimulation: boolean;
};

export function shouldShowComeback(
  status: ComebackStatus | null,
): status is ComebackStatus {
  return status?.isStreakBroken === true;
}

export function toComebackGreeting(
  { resumeLesson }: ComebackStatus,
  isSimulation: boolean,
): ComebackGreeting {
  return { resumeLesson, isSimulation };
}

export function buildComebackLessonHref({
  unitId,
  lessonId,
}: ComebackLesson): string {
  return `/belajar/${unitId}/${lessonId}`;
}
