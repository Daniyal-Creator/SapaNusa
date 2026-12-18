// Urutan sesuai sudut kiri atas, kanan atas, kiri bawah, kanan bawah; motif dicerminkan agar simetris.
const CORNER_PLACEMENTS = [
  "top-1.5 left-1.5",
  "top-1.5 right-1.5 -scale-x-100",
  "bottom-1.5 left-1.5 -scale-y-100",
  "bottom-1.5 right-1.5 -scale-100",
] as const;

type MonumentBodyOrnamentProps = {
  className?: string;
};

/** Hiasan bingkai relief di tepi badan tugu agar area tengah navigasi tetap bersih. */
export function MonumentBodyOrnament({
  className = "hidden lg:block",
}: MonumentBodyOrnamentProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <div className="ornament-kawung absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_22%,transparent_78%,black)] opacity-[0.07]" />
      <div className="ornament-tumpal absolute inset-x-0 top-0 -scale-y-100 opacity-40" />
      <div className="ornament-tumpal absolute inset-x-0 bottom-0 opacity-40" />
      <div className="absolute inset-[7px] rounded-xl border border-gold/40" />
      {CORNER_PLACEMENTS.map((placement) => (
        <CornerScroll key={placement} className={`absolute ${placement}`} />
      ))}
    </div>
  );
}

// Sulur sudut bergaya ukiran kayu Jepara yang membingkai panel badan tugu.
function CornerScroll({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      strokeLinecap="round"
      className={`size-7 ${className}`}
    >
      <path d="M3 25 V9 Q3 3 9 3 H25" strokeWidth="2" className="stroke-gold" />
      <path
        d="M9 17 C9 10 16 9 16 13.5 C16 16.5 12 16.5 12 14"
        strokeWidth="1.6"
        className="stroke-border-deco"
      />
      <circle cx="21" cy="8" r="1.6" className="fill-border-deco" />
      <circle cx="8" cy="21" r="1.6" className="fill-border-deco" />
    </svg>
  );
}
