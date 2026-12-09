"use client";

import { ArrowLeft, ChevronDown, ZoomOut } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import { useProvinceMap } from "@/hooks/use-province-map";
import {
  computeZoomTransform,
  getPathBounds,
  IDENTITY_ZOOM,
  parseViewBox,
} from "@/lib/map/map-zoom";
import type { MapView } from "@/lib/map/province-map";
import {
  findCitiesByProvince,
  findLanguageByProvince,
  REGIONAL_LANGUAGES,
  type LanguageMode,
  type RegionalCity,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.map;

export type MapSelection =
  | { kind: "language"; language: RegionalLanguage; provinceId?: string }
  | { kind: "soon"; provinceName: string; provinceId?: string };

type ProvinceMode = LanguageMode | "soon";

const PROVINCE_CLASSES: Record<ProvinceMode, string> = {
  full: "cursor-pointer fill-map-dark stroke-border-deco hover:fill-accent-brown",
  vocab: "cursor-pointer fill-map-mid stroke-border-deco hover:fill-gold",
  soon: "cursor-pointer fill-surface-strong stroke-card-shadow hover:fill-highlight",
};

const SELECTED_CLASSES = "fill-gold stroke-page [stroke-width:2.2]";
const DIMMED_OPACITY = 0.18;
const ZOOM_TRANSITION = "transform 850ms cubic-bezier(0.16, 1, 0.3, 1)";
const OVERLAY_ZOOM_CENTER_X_RATIO = 0.35;
const DEFAULT_ZOOM_CENTER_X_RATIO = 0.5;
const LABEL_MIN_WIDTH = 114;
const LABEL_PADDING_X = 24;
const CITY_CHAR_WIDTH = 7;
const LANGUAGE_CHAR_WIDTH = 6;
const PARENTHETICAL_PATTERN = /\s*\([^)]*\)/g;

const LEGEND_SWATCHES: Record<ProvinceMode, string> = {
  full: "bg-map-dark",
  vocab: "bg-map-mid",
  soon: "border border-card-shadow bg-surface-strong",
};

const LANGUAGE_MODES: LanguageMode[] = ["full", "vocab"];
const OVERVIEW_PIN_CODES = new Set([
  "jv",
  "su",
  "bew",
  "ace",
  "min",
  "ban",
  "kty",
  "bug",
  "pap",
]);

type IndonesiaMapProps = {
  view?: MapView;
  /** Bahasa yang bisa dipilih. Provinsi bahasa lain tampil sebagai segera hadir. */
  languages?: RegionalLanguage[];
  selectedCode: string | null;
  selectedProvinceId?: string | null;
  selectedCityId?: string | null;
  isZoomed?: boolean;
  enableZoom?: boolean;
  onSelect: (selection: MapSelection) => void;
  onSelectCity?: (city: RegionalCity) => void;
  onResetZoom?: () => void;
  toolbar?: ReactNode;
  overlayPanel?: ReactNode;
};

export function IndonesiaMap({
  view = "indonesia",
  languages = REGIONAL_LANGUAGES,
  selectedCode,
  selectedProvinceId = null,
  selectedCityId = null,
  isZoomed = false,
  enableZoom,
  onSelect,
  onSelectCity,
  onResetZoom,
  toolbar,
  overlayPanel,
}: IndonesiaMapProps) {
  const mapState = useProvinceMap();
  const zoomEnabled = enableZoom ?? view === "indonesia";

  const { viewBoxRect, provincesWithBounds } = useMemo(() => {
    if (mapState.status !== "ready") {
      return {
        viewBoxRect: parseViewBox(""),
        provincesWithBounds: [],
      };
    }

    const rect = parseViewBox(mapState.map.views[view]);
    const enriched = mapState.map.provinces
      .map((province) => ({
        ...province,
        bounds: getPathBounds(province.d),
      }))
      // Provinsi besar di bawah, provinsi kecil (DKI Jakarta, DIY, Bali) di atas agar selalu mudah diklik.
      .sort((first, second) => second.bounds.area - first.bounds.area);

    return { viewBoxRect: rect, provincesWithBounds: enriched };
  }, [mapState, view]);

  const activeProvince = useMemo(() => {
    if (!selectedProvinceId) return null;
    return (
      provincesWithBounds.find(
        (province) => province.id === selectedProvinceId,
      ) ?? null
    );
  }, [provincesWithBounds, selectedProvinceId]);

  const zoomTransform = useMemo(() => {
    if (!zoomEnabled || !isZoomed || !activeProvince) {
      return IDENTITY_ZOOM;
    }
    const centerXRatio = overlayPanel
      ? OVERLAY_ZOOM_CENTER_X_RATIO
      : DEFAULT_ZOOM_CENTER_X_RATIO;
    return computeZoomTransform(
      activeProvince.bounds,
      viewBoxRect,
      centerXRatio,
    );
  }, [activeProvince, isZoomed, overlayPanel, viewBoxRect, zoomEnabled]);

  const activeLanguage = useMemo(
    () => languages.find((language) => language.code === selectedCode) ?? null,
    [languages, selectedCode],
  );

  const visibleCities = useMemo(() => {
    if (!zoomEnabled || !isZoomed || !activeLanguage) {
      return [];
    }
    return findCitiesByProvince(activeLanguage, selectedProvinceId);
  }, [activeLanguage, isZoomed, selectedProvinceId, zoomEnabled]);

  const sortedVisibleCities = useMemo(
    () =>
      [...visibleCities].sort((first, second) =>
        first.id === selectedCityId ? 1 : second.id === selectedCityId ? -1 : 0,
      ),
    [selectedCityId, visibleCities],
  );

  const overviewPins = useMemo(() => {
    if (!zoomEnabled) return [];
    return languages
      .filter(
        (language) =>
          OVERVIEW_PIN_CODES.has(language.code) ||
          language.code === selectedCode,
      )
      .map((language) => {
        const primaryProvinceId = language.provinceIds[0];
        const province = provincesWithBounds.find(
          (item) => item.id === primaryProvinceId,
        );
        if (!province) return null;
        return {
          language,
          provinceId: province.id,
          cx: province.bounds.cx,
          cy: province.bounds.cy,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [languages, provincesWithBounds, selectedCode, zoomEnabled]);

  const hasSoonProvinces = useMemo(
    () =>
      provincesWithBounds.some(
        (province) => !findLanguageByProvince(languages, province.id),
      ),
    [languages, provincesWithBounds],
  );

  const zoomActive = zoomEnabled && isZoomed && activeProvince !== null;

  const fullLanguages = useMemo(
    () => languages.filter((language) => language.mode === "full"),
    [languages],
  );

  const vocabLanguages = useMemo(
    () => languages.filter((language) => language.mode === "vocab"),
    [languages],
  );

  function handleDropdownSelect(code: string) {
    const chosen = languages.find((language) => language.code === code);
    if (!chosen) return;
    onSelect({
      kind: "language",
      language: chosen,
      provinceId: chosen.provinceIds[0],
    });
  }

  return (
    <figure className="card relative flex min-w-0 flex-col gap-3 bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          <div className="relative">
            <select
              aria-label={text.chipsLabel}
              value={selectedCode ?? ""}
              onChange={(event) => handleDropdownSelect(event.target.value)}
              className="min-h-11 cursor-pointer appearance-none rounded-full border-2 border-primary bg-page pr-9 pl-4 text-sm font-bold text-primary transition-colors hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
            >
              <option value="" disabled>
                {text.selectPlaceholder}
              </option>
              {fullLanguages.length > 0 && (
                <optgroup label={text.modes.full}>
                  {fullLanguages.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {vocabLanguages.length > 0 && (
                <optgroup label={text.modes.vocab}>
                  {vocabLanguages.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-primary"
            />
          </div>
          {zoomActive && onResetZoom && (
            <button
              type="button"
              onClick={onResetZoom}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-heading bg-primary px-4 text-sm font-bold text-page shadow-button transition-colors hover:bg-primary-active"
            >
              <ArrowLeft className="size-4" />
              <span>{text.backToIndonesia}</span>
              <ZoomOut className="size-4 opacity-85" />
            </button>
          )}
        </div>
        {!overlayPanel && (
          <MapLegend
            modes={[
              ...LANGUAGE_MODES.filter((mode) =>
                languages.some((language) => language.mode === mode),
              ),
              ...(hasSoonProvinces ? (["soon"] as const) : []),
            ]}
          />
        )}
      </div>

      <div
        className={`relative overflow-hidden ${
          view === "indonesia" && !zoomActive ? "overflow-x-auto" : ""
        }`}
      >
        {mapState.status === "ready" ? (
          <svg
            viewBox={mapState.map.views[view]}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={text.label}
            className={`block w-full select-none ${
              view === "indonesia"
                ? `min-h-[360px] sm:min-h-[460px] lg:min-h-[580px] ${
                    !zoomActive ? "min-w-160" : ""
                  }`
                : "h-auto"
            }`}
          >
            <g
              className="motion-reduce:transition-none"
              style={{
                transform: `translate3d(${zoomTransform.tx}px, ${zoomTransform.ty}px, 0) scale(${zoomTransform.scale})`,
                transformOrigin: "0px 0px",
                transition: ZOOM_TRANSITION,
                willChange: "transform",
              }}
            >
              {provincesWithBounds.map((province) => {
                const language = findLanguageByProvince(languages, province.id);
                const isSelectedProvince = zoomActive
                  ? province.id === selectedProvinceId
                  : !!language && language.code === selectedCode;
                const opacity = zoomActive
                  ? isSelectedProvince
                    ? 1
                    : DIMMED_OPACITY
                  : 1;

                return (
                  <path
                    key={province.id}
                    d={province.d}
                    fillOpacity={opacity}
                    strokeWidth={language ? 1.2 : 0.7}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className={`transition-[fill,fill-opacity] duration-300 ${
                      PROVINCE_CLASSES[language?.mode ?? "soon"]
                    } ${isSelectedProvince ? SELECTED_CLASSES : ""}`}
                    onClick={() =>
                      onSelect(
                        language
                          ? {
                              kind: "language",
                              language,
                              provinceId: province.id,
                            }
                          : {
                              kind: "soon",
                              provinceName: province.name,
                              provinceId: province.id,
                            },
                      )
                    }
                  >
                    <title>
                      {text.provinceTitle(province.name, language?.name)}
                    </title>
                  </path>
                );
              })}

              {/* Garis halo emas ringan pada provinsi yang sedang di-zoom (tanpa blur filter agar tetap 60fps). */}
              {zoomActive && activeProvince && (
                <path
                  d={activeProvince.d}
                  fill="none"
                  strokeWidth={6}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                  className="stroke-gold-light/65"
                />
              )}

              {/* Pin penanda bahasa di tampilan seluruh Indonesia. */}
              {zoomEnabled && (
                <g
                  className="transition-opacity duration-300 motion-reduce:transition-none"
                  style={{
                    opacity: zoomActive ? 0 : 1,
                    pointerEvents: zoomActive ? "none" : "auto",
                  }}
                >
                  {overviewPins.map(({ language, provinceId, cx, cy }) => {
                    const isSelected = language.code === selectedCode;
                    return (
                      <g
                        key={`pin-${language.code}`}
                        transform={`translate(${cx}, ${cy})`}
                        className="cursor-pointer"
                        onClick={() =>
                          onSelect({ kind: "language", language, provinceId })
                        }
                      >
                        <path
                          d="M0 0 C-5.5 -7.5 -8.5 -12 -8.5 -16.5 C-8.5 -21.5 -4.7 -25 0 -25 C4.7 -25 8.5 -21.5 8.5 -16.5 C8.5 -12 5.5 -7.5 0 0 Z"
                          strokeWidth="1.5"
                          className={
                            isSelected
                              ? "fill-gold stroke-page"
                              : "fill-primary stroke-gold"
                          }
                        />
                        <circle
                          cx="0"
                          cy="-16.5"
                          r="3.2"
                          className={isSelected ? "fill-page" : "fill-gold"}
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Pin kota beserta nama kota & bahasanya saat peta di-zoom ke provinsi. */}
              {zoomActive && activeLanguage && (
                <g key={`cities-${activeProvince.id}`}>
                  {sortedVisibleCities.map((city) => {
                    const isSelected = city.id === selectedCityId;
                    const shortName = city.name
                      .replace(PARENTHETICAL_PATTERN, "")
                      .trim();
                    const languageLabel = `Bahasa ${activeLanguage.name}`;
                    const pillWidth = Math.max(
                      LABEL_MIN_WIDTH,
                      Math.max(
                        shortName.length * CITY_CHAR_WIDTH,
                        languageLabel.length * LANGUAGE_CHAR_WIDTH,
                      ) + LABEL_PADDING_X,
                    );
                    const inverseScale = 1 / zoomTransform.scale;

                    return (
                      <g
                        key={city.id}
                        transform={`translate(${city.x}, ${city.y}) scale(${inverseScale})`}
                        className="cursor-pointer"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectCity?.(city);
                        }}
                      >
                        {isSelected && (
                          <circle
                            cx="0"
                            cy="0"
                            r="15"
                            className="fill-gold/35"
                          />
                        )}
                        <path
                          d="M0 0 C-6 -8 -9 -13 -9 -18 C-9 -23 -5 -27 0 -27 C5 -27 9 -23 9 -18 C9 -13 6 -8 0 0 Z"
                          strokeWidth="1.8"
                          className={
                            isSelected
                              ? "fill-gold stroke-page"
                              : "fill-primary stroke-gold"
                          }
                        />
                        <circle
                          cx="0"
                          cy="-18"
                          r="3.5"
                          className={isSelected ? "fill-page" : "fill-gold"}
                        />
                        <g transform="translate(0, 17)">
                          <rect
                            x={-pillWidth / 2}
                            y="-12"
                            width={pillWidth}
                            height="28"
                            rx="8"
                            strokeWidth="1.4"
                            className={
                              isSelected
                                ? "fill-gold stroke-heading"
                                : "fill-ribbon stroke-gold"
                            }
                          />
                          <text
                            textAnchor="middle"
                            y="-0.5"
                            fontSize="10"
                            fontWeight="800"
                            className={
                              isSelected ? "fill-heading" : "fill-page"
                            }
                          >
                            {shortName}
                          </text>
                          <text
                            textAnchor="middle"
                            y="10.5"
                            fontSize="8.2"
                            fontWeight="600"
                            className={
                              isSelected ? "fill-primary" : "fill-gold-light"
                            }
                          >
                            {languageLabel}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              )}
            </g>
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

      {mapState.status === "ready" && (
        <figcaption className="text-xs text-muted">
          {mapState.map.attribution}
        </figcaption>
      )}

      {/* Floating Sidebar di sisi kanan dalam peta (desktop), atau di bawah peta (mobile) */}
      {overlayPanel && (
        <div className="mt-2 lg:pointer-events-auto lg:absolute lg:top-4 lg:right-4 lg:bottom-4 lg:z-20 lg:mt-0 lg:w-[23rem] xl:w-[25rem]">
          {overlayPanel}
        </div>
      )}
    </figure>
  );
}

function MapLegend({ modes }: { modes: ProvinceMode[] }) {
  return (
    <ul
      aria-label={text.legend}
      className="flex flex-col gap-1.5 rounded-xl border border-border-deco bg-page px-3.5 py-2.5 text-sm font-semibold text-heading"
    >
      {modes.map((mode) => (
        <li key={mode} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`size-3.5 shrink-0 rounded ${LEGEND_SWATCHES[mode]}`}
          />
          {text.modes[mode]}
        </li>
      ))}
    </ul>
  );
}
