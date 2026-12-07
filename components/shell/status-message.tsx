import type { ReactNode } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";

type StatusMessageProps = {
  mood: NusaMood;
  title: string;
  description: string;
  children?: ReactNode;
};

export function StatusMessage({
  mood,
  title,
  description,
  children,
}: StatusMessageProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <Nusa outfit="jv" mood={mood} className="w-28" />
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted">{description}</p>
      {children}
    </main>
  );
}
