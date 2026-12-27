import type { ReactNode } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";

type StatusLayoutProps = {
  mascot: ReactNode;
  title: string;
  description: string;
  /** Isi berada di tengah layar; hanya untuk halaman tanpa kepala atau navigasi. */
  isCentered?: boolean;
  children?: ReactNode;
};

/** Susunan layar status: maskot di atas judul, keterangan, dan tombolnya. */
export function StatusLayout({
  mascot,
  title,
  description,
  isCentered = false,
  children,
}: StatusLayoutProps) {
  return (
    <main
      className={`mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 text-center ${isCentered ? "min-h-dvh justify-center py-8" : "py-16"}`}
    >
      {mascot}
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted">{description}</p>
      {children}
    </main>
  );
}

type StatusMessageProps = Omit<StatusLayoutProps, "mascot"> & {
  mood: NusaMood;
};

export function StatusMessage({ mood, ...content }: StatusMessageProps) {
  return (
    <StatusLayout
      mascot={<Nusa outfit="jv" mood={mood} className="w-28" />}
      {...content}
    />
  );
}
