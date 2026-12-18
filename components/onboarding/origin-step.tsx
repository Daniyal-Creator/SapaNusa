import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { SearchCombobox } from "@/components/ui/search-combobox";
import { UI_TEXT } from "@/lib/ui-text";
import { INDONESIAN_PROVINCES } from "@/lib/regions/provinces";
import { listRegencies } from "@/lib/regions/regencies";
import {
  findRegencyByName,
  searchRegencies,
} from "@/lib/regions/regency-search";
import type { OriginInput } from "@/lib/validators/onboarding";
import { NextStepButton } from "./next-step-button";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.origin;

// nickname hanya ada untuk Akun dengan Cara Masuk Google; undefined berarti kolomnya tidak ditampilkan.
export type OriginDraft = {
  province: string;
  regency: string;
  nickname?: string;
};
export type OriginErrors = Partial<
  Record<keyof OriginInput | "nickname", string[]>
>;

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
  const regencies = listRegencies(origin.province);
  const hasProvince = regencies.length > 0;
  const asksNickname = origin.nickname !== undefined;
  const heading = asksNickname ? text.withNickname : text;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
      className="flex flex-col gap-5"
    >
      <StepHeading title={heading.title} intro={heading.intro} />
      {asksNickname && (
        <FormField label={text.nickname} errors={errors.nickname}>
          {(controlProps) => (
            <input
              {...controlProps}
              value={origin.nickname}
              autoComplete="nickname"
              onChange={(event) =>
                onChange({ ...origin, nickname: event.target.value })
              }
              className={INPUT_CLASSES}
            />
          )}
        </FormField>
      )}
      <FormField label={text.province} errors={errors.province}>
        {(controlProps) => (
          <select
            {...controlProps}
            value={origin.province}
            onChange={(event) =>
              // Kota dari provinsi lama tidak berlaku lagi, jadi pilihannya dikosongkan.
              onChange({
                ...origin,
                province: event.target.value,
                regency: "",
              })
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
      <FormField label={text.regency} errors={errors.regency}>
        {(controlProps) => (
          <SearchCombobox
            controlProps={controlProps}
            options={regencies}
            value={origin.regency}
            onChange={(regency) => onChange({ ...origin, regency })}
            search={searchRegencies}
            findExact={findRegencyByName}
            placeholder={
              hasProvince ? text.regencyPlaceholder : text.regencyLocked
            }
            disabled={!hasProvince}
            emptyText={text.regencyEmpty}
            resultCountText={text.regencyResultCount}
          />
        )}
      </FormField>
      <NextStepButton type="submit" />
    </form>
  );
}
