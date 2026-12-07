import type { ReactNode } from "react";

type LabeledMeterProps = {
  label: string;
  valueText: string;
  children: ReactNode;
};

export function LabeledMeter({
  label,
  valueText,
  children,
}: LabeledMeterProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap justify-between gap-x-2 text-sm font-bold">
        <span>{label}</span>
        <span className="text-muted">{valueText}</span>
      </div>
      {children}
    </div>
  );
}
