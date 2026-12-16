// Coretan tangan di hero: garis bawah stabilo dan panah "klik sini!". Hiasan saja, jadi aria-hidden.
type DoodleProps = {
  className?: string;
};

export function ScribbleUnderline({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 220 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 15C48 6 98 5 140 9c26 2 50 4 76-2"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-cta"
      />
      <path
        d="M22 20c44-5 92-6 150-3"
        fill="none"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="stroke-cta/60"
      />
    </svg>
  );
}

export function ClickHereArrow({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 64 40"
      aria-hidden="true"
      fill="none"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M60 30C46 34 26 30 12 14" className="stroke-muted" />
      <path d="M8 24 10 10l14 3" className="stroke-muted" />
    </svg>
  );
}
