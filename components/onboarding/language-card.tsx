import { Check } from "lucide-react";
import { useId } from "react";

type LanguageCardProps = {
  name: string;
  greeting: string;
  selected: boolean;
  /** Warna pulau asal bahasanya, supaya kelompok bahasa mudah dibedakan. */
  toneClassName: string;
  onToggle: () => void;
};

// Kartu bahasa menampilkan contoh sapaannya supaya pengguna langsung mengenali bahasa itu.
// Nama aksesibelnya tetap nama bahasa saja; sapaannya dibacakan sebagai keterangan.
export function LanguageCard({
  name,
  greeting,
  selected,
  toneClassName,
  onToggle,
}: LanguageCardProps) {
  const greetingId = useId();
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={name}
      aria-describedby={greetingId}
      onClick={onToggle}
      className={`flex min-h-16 flex-col items-start justify-center gap-0.5 rounded-2xl border-2 px-3.5 py-2.5 text-left transition duration-100 ease-out hover:-translate-y-0.5 active:translate-y-0.5 aria-pressed:shadow-[0_3px_0_currentColor] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${toneClassName}`}
    >
      <span className="flex items-center gap-1.5 font-bold text-heading">
        {selected && <Check aria-hidden="true" className="size-4" />}
        {name}
      </span>
      <span id={greetingId} className="text-xs font-medium text-heading italic">
        {greeting}
      </span>
    </button>
  );
}
