import type { ReactNode } from "react";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.room;

type RoomCodeCardProps = {
  roomCode: string;
  invite?: ReactNode;
  className?: string;
};

// Kode Room selalu terlihat di sini; menyalin kode dan link dilakukan lewat pop up undangan.
export function RoomCodeCard({
  roomCode,
  invite,
  className = "",
}: RoomCodeCardProps) {
  return (
    <section
      data-guide-target="room-code"
      className={`card flex flex-col items-center gap-3 self-start p-5 text-center ${className}`}
    >
      <h2 className="text-sm font-bold text-muted">{text.codeLabel}</h2>
      <p className="font-heading text-5xl font-extrabold tracking-[0.2em]">
        {roomCode}
      </p>
      {invite}
      <div className="mt-1 w-full rounded-2xl border border-border-deco/60 bg-surface px-3.5 py-3 text-left">
        <p className="font-heading text-xs font-extrabold tracking-wide text-heading uppercase">
          {text.stepsHeading}
        </p>
        <ol className="mt-2 flex flex-col gap-1.5 text-xs text-muted">
          {text.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-highlight font-heading text-[0.7rem] font-extrabold text-heading">
                {index + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
