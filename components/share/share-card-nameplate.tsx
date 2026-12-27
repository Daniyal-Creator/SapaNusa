import type { ShareCardFormat } from "@/lib/achievement/share-card";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

// Nama panggilan paling panjang 20 huruf; di atas batas ini hurufnya dikecilkan agar tetap satu baris.
const LONG_NAME_LENGTH = 12;

type NameplateLayout = {
  width: number;
  height: number;
  notch: number;
  label: string;
  name: string;
  longName: string;
  invitation: string;
};

const NAMEPLATE_LAYOUTS: Record<ShareCardFormat, NameplateLayout> = {
  landscape: {
    width: 560,
    height: 150,
    notch: 26,
    label: "text-[19px]",
    name: "text-[50px]",
    longName: "text-[38px]",
    invitation: "mt-[8px] text-[17px]",
  },
  story: {
    width: 940,
    height: 356,
    notch: 52,
    label: "text-[42px]",
    name: "text-[116px]",
    longName: "text-[76px]",
    invitation: "mt-[16px] max-w-[640px] text-[36px] leading-tight",
  },
  square: {
    width: 900,
    height: 238,
    notch: 40,
    label: "text-[30px]",
    name: "text-[80px]",
    longName: "text-[62px]",
    invitation: "mt-[14px] text-[27px]",
  },
};

const PLATE_INSET = 5;
const INNER_LINE_INSET = 18;

/** Bingkai papan nama kayu: persegi panjang dengan keempat sudut melengkung ke dalam. */
function plaquePath(
  width: number,
  height: number,
  notch: number,
  inset: number,
): string {
  const right = width - inset;
  const bottom = height - inset;
  const arc = `A${notch} ${notch} 0 0 0`;

  return [
    `M${inset + notch} ${inset}`,
    `H${right - notch}`,
    `${arc} ${right} ${inset + notch}`,
    `V${bottom - notch}`,
    `${arc} ${right - notch} ${bottom}`,
    `H${inset + notch}`,
    `${arc} ${inset} ${bottom - notch}`,
    `V${inset + notch}`,
    `${arc} ${inset + notch} ${inset}`,
    "Z",
  ].join(" ");
}

type ShareCardNameplateProps = {
  learnerName: string;
  format: ShareCardFormat;
  /** Letak papan nama di kartu. */
  className: string;
};

/** Papan nama di kaki kartu: siapa yang meraih, dan ajakan belajar bareng Nusa. */
export function ShareCardNameplate({
  learnerName,
  format,
  className,
}: ShareCardNameplateProps) {
  const { width, height, notch, ...layout } = NAMEPLATE_LAYOUTS[format];
  const nameClassName =
    learnerName.length > LONG_NAME_LENGTH ? layout.longName : layout.name;

  return (
    <div
      className={`absolute left-1/2 flex -translate-x-1/2 flex-col items-center justify-center ${className}`}
      style={{ width, height }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <path
          d={plaquePath(width, height, notch, PLATE_INSET)}
          strokeWidth="8"
          strokeLinejoin="round"
          className="fill-card stroke-ribbon"
        />
        <path
          d={plaquePath(width, height, notch, INNER_LINE_INSET)}
          strokeWidth="4"
          strokeLinejoin="round"
          className="fill-none stroke-gold"
        />
      </svg>
      <p className={`relative font-bold text-muted ${layout.label}`}>
        {text.cardBylineLabel}
      </p>
      <p
        className={`relative font-heading leading-none font-extrabold whitespace-nowrap ${nameClassName}`}
      >
        {learnerName}
      </p>
      <p
        className={`relative font-bold text-balance text-muted ${layout.invitation}`}
      >
        {text.cardFooter}
      </p>
    </div>
  );
}
