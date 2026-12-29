const SOUND_WAVE_BAR_DELAYS_SECONDS = [0, 0.15, 0.3, 0.1, 0.25] as const;

type SoundWaveProps = {
  /** Kelas warna batang, misalnya "bg-cta". */
  barClassName?: string;
  className?: string;
};

// Gelombang suara kecil yang bergerak selama suara diputar; diam bila pengguna mematikan animasi.
export function SoundWave({
  barClassName = "bg-cta",
  className = "h-3.5",
}: SoundWaveProps) {
  return (
    <span aria-hidden="true" className={`flex items-end gap-0.5 ${className}`}>
      {SOUND_WAVE_BAR_DELAYS_SECONDS.map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}s` }}
          className={`h-full w-0.75 origin-bottom rounded-sm motion-safe:animate-bar ${barClassName}`}
        />
      ))}
    </span>
  );
}
