import type { ReactNode } from "react";

type RibbonSize = "large" | "small";

const RIBBON_CLIP_PATH =
  "polygon(12px 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0 50%)";

const SIZE_CLASSES: Record<RibbonSize, string> = {
  large: "bg-ribbon px-10 py-2.5 font-heading text-lg font-extrabold",
  small: "bg-primary px-6 py-1.5 text-xs font-bold",
};

type RibbonProps = {
  size?: RibbonSize;
  children: ReactNode;
};

export function Ribbon({ size = "small", children }: RibbonProps) {
  return (
    <span
      className={`inline-block tracking-wider text-page uppercase ${SIZE_CLASSES[size]}`}
      style={{ clipPath: RIBBON_CLIP_PATH }}
    >
      {children}
    </span>
  );
}
