"use client";

import { ArrowLeft, ChevronDown, Search, X, ZoomOut } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { useProvinceMap } from "@/hooks/use-province-map";
import { useElementSize } from "@/hooks/use-element-size";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  cityLabelSizing,
  type LabelPlacement,
  layoutCityLabels,
} from "@/lib/map/city-label-layout";
import {
  combinePathBounds,
  computeZoomTransform,
  getPathBounds,
  IDENTITY_ZOOM,
  JAVA_PROVINCE_IDS,
  parseViewBox,
  screenPxPerViewBoxUnit,
  viewBoxToBounds,
  visibleMapRect,
} from "@/lib/map/map-zoom";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { type MapPoint, samplePathPoints } from "@/lib/map/explorer-route";
import { getIslandId } from "@/lib/map/islands";
import type { MapView } from "@/lib/map/province-map";
import {
  findCitiesByProvince,
  findLanguageByProvince,
  REGIONAL_LANGUAGES,
  type LanguageMode,
  type RegionalCity,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import type { MapSelection } from "@/lib/target-pick";
import { UI_TEXT } from "@/lib/ui-text";
import { MapExplorer } from "./map-explorer";
import pinGlowStyles from "./pin-glow.module.css";

const text = UI_TEXT.map;

/** Nusa berjalan (dan melompat antarpulau) ke provinsi ini memakai busana bahasa yang dipilih. */
export type MapExplorerTarget = {
  provinceId: string;
  message: string;
  outfit: NusaOutfit;
};

export type { MapSelection };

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
const REGION_FOCUS_FILL_RATIO = 0.9;

const FOCUS_PROVINCE_IDS: Partial<Record<MapView, ReadonlySet<string>>> = {
  java: JAVA_PROVINCE_IDS,
};
// Sama dengan breakpoint lg tempat panel mengambang di atas peta.
const PANEL_OVERLAY_QUERY = "(min-width: 64rem)";
const MAX_SEARCH_RESULTS = 6;
// Cukup rapat untuk menemukan pantai terdekat, cukup jarang agar perbandingan antarpulau tetap ringan.
const MAX_COAST_POINTS_PER_PROVINCE = 120;
const LABEL_MIN_WIDTH = 114;
const COMPACT_LABEL_MIN_WIDTH = 52;
const COMPACT_LABEL_PADDING_X = 18;
const FULL_NAME_BASELINE = 11.5;
const LANGUAGE_BASELINE = 22.5;
const COMPACT_NAME_BASELINE = 12.5;
const LABEL_PADDING_X = 24;
const CITY_CHAR_WIDTH = 7;
const LANGUAGE_CHAR_WIDTH = 6;
const PARENTHETICAL_PATTERN = /\s*\([^)]*\)/g;

const LEGEND_SWATCHES: Record<ProvinceMode, string> = {
  full: "bg-map-dark",
  vocab: "bg-map-mid",
  soon: "border border-card-shadow bg-surface-strong",
};

// Peta digeser ke samping di layar sempit agar wilayahnya tetap cukup besar untuk diketuk.
const SVG_SIZE_CLASSES: Record<MapView, string> = {
  indonesia: "min-h-[360px] sm:min-h-[460px] lg:min-h-[580px]",
  java: "min-h-[240px] sm:min-h-[300px] lg:min-h-[380px]",
};
// Di dalam dialog, peta tidak boleh lebih tinggi dari layar supaya pilihan di sampingnya tetap terlihat.
const COMPACT_SVG_SIZE_CLASS =
  "min-h-[260px] sm:min-h-[300px] lg:min-h-[360px]";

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
  /** Zoom awal ke tampilan pulau tertentu (mis. "java") sambil tetap memakai peta Indonesia penuh. */
  focusView?: MapView | null;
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
  explorer?: MapExplorerTarget | null;
  /** Bagian kanan peta (0 sampai 1) yang sedang tertutup panel, agar fokus pulau bergeser ke sisanya. */
  focusInsetRight?: number;
  /** Peta lebih pendek untuk dipasang di dalam dialog. */
  isCompact?: boolean;
};

export function IndonesiaMap({
  view = "indonesia",
  focusView = null,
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
  explorer = null,
  focusInsetRight = 0,
  isCompact = false,
}: IndonesiaMapProps) {
  const mapState = useProvinceMap();
  const zoomEnabled = enableZoom ?? view === "indonesia";
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { measureRef: svgMeasureRef, size: svgSize } =
    useElementSize<SVGSVGElement>();
  const isPanelOverlaid = useMediaQuery(PANEL_OVERLAY_QUERY);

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

  const explorerProvince = useMemo(
    () =>
      explorer
        ? (provincesWithBounds.find(
            (province) => province.id === explorer.provinceId,
          ) ?? null)
        : null,
    [explorer, provincesWithBounds],
  );

  const coastByIsland = useMemo(() => {
    const coasts = new Map<string, MapPoint[]>();
    for (const province of provincesWithBounds) {
      const islandId = getIslandId(province.id);
      const coast = coasts.get(islandId) ?? [];
      coast.push(
        ...samplePathPoints(province.d, MAX_COAST_POINTS_PER_PROVINCE),
      );
      coasts.set(islandId, coast);
    }
    return coasts;
  }, [provincesWithBounds]);

  const focusProvinceIds = focusView
    ? (FOCUS_PROVINCE_IDS[focusView] ?? null)
    : null;

  const focusViewBounds = useMemo(() => {
    if (mapState.status !== "ready" || !focusView || focusView === view) {
      return null;
    }
    if (focusProvinceIds) {
      const focusedBounds = combinePathBounds(
        provincesWithBounds
          .filter((province) => focusProvinceIds.has(province.id))
          .map((province) => province.bounds),
      );
      if (focusedBounds.width > 0) return focusedBounds;
    }
    return viewBoxToBounds(parseViewBox(mapState.map.views[focusView]));
  }, [focusProvinceIds, focusView, mapState, provincesWithBounds, view]);

  const zoomTransform = useMemo(() => {
    const visibleRect = visibleMapRect(viewBoxRect, svgSize, IDENTITY_ZOOM);
    if (zoomEnabled && isZoomed && activeProvince) {
      const centerXRatio =
        overlayPanel && isPanelOverlaid
          ? OVERLAY_ZOOM_CENTER_X_RATIO
          : DEFAULT_ZOOM_CENTER_X_RATIO;
      // Bingkai zoom memakai seluruh area SVG yang terlihat, bukan hanya viewBox, agar provinsi lebih besar di HP.
      return computeZoomTransform(
        activeProvince.bounds,
        visibleRect,
        centerXRatio,
      );
    }
    if (zoomEnabled && focusViewBounds) {
      const openWidthRatio = 1 - focusInsetRight;
      return computeZoomTransform(
        focusViewBounds,
        visibleRect,
        DEFAULT_ZOOM_CENTER_X_RATIO * openWidthRatio,
        REGION_FOCUS_FILL_RATIO * openWidthRatio,
      );
    }
    return IDENTITY_ZOOM;
  }, [
    activeProvince,
    focusInsetRight,
    focusViewBounds,
    isPanelOverlaid,
    isZoomed,
    overlayPanel,
    svgSize,
    viewBoxRect,
    zoomEnabled,
  ]);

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

  const labelSizing = useMemo(
    () =>
      cityLabelSizing({
        screenPxPerMapUnit: screenPxPerViewBoxUnit(viewBoxRect, svgSize),
        zoomScale: zoomTransform.scale,
        mapWidthPx: svgSize.width,
      }),
    [svgSize, viewBoxRect, zoomTransform.scale],
  );

  const overviewPinScale = useMemo(
    () =>
      cityLabelSizing({
        screenPxPerMapUnit: screenPxPerViewBoxUnit(viewBoxRect, svgSize),
        zoomScale: zoomTransform.scale,
        mapWidthPx: svgSize.width,
      }).mapUnitsPerLabelUnit,
    [svgSize, viewBoxRect, zoomTransform.scale],
  );

  // Label kota digambar dengan ukuran layar tetap, jadi posisinya diatur dalam satuan label agar tidak saling tumpuk.
  const cityLabelPlacements = useMemo(() => {
    const languageName = activeLanguage?.name ?? "";
    const { mapUnitsPerLabelUnit, isCompact, labelHeight } = labelSizing;
    const toLabelUnits = (mapUnits: number) => mapUnits / mapUnitsPerLabelUnit;
    const visible = visibleMapRect(viewBoxRect, svgSize, zoomTransform);
    const hasMeasuredSvg = svgSize.width > 0;
    return layoutCityLabels(
      [...sortedVisibleCities].reverse().map((city) => ({
        id: city.id,
        x: toLabelUnits(city.x),
        y: toLabelUnits(city.y),
        width: measureCityLabel(city.name, languageName, isCompact).width,
      })),
      labelHeight,
      hasMeasuredSvg
        ? {
            left: toLabelUnits(visible.x),
            top: toLabelUnits(visible.y),
            right: toLabelUnits(visible.x + visible.width),
            bottom: toLabelUnits(visible.y + visible.height),
          }
        : undefined,
    );
  }, [
    activeLanguage,
    labelSizing,
    sortedVisibleCities,
    svgSize,
    viewBoxRect,
    zoomTransform,
  ]);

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
        if (focusProvinceIds && !focusProvinceIds.has(primaryProvinceId)) {
          return null;
        }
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
  }, [
    focusProvinceIds,
    languages,
    provincesWithBounds,
    selectedCode,
    zoomEnabled,
  ]);

  const hasSoonProvinces = useMemo(
    () =>
      provincesWithBounds.some(
        (province) => !findLanguageByProvince(languages, province.id),
      ),
    [languages, provincesWithBounds],
  );

  const zoomActive = zoomEnabled && isZoomed && activeProvince !== null;
  const isViewportZoomed =
    zoomActive || (zoomEnabled && focusViewBounds !== null);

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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const provinceNameById = useMemo(
    () =>
      new Map(
        provincesWithBounds.map((province) => [province.id, province.name]),
      ),
    [provincesWithBounds],
  );

  type SearchItem =
    | {
        kind: "province";
        id: string;
        label: string;
        sublabel: string;
        provinceId: string;
        provinceName: string;
        language?: RegionalLanguage;
      }
    | {
        kind: "city";
        id: string;
        label: string;
        sublabel: string;
        provinceId: string;
        provinceName: string;
        language: RegionalLanguage;
        city: RegionalCity;
      };

  const { matchingProvinceIds, searchResults } = useMemo(() => {
    if (!normalizedQuery) {
      return { matchingProvinceIds: null, searchResults: [] as SearchItem[] };
    }

    const matchedIds = new Set<string>();
    const results: SearchItem[] = [];

    for (const language of languages) {
      for (const city of language.cities) {
        const provName = provinceNameById.get(city.provinceId) ?? language.area;
        const matchesCity =
          city.name.toLowerCase().includes(normalizedQuery) ||
          city.dialectLabel.toLowerCase().includes(normalizedQuery);
        if (matchesCity) {
          matchedIds.add(city.provinceId);
          results.push({
            kind: "city",
            id: `city-${city.id}`,
            label: city.name,
            sublabel: provName,
            provinceId: city.provinceId,
            provinceName: provName,
            language,
            city,
          });
        }
      }
    }

    for (const province of provincesWithBounds) {
      const language = findLanguageByProvince(languages, province.id);
      const matchesProvince = province.name
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesLanguage = language?.name
        .toLowerCase()
        .includes(normalizedQuery);
      if (matchesProvince || matchesLanguage) {
        matchedIds.add(province.id);
        results.push({
          kind: "province",
          id: `prov-${province.id}`,
          label: province.name,
          sublabel: language ? `Provinsi · ${language.area}` : "Provinsi",
          provinceId: province.id,
          provinceName: province.name,
          language,
        });
      }
    }

    return {
      matchingProvinceIds: matchedIds,
      searchResults: results.slice(0, MAX_SEARCH_RESULTS),
    };
  }, [languages, normalizedQuery, provinceNameById, provincesWithBounds]);

  function handleSelectSearchItem(item: SearchItem) {
    setSearchQuery("");
    setIsSearchFocused(false);
    if (item.kind === "city") {
      onSelect({
        kind: "language",
        language: item.language,
        provinceId: item.provinceId,
      });
      onSelectCity?.(item.city);
      return;
    }
    onSelect(
      item.language
        ? {
            kind: "language",
            language: item.language,
            provinceId: item.provinceId,
          }
        : {
            kind: "soon",
            provinceName: item.provinceName,
            provinceId: item.provinceId,
          },
    );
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

          {zoomEnabled && (
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
              />
              {/* Silang bawaan browser disembunyikan supaya hanya tombol hapus milik kita yang tampil. */}
              <input
                type="search"
                aria-label={text.searchLabel}
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && searchResults.length > 0) {
                    event.preventDefault();
                    handleSelectSearchItem(searchResults[0]);
                  }
                }}
                placeholder={text.searchPlaceholder}
                className="min-h-11 w-60 rounded-full border-2 border-primary bg-page pr-8 pl-9 [&::-webkit-search-cancel-button]:appearance-none text-sm font-semibold text-heading placeholder:font-medium placeholder:text-muted/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading sm:w-64"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label={text.searchClear}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-highlight hover:text-heading"
                >
                  <X className="size-3.5" />
                </button>
              )}

              {isSearchFocused && normalizedQuery.length > 0 && (
                <ul
                  role="listbox"
                  aria-label={text.searchLabel}
                  className="absolute top-full left-0 z-30 mt-1.5 w-72 overflow-hidden rounded-2xl border-2 border-border-deco bg-page shadow-popup"
                >
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => handleSelectSearchItem(item)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-highlight"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-bold text-heading">
                              {item.label}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {item.sublabel}
                            </p>
                          </div>
                          {item.language && (
                            <span className="shrink-0 rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-primary">
                              {item.language.name}
                            </span>
                          )}
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className="px-3.5 py-2.5 text-xs font-medium text-muted">
                      {text.searchEmpty}
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}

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
          !isViewportZoomed ? "overflow-x-auto" : ""
        }`}
      >
        {mapState.status === "ready" ? (
          <svg
            ref={svgMeasureRef}
            viewBox={mapState.map.views[view]}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={text.label}
            className={`block w-full select-none ${isCompact ? COMPACT_SVG_SIZE_CLASS : SVG_SIZE_CLASSES[view]} ${
              !isViewportZoomed ? "min-w-160" : ""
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
                const isHiddenByFocus =
                  !zoomActive &&
                  focusProvinceIds !== null &&
                  !focusProvinceIds.has(province.id);
                const opacity = isHiddenByFocus
                  ? 0
                  : zoomActive
                    ? isSelectedProvince
                      ? 1
                      : DIMMED_OPACITY
                    : matchingProvinceIds
                      ? matchingProvinceIds.has(province.id)
                        ? 1
                        : DIMMED_OPACITY
                      : 1;

                return (
                  <path
                    key={province.id}
                    d={province.d}
                    fillOpacity={opacity}
                    strokeOpacity={isHiddenByFocus ? 0 : 1}
                    pointerEvents={isHiddenByFocus ? "none" : undefined}
                    strokeWidth={language ? 1.2 : 0.7}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className={`transition-[fill,fill-opacity,stroke-opacity] duration-300 ${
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
                        transform={`translate(${cx}, ${cy}) scale(${overviewPinScale})`}
                        className="cursor-pointer"
                        onClick={() =>
                          onSelect({ kind: "language", language, provinceId })
                        }
                      >
                        {language.mode === "full" && (
                          <circle
                            cx="0"
                            cy="-16.5"
                            r="16"
                            className={`fill-gold ${pinGlowStyles.glow}`}
                          />
                        )}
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
                    const labelPlacement = cityLabelPlacements.get(city.id);

                    return (
                      <g
                        key={city.id}
                        transform={`translate(${city.x}, ${city.y}) scale(${labelSizing.mapUnitsPerLabelUnit})`}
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
                        {labelPlacement && (
                          <CityLabel
                            cityName={city.name}
                            languageName={activeLanguage.name}
                            placement={labelPlacement}
                            isCompact={labelSizing.isCompact}
                            height={labelSizing.labelHeight}
                            isSelected={isSelected}
                          />
                        )}
                      </g>
                    );
                  })}
                </g>
              )}

              {explorer && explorerProvince && svgSize.width > 0 && (
                <MapExplorer
                  destinationKey={explorerProvince.id}
                  destination={{
                    x: explorerProvince.bounds.cx,
                    y: explorerProvince.bounds.cy,
                  }}
                  destinationIsland={getIslandId(explorerProvince.id)}
                  coastByIsland={coastByIsland}
                  outfit={explorer.outfit}
                  message={explorer.message}
                  unitScale={overviewPinScale}
                />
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

type CityLabelProps = {
  cityName: string;
  languageName: string;
  placement: LabelPlacement;
  isCompact: boolean;
  height: number;
  isSelected: boolean;
};

function CityLabel({
  cityName,
  languageName,
  placement,
  isCompact,
  height,
  isSelected,
}: CityLabelProps) {
  const { shortName, languageLabel, width } = measureCityLabel(
    cityName,
    languageName,
    isCompact,
  );
  return (
    <g transform={`translate(${placement.dx}, ${placement.dy})`}>
      <rect
        x={-width / 2}
        y="0"
        width={width}
        height={height}
        rx="8"
        strokeWidth="1.4"
        className={
          isSelected ? "fill-gold stroke-heading" : "fill-ribbon stroke-gold"
        }
      />
      <text
        textAnchor="middle"
        y={isCompact ? COMPACT_NAME_BASELINE : FULL_NAME_BASELINE}
        fontSize="10"
        fontWeight="800"
        className={isSelected ? "fill-heading" : "fill-page"}
      >
        {shortName}
      </text>
      {!isCompact && (
        <text
          textAnchor="middle"
          y={LANGUAGE_BASELINE}
          fontSize="8.2"
          fontWeight="600"
          className={isSelected ? "fill-primary" : "fill-gold-light"}
        >
          {languageLabel}
        </text>
      )}
    </g>
  );
}

function measureCityLabel(
  cityName: string,
  languageName: string,
  isCompact: boolean,
) {
  const shortName = cityName.replace(PARENTHETICAL_PATTERN, "").trim();
  const languageLabel = `Bahasa ${languageName}`;
  const width = isCompact
    ? Math.max(
        COMPACT_LABEL_MIN_WIDTH,
        shortName.length * CITY_CHAR_WIDTH + COMPACT_LABEL_PADDING_X,
      )
    : Math.max(
        LABEL_MIN_WIDTH,
        Math.max(
          shortName.length * CITY_CHAR_WIDTH,
          languageLabel.length * LANGUAGE_CHAR_WIDTH,
        ) + LABEL_PADDING_X,
      );
  return { shortName, languageLabel, width };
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
