type XpTagProps = {
  xp: number;
  className?: string;
};

/** Angka XP besar dengan label kecil di bawahnya, seperti kolom poin papan klasemen. */
export function XpTag({ xp, className = "" }: XpTagProps) {
  return (
    <span
      className={`flex min-w-14 shrink-0 flex-col items-center rounded-lg bg-surface-strong px-2 py-1 leading-none ${className}`}
    >
      <span className="font-heading text-lg font-extrabold text-heading">
        {xp}
      </span>
      <span className="text-[0.625rem] font-extrabold tracking-wide text-muted">
        XP
      </span>
    </span>
  );
}
