import { Button } from "@/components/ui/button";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { UI_TEXT } from "@/lib/ui-text";
import {
  INDONESIAN_PROVINCES,
  type OriginInput,
} from "@/lib/validators/onboarding";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.origin;

export type OriginDraft = { province: string; regency: string };
export type OriginErrors = Partial<Record<keyof OriginInput, string[]>>;

type OriginStepProps = {
  origin: OriginDraft;
  errors: OriginErrors;
  onChange: (origin: OriginDraft) => void;
  onNext: () => void;
};

export function OriginStep({
  origin,
  errors,
  onChange,
  onNext,
}: OriginStepProps) {
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
      className="flex flex-col gap-5"
    >
      <StepHeading title={text.title} intro={text.intro} />
      <FormField label={text.province} errors={errors.province}>
        {(controlProps) => (
          <select
            {...controlProps}
            value={origin.province}
            onChange={(event) =>
              onChange({ ...origin, province: event.target.value })
            }
            className={INPUT_CLASSES}
          >
            <option value="" disabled>
              {text.provincePlaceholder}
            </option>
            {INDONESIAN_PROVINCES.map((province) => (
              <option key={province}>{province}</option>
            ))}
          </select>
        )}
      </FormField>
      {/* shortcut: kabupaten diketik bebas; ganti dengan pilihan dari tabel wilayah saat database tersedia. */}
      <FormField label={text.regency} errors={errors.regency}>
        {(controlProps) => (
          <input
            {...controlProps}
            value={origin.regency}
            autoComplete="address-level2"
            placeholder={text.regencyPlaceholder}
            onChange={(event) =>
              onChange({ ...origin, regency: event.target.value })
            }
            className={INPUT_CLASSES}
          />
        )}
      </FormField>
      <Button type="submit">{UI_TEXT.onboarding.next}</Button>
    </form>
  );
}
