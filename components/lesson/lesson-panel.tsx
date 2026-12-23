import type { ReactNode } from "react";

type LessonPanelProps = {
  /** Di layar lebar isi panel tampil sebagai kartu-kartu di atas pemandangan, tanpa alas panel. */
  isOpenOnDesktop: boolean;
  children: ReactNode;
};

const OPEN_CLASSES =
  "lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none";
const CLOSED_CLASSES = "lg:rounded-[2rem] lg:px-10 lg:py-6";

/** Panel krem yang menyatukan judul, soal, jawaban, dan tombolnya di depan pemandangan. */
export function LessonPanel({ isOpenOnDesktop, children }: LessonPanelProps) {
  return (
    <section
      className={`relative flex flex-col gap-4 rounded-3xl border-2 border-border-deco bg-page p-4 shadow-popup ${isOpenOnDesktop ? OPEN_CLASSES : CLOSED_CLASSES}`}
    >
      {children}
    </section>
  );
}
