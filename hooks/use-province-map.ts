import { useEffect, useState } from "react";
import { fetchProvinceMap, type ProvinceMap } from "@/lib/map/province-map";

export type ProvinceMapState =
  | { status: "loading" }
  | { status: "ready"; map: ProvinceMap }
  | { status: "failed" };

export function useProvinceMap(): ProvinceMapState {
  const [state, setState] = useState<ProvinceMapState>({ status: "loading" });

  useEffect(() => {
    let isActive = true;
    fetchProvinceMap()
      .then((map) => isActive && setState({ status: "ready", map }))
      .catch(() => isActive && setState({ status: "failed" }));
    return () => {
      isActive = false;
    };
  }, []);

  return state;
}
