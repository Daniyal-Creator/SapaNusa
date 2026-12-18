import { ONBOARDING_STEP_EMOJIS } from "@/lib/onboarding-steps";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.auth.nextSteps;
const stepNames = UI_TEXT.onboarding.stepNames;

// Pengunjung baru jadi tahu bahwa setelah Daftar masih ada tiga langkah singkat di onboarding.
export function SignUpStepsPreview() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-border-deco bg-card/60 px-3 py-2.5">
      <p className="text-center text-sm font-bold text-heading">
        {text.heading(stepNames.length)}
      </p>
      <ol className="flex items-start justify-center gap-1">
        {stepNames.map((name, index) => (
          <li
            key={name}
            className="flex flex-1 flex-col items-center gap-1 text-center text-xs leading-tight font-semibold text-muted"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-full border-2 border-border-deco bg-surface text-base"
            >
              {ONBOARDING_STEP_EMOJIS[index]}
            </span>
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
