import type { UI_TEXT } from "@/lib/ui-text";

/** "narrated" sedang dijelaskan Nusa, "hidden" menunggu giliran, "listed" tampil bersama semua bagian lain. */
type SectionDisplay = "narrated" | "hidden" | "listed";

const ITEM_STAGGER_SECONDS = 0.12;

const DISPLAY_CLASSES: Record<SectionDisplay, string> = {
  narrated: "col-start-1 row-start-1",
  hidden: "invisible col-start-1 row-start-1",
  listed: "",
};

type PrivacySectionProps = {
  section: (typeof UI_TEXT.privacy.sections)[number];
  display: SectionDisplay;
};

export function PrivacySection({ section, display }: PrivacySectionProps) {
  const itemMotionClass =
    display === "narrated" ? "motion-safe:animate-speech-pop" : "";

  return (
    <section className={`flex flex-col gap-3 ${DISPLAY_CLASSES[display]}`}>
      <h2 className="text-xl md:text-2xl">{section.heading}</h2>
      <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-heading marker:text-gold">
        {section.items.map((item, index) => (
          <li
            key={item}
            className={itemMotionClass}
            style={{ animationDelay: `${index * ITEM_STAGGER_SECONDS}s` }}
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
