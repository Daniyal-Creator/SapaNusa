type OrnamentProps = {
  className?: string;
};

export function MegaMendung({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 200 100" aria-hidden="true" className={className}>
      <path
        d="M22 82C6 82 6 60 24 58c-4-18 20-26 30-14 4-20 34-24 42-6 10-16 38-12 38 8 18-8 38 6 28 20 22 0 26 16 10 16Z"
        strokeWidth="3"
        className="fill-highlight stroke-border-deco"
      />
      <path
        d="M44 72c0-10 15-10 15 0 0 6-8 6-8 1M96 66c0-12 18-12 18 0 0 7-10 7-10 1"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-border-deco"
      />
    </svg>
  );
}

export function Gunungan({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 96 94" aria-hidden="true" className={className}>
      <path
        d="M48 4C30 22 16 46 12 86h72C80 46 66 22 48 4Z"
        strokeWidth="3"
        className="fill-primary stroke-border-deco"
      />
      <path
        d="M48 22c-8 12-14 28-16 50h32c-2-22-8-38-16-50Z"
        fill="none"
        strokeWidth="2.5"
        className="stroke-gold"
      />
      <circle cx="48" cy="54" r="7" className="fill-gold" />
    </svg>
  );
}
