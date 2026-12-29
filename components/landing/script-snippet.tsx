import { SCRIPT_FONT_CLASSES } from "@/components/ui/script-fonts";
import type { RegionalScript } from "@/lib/map/regional-scripts";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.panel;

export function ScriptSnippet({ script }: { script: RegionalScript }) {
  return (
    <figure className="flex flex-col items-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-border-deco bg-page px-4 py-3 text-center">
      <figcaption className="text-xs font-bold tracking-wide text-muted uppercase">
        {text.scriptLabel(script.name)}
      </figcaption>
      <p
        dir={script.direction}
        aria-label={script.latin}
        className={`${SCRIPT_FONT_CLASSES[script.font]} text-3xl leading-relaxed text-heading`}
      >
        {script.text}
      </p>
      <p className="text-sm font-semibold text-muted">{script.latin}</p>
    </figure>
  );
}
