// Siluet bukit tipis di dasar hero, jalan masuk ke section berikutnya (Kenalan, lalu Peta Bahasa).
// Lapisan paling depan memakai warna latar section Kenalan supaya sambungannya mulus.
export function HeroHills({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 70C140 30 260 34 380 58C520 20 660 18 800 52C930 24 1080 22 1220 50C1320 34 1390 38 1440 46V120H0Z"
        className="fill-paddy-light/35"
      />
      <path
        d="M0 92C180 62 300 66 460 86C620 56 780 60 940 84C1100 62 1260 64 1440 80V120H0Z"
        className="fill-paddy/25"
      />
      <path
        d="M0 108C240 94 420 96 720 106C1000 94 1220 96 1440 104V120H0Z"
        className="fill-surface"
      />
    </svg>
  );
}
