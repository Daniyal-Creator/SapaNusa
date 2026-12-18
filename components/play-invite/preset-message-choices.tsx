import { ChoiceGroup, ChoiceOption } from "@/components/ui/choice-option";
import type { LanguageCode } from "@/lib/languages";
import { PRESET_MESSAGES } from "@/lib/play-invite-messages";
import { UI_TEXT } from "@/lib/ui-text";

type PresetMessageChoicesProps = {
  languageCode: LanguageCode;
  messageId: string;
  onChange: (messageId: string) => void;
};

export function PresetMessageChoices({
  languageCode,
  messageId,
  onChange,
}: PresetMessageChoicesProps) {
  return (
    <ChoiceGroup legend={UI_TEXT.playInvite.messageLegend}>
      {PRESET_MESSAGES[languageCode].map((preset) => (
        <ChoiceOption
          key={preset.id}
          type="radio"
          name="preset-message"
          checked={messageId === preset.id}
          onChange={() => onChange(preset.id)}
        >
          <span lang={languageCode}>{preset.text}</span>
        </ChoiceOption>
      ))}
    </ChoiceGroup>
  );
}
