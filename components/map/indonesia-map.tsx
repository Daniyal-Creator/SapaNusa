"use client";

import type { ReactNode } from "react";
import { Chip } from "@/components/ui/chip";
import { useProvinceMap } from "@/hooks/use-province-map";
import type { MapView } from "@/lib/map/province-map";
import {
  findLanguageByProvince,
  REGIONAL_LANGUAGES,
  type LanguageMode,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.map;

export type MapSelection =
  | { kind: "language"; language: RegionalLanguage }
  | { kind: "soon"; provinceName: string };

type ProvinceMode = LanguageMode | "soon";

const PROVINCE_CLASSES: Record<ProvinceMode, string> = {
  full: "cursor-pointer fill-map-dark stroke-border-deco hover:fill-accent-brown",
  vocab: "cursor-pointer fill-map-mid stroke-border-deco hover:fill-gold",
  soon: "cursor-pointer fill-surface-strong stroke-card-shadow hover:fill-highlight",
};

const SELECTED_CLASSES = "stroke-gold [stroke-width:2.5]";

const LEGEND_SWATCHES: Record<ProvinceMode, string> = {
  full: "bg-map-dark",
  vocab: "bg-map-mid",
  soon: "border border-card-shadow bg-surface-strong",
};

const LANGUAGE_MODES: LanguageMode[] = ["full", "vocab"];

type IndonesiaMapProps = {
  view?: MapView;
  /** Bahasa yang bisa dipilih. Provinsi bahasa lain tampil sebagai segera hadir. */
  languages?: RegionalLanguage[];
  selectedCode: string | null;
  onSelect: (selection: MapSelection) => void;
  toolbar?: ReactNode;
};

export function IndonesiaMap({
  view = "indonesia",
  languages = REGIONAL_LANGUAGES,
  selectedCode,
  onSelect,
  toolbar,
}: IndonesiaMapProps) {
  const mapState = useProvinceMap();

  return (
    <figure className="card flex min-w-0 flex-col gap-3 bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {toolbar}
        <MapLegend
          modes={[
            ...LANGUAGE_MODES.filter((mode) =>
              languages.some((language) => language.mode === mode),
            ),
            "soon",
          ]}
        />
      </div>

      <div className={view === "indonesia" ? "overflow-x-auto" : ""}>
        {mapState.status === "ready" ? (
          <svg
            viewBox={mapState.map.views[view]}
            role="img"
            aria-label={text.label}
            className={`block h-auto w-full ${view === "indonesia" ? "min-w-160" : ""}`}
          >
            {mapState.map.provinces.map((province) => {
              const language = findLanguageByProvince(languages, province.id);
              const isSelected = !!language && language.code === selectedCode;
              return (
                <path
                  key={province.id}
                  d={province.d}
                  strokeWidth={language ? 1.2 : 0.7}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className={`transition-[fill] duration-200 ${PROVINCE_CLASSES[language?.mode ?? "soon"]} ${isSelected ? SELECTED_CLASSES : ""}`}
                  onClick={() =>
                    onSelect(
                      language
                        ? { kind: "language", language }
                        : { kind: "soon", provinceName: province.name },
                    )
                  }
                >
                  <title>
                    {text.provinceTitle(province.name, language?.name)}
                  </title>
                </path>
              );
            })}
          </svg>
        ) : (
          <p
            role="status"
            className="grid aspect-[1000/368] place-items-center text-center font-semibold text-muted"
          >
            {mapState.status === "loading" ? text.loading : text.failed}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-muted">{text.chipsLabel}</span>
        {languages.map((language) => (
          <Chip
            key={language.code}
            selected={language.code === selectedCode}
            onClick={() => onSelect({ kind: "language", language })}
          >
            {language.name}
          </Chip>
        ))}
      </div>

      {mapState.status === "ready" && (
        <figcaption className="text-xs text-muted">
          {mapState.map.attribution}
        </figcaption>
      )}
    </figure>
  );
}

function MapLegend({ modes }: { modes: ProvinceMode[] }) {
  return (
    <ul
      aria-label={text.legend}
      className="flex flex-col gap-1.5 rounded-2xl border-[1.5px] border-border-deco bg-page px-3.5 py-2.5 text-sm font-semibold"
    >
      {modes.map((mode) => (
        <li key={mode} className="flex items-center gap-2">
          <span className={`size-4 rounded ${LEGEND_SWATCHES[mode]}`} />
          {text.modes[mode]}
        </li>
      ))}
    </ul>
  );
}
