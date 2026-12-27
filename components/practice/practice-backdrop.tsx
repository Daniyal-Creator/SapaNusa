import { NusantaraHorizon } from "@/components/ui/nusantara-horizon";
import { MegaMendung } from "@/components/ui/ornaments";

// Gelembung obrolan dan kilau mengisi ruang kosong di kiri-kanan layar lebar; posisinya dalam persen layar.
const FLOATING_MOTIFS = [
  { kind: "bubble", className: "top-[18%] left-[3%] w-28" },
  {
    kind: "sparkle",
    className: "top-[40%] left-[9%] w-8 [animation-delay:1.2s]",
  },
  {
    kind: "bubble",
    className: "top-[58%] left-[2%] w-20 -scale-x-100 [animation-delay:2.1s]",
  },
  {
    kind: "sparkle",
    className: "top-[74%] left-[7%] w-6 [animation-delay:0.6s]",
  },
  {
    kind: "bubble",
    className: "top-[24%] right-[3%] w-24 -scale-x-100 [animation-delay:0.9s]",
  },
  {
    kind: "sparkle",
    className: "top-[12%] right-[10%] w-7 [animation-delay:1.8s]",
  },
  {
    kind: "bubble",
    className: "top-[52%] right-[4%] w-28 [animation-delay:2.6s]",
  },
  {
    kind: "sparkle",
    className: "top-[70%] right-[9%] w-9 [animation-delay:0.3s]",
  },
] as const;

type FloatingMotifKind = (typeof FLOATING_MOTIFS)[number]["kind"];

export function PracticeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
    >
      <div className="ornament-kawung absolute inset-x-0 top-0 h-32 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-[0.16]" />
      <div className="ornament-kawung absolute inset-y-0 left-0 hidden w-28 [mask-image:linear-gradient(to_right,black,transparent)] opacity-[0.2] lg:block" />
      <div className="ornament-kawung absolute inset-y-0 right-0 hidden w-28 [mask-image:linear-gradient(to_left,black,transparent)] opacity-[0.2] lg:block" />

      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-6 -left-8 w-44 opacity-50 sm:left-8 sm:w-56" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-16 -right-10 w-44 -scale-x-100 opacity-40 sm:right-10 sm:w-56" />
      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-[46%] -left-12 w-40 opacity-30" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-[36%] -right-12 hidden w-44 -scale-x-100 opacity-30 md:block" />

      {FLOATING_MOTIFS.map((motif) => (
        <FloatingMotif
          key={motif.className}
          kind={motif.kind}
          className={`absolute hidden text-border-deco opacity-45 motion-safe:animate-nusa-float xl:block ${motif.className}`}
        />
      ))}

      <NusantaraHorizon
        horizonColor="var(--color-border-deco)"
        className="h-36 sm:h-44 lg:h-52"
      />
    </div>
  );
}

function FloatingMotif({
  kind,
  className,
}: {
  kind: FloatingMotifKind;
  className: string;
}) {
  if (kind === "sparkle") {
    return (
      <svg viewBox="0 0 24 24" className={`fill-current ${className}`}>
        <path d="M12 0 15 9l9 3-9 3-3 9-3-9-9-3 9-3Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 70" className={`fill-current ${className}`}>
      <path
        fillRule="evenodd"
        d="M14 2h72a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H40L24 68V56H14A12 12 0 0 1 2 44V14A12 12 0 0 1 14 2Zm16 27a6 6 0 1 0 0 .1Zm20 0a6 6 0 1 0 0 .1Zm20 0a6 6 0 1 0 0 .1Z"
      />
    </svg>
  );
}
