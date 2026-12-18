import { ChevronRight, Search } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { NUSA_MOODS, NUSA_OUTFITS } from "@/components/nusa/rigs";
import { Logo } from "@/components/shell/logo";
import {
  MonumentCrown,
  MonumentPedestal,
} from "@/components/shell/monument-art";
import { MonumentBodyOrnament } from "@/components/shell/monument-body-ornament";
import { Button, IconButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { LabeledMeter } from "@/components/ui/labeled-meter";
import { Gunungan, MegaMendung } from "@/components/ui/ornaments";
import { HealthBar, XpBar } from "@/components/ui/progress-bar";
import { Ribbon } from "@/components/ui/ribbon";
import {
  SIDEBAR_MONUMENTS,
  type SidebarMonument,
} from "@/lib/monument-sidebar";
import { UI_TEXT } from "@/lib/ui-text";
import { OverlayDemo } from "./overlay-demo";

const text = UI_TEXT.catalog;
const SAMPLE_XP = { current: 70, needed: 150 };
const SAMPLE_HEALTH_VALUES = [100, 50, 20];

export const metadata: Metadata = {
  title: text.title,
};

export default function CatalogPage() {
  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-10 px-4 py-10 md:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{text.title}</h1>
        <p className="text-muted">{text.intro}</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-2">
        <CatalogSection title={text.buttonsHeading}>
          <div className="flex flex-wrap items-center gap-3">
            <Button>{text.primaryButton}</Button>
            <Button variant="secondary">{text.secondaryButton}</Button>
            <Button disabled>{text.disabledButton}</Button>
            <IconButton label={text.nextButton}>
              <ChevronRight />
            </IconButton>
            <IconButton label={text.searchButton}>
              <Search />
            </IconButton>
          </div>
        </CatalogSection>

        <CatalogSection title={text.ribbonsHeading}>
          <div className="flex flex-wrap items-center gap-3">
            <Ribbon size="large">{text.largeRibbon}</Ribbon>
            <Ribbon>{text.smallRibbon}</Ribbon>
          </div>
        </CatalogSection>

        <CatalogSection title={text.chipsHeading}>
          <div className="flex flex-wrap gap-2">
            <Chip>{text.defaultChip}</Chip>
            <Chip selected>{text.selectedChip}</Chip>
            <Chip locked>{text.lockedChip}</Chip>
          </div>
        </CatalogSection>

        <CatalogSection title={text.progressHeading}>
          <LabeledMeter
            label={text.xpLabel}
            valueText={UI_TEXT.xpProgress(SAMPLE_XP.current, SAMPLE_XP.needed)}
          >
            <XpBar
              current={SAMPLE_XP.current}
              needed={SAMPLE_XP.needed}
              label={text.xpLabel}
            />
          </LabeledMeter>
          {SAMPLE_HEALTH_VALUES.map((health) => (
            <LabeledMeter
              key={health}
              label={text.healthLabel}
              valueText={String(health)}
            >
              <HealthBar health={health} label={text.healthLabel} />
            </LabeledMeter>
          ))}
        </CatalogSection>

        <CatalogSection title={text.cardHeading}>
          <div className="card flex flex-col gap-1 p-5">
            <h3 className="text-xl">{text.cardTitle}</h3>
            <p className="text-sm text-muted">{text.cardBody}</p>
          </div>
        </CatalogSection>

        <CatalogSection title={text.overlaysHeading}>
          <OverlayDemo />
        </CatalogSection>
      </div>

      <CatalogSection title={text.ornamentsHeading}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <CatalogTile label={text.megaMendung}>
            <MegaMendung className="h-16" />
          </CatalogTile>
          <CatalogTile label={text.gunungan}>
            <Gunungan className="h-16" />
          </CatalogTile>
          <CatalogTile label={text.tumpal}>
            <div className="ornament-tumpal w-full" />
          </CatalogTile>
          <CatalogTile label={text.kawung}>
            <div className="ornament-kawung h-16 w-full rounded-xl" />
          </CatalogTile>
        </div>
      </CatalogSection>

      <CatalogSection title={text.monumentsHeading}>
        <p className="text-muted">{text.monumentsIntro}</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {SIDEBAR_MONUMENTS.map((monument) => (
            <CatalogTile key={monument} label={text.monuments[monument]}>
              <MonumentPreview monument={monument} />
            </CatalogTile>
          ))}
        </div>
      </CatalogSection>

      <CatalogSection title={text.nusaHeading}>
        <p className="text-muted">{text.nusaIntro}</p>
        {NUSA_OUTFITS.map((outfit) => (
          <div key={outfit} className="flex flex-col gap-3">
            <h3 className="text-xl">{text.outfits[outfit]}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
              {NUSA_MOODS.map((mood) => (
                <CatalogTile key={mood} label={text.moods[mood]}>
                  <Nusa outfit={outfit} mood={mood} className="w-24 lg:w-28" />
                </CatalogTile>
              ))}
            </div>
          </div>
        ))}
      </CatalogSection>
    </main>
  );
}

function CatalogSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function CatalogTile({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <figure className="card flex flex-col items-center justify-end gap-3 p-4">
      {children}
      <figcaption className="text-sm font-bold">{label}</figcaption>
    </figure>
  );
}

function MonumentPreview({ monument }: { monument: SidebarMonument }) {
  return (
    <div className="flex w-[164px] flex-col drop-shadow-[0_10px_18px_rgb(75_32_2/0.18)]">
      <MonumentCrown monument={monument} className="-mb-0.5 w-full" />
      <div className="relative mx-[2px] flex h-52 flex-col items-center border-x-[2.2px] border-heading bg-card/98 px-2.5 py-3 shadow-[inset_0_0_0_2.5px_var(--color-surface)]">
        <MonumentBodyOrnament className="block" />
        <div className="relative flex flex-col items-center">
          <Logo className="flex scale-75" />
        </div>
      </div>
      <MonumentPedestal monument={monument} className="-mt-0.5 w-full" />
    </div>
  );
}
