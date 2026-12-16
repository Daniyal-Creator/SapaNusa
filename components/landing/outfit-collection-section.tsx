import { OutfitStill } from "@/components/nusa/outfit-still";
import { Ribbon } from "@/components/ui/ribbon";
import { listOutfitCollection } from "@/lib/landing-outfits";
import type { LanguageMode } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.outfitCollection;

const OUTFITS = listOutfitCollection();

const MODE_BADGES: Record<LanguageMode, { label: string; className: string }> =
  {
    full: { label: text.fullBadge, className: "bg-map-dark text-page" },
    vocab: { label: text.vocabBadge, className: "bg-surface text-muted" },
  };

// Deretan baju adat Nusa untuk tiap bahasa di peta. Di HP digeser ke samping, di layar lebar tersusun rapi.
export function OutfitCollectionSection() {
  return (
    <section className="bg-surface">
      <div className="mx-auto flex max-w-content flex-col gap-6 px-5 py-14">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2>
            <Ribbon size="large">{text.heading}</Ribbon>
          </h2>
          <p className="max-w-lg leading-relaxed text-muted">{text.intro}</p>
        </div>

        <ul className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pt-2 pb-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0 lg:grid-cols-10">
          {OUTFITS.map((item) => {
            const badge = MODE_BADGES[item.mode];
            return (
              <li
                key={item.code}
                className="flex w-28 shrink-0 snap-start flex-col items-center gap-1.5 rounded-2xl border-2 border-border-deco bg-card px-2 pt-2 pb-2.5 shadow-card md:w-auto"
              >
                <OutfitStill
                  outfit={item.outfit}
                  sizes="96px"
                  className="w-20 md:w-24"
                />
                <span className="font-heading text-sm font-extrabold text-heading">
                  {item.languageName}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${badge.className}`}
                >
                  {badge.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
