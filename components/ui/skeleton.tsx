export function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse bg-surface-strong ${className}`} />;
}
