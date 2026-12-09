"use client";

import { useMemo, useState } from "react";
import {
  IndonesiaMap,
  type MapSelection,
} from "@/components/map/indonesia-map";
import {
  findCitiesByProvince,
  getDefaultCity,
  type RegionalCity,
} from "@/lib/map/regional-languages";
import { GreetingPanel } from "./greeting-panel";

export function LanguageExplorer() {
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const [selectedProvinceId, setSelectedProvinceId] = useState<string | null>(
    null,
  );
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const selectedLanguage =
    selection?.kind === "language" ? selection.language : null;

  const cities = useMemo(
    () =>
      selectedLanguage
        ? findCitiesByProvince(selectedLanguage, selectedProvinceId)
        : [],
    [selectedLanguage, selectedProvinceId],
  );

  const selectedCity = useMemo(
    () =>
      cities.find((city) => city.id === selectedCityId) ?? cities[0] ?? null,
    [cities, selectedCityId],
  );

  function select(next: MapSelection) {
    setSelection(next);

    const nextProvinceId =
      next.provinceId ??
      (next.kind === "language" ? next.language.provinceIds[0] : null);
    setSelectedProvinceId(nextProvinceId);
    setIsZoomed(Boolean(nextProvinceId));

    const nextCity =
      next.kind === "language"
        ? getDefaultCity(next.language, nextProvinceId)
        : null;
    setSelectedCityId(nextCity?.id ?? null);
  }

  function selectCity(city: RegionalCity) {
    setSelectedCityId(city.id);
  }

  function resetZoom() {
    setIsZoomed(false);
    setSelection(null);
    setSelectedProvinceId(null);
    setSelectedCityId(null);
  }

  return (
    <div className="w-full">
      <IndonesiaMap
        selectedCode={selectedLanguage?.code ?? null}
        selectedProvinceId={selectedProvinceId}
        selectedCityId={selectedCity?.id ?? null}
        isZoomed={isZoomed}
        onSelect={select}
        onSelectCity={selectCity}
        onResetZoom={resetZoom}
        overlayPanel={
          selection ? (
            <GreetingPanel
              selection={selection}
              cities={cities}
              selectedCity={selectedCity}
              onSelectCity={selectCity}
              onClose={resetZoom}
            />
          ) : null
        }
      />
    </div>
  );
}
