import { z } from "zod";

export const PROVINCE_MAP_URL = "/maps/indonesia-provinces.json";

const provinceMapSchema = z.object({
  attribution: z.string(),
  views: z.object({ indonesia: z.string(), java: z.string() }),
  provinces: z.array(
    z.object({ id: z.string(), name: z.string(), d: z.string() }),
  ),
});

export type ProvinceMap = z.infer<typeof provinceMapSchema>;
export type MapView = keyof ProvinceMap["views"];

export async function fetchProvinceMap(): Promise<ProvinceMap> {
  const response = await fetch(PROVINCE_MAP_URL);
  if (!response.ok) {
    throw new Error(`Peta gagal dimuat (HTTP ${response.status}).`);
  }
  return provinceMapSchema.parse(await response.json());
}
