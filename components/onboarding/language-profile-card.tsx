import { Check } from "lucide-react";
import type { ProfileRow } from "@/lib/onboarding-profile";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.onboarding.profile;

type LanguageProfileCardProps = {
  rows: ProfileRow[];
  className?: string;
};

// Terisi sedikit demi sedikit selama onboarding, lalu menjadi ringkasan di layar selesai.
export function LanguageProfileCard({
  rows,
  className = "",
}: LanguageProfileCardProps) {
  return (
    <section
      aria-labelledby="language-profile-title"
      className={`rounded-2xl border-[1.5px] border-border-deco bg-surface px-5 py-4 ${className}`}
    >
      <h2 id="language-profile-title" className="text-lg">
        {text.title}
      </h2>
      <dl className="mt-2 flex flex-col gap-2">
        {rows.map(({ key, label, value }) => (
          <div key={key} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full ${value ? "bg-primary text-page" : "border-[1.5px] border-border-deco"}`}
            >
              {value && <Check className="size-3.5" strokeWidth={3} />}
            </span>
            <div className="min-w-0">
              <dt className="text-sm font-bold text-muted">{label}</dt>
              <dd
                key={value ?? "empty"}
                className={
                  value
                    ? "font-bold motion-safe:animate-speech-pop"
                    : "text-muted"
                }
              >
                {value ?? text.empty}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
