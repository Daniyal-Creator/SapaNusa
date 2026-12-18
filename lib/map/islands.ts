// Provinsi dikelompokkan per pulau besar; provinsi kepulauan sendiri (mis. Bali, Kepulauan Riau) menjadi pulaunya sendiri.
const ISLAND_BY_PROVINCE: Readonly<Record<string, string>> = {
  aceh: "sumatera",
  "sumatera-utara": "sumatera",
  "sumatera-barat": "sumatera",
  riau: "sumatera",
  jambi: "sumatera",
  bengkulu: "sumatera",
  "sumatera-selatan": "sumatera",
  lampung: "sumatera",
  banten: "jawa",
  "dki-jakarta": "jawa",
  "jawa-barat": "jawa",
  "jawa-tengah": "jawa",
  "di-yogyakarta": "jawa",
  "jawa-timur": "jawa",
  "kalimantan-barat": "kalimantan",
  "kalimantan-tengah": "kalimantan",
  "kalimantan-selatan": "kalimantan",
  "kalimantan-timur": "kalimantan",
  "kalimantan-utara": "kalimantan",
  "sulawesi-utara": "sulawesi",
  gorontalo: "sulawesi",
  "sulawesi-tengah": "sulawesi",
  "sulawesi-barat": "sulawesi",
  "sulawesi-selatan": "sulawesi",
  "sulawesi-tenggara": "sulawesi",
  papua: "papua",
  "papua-barat": "papua",
};

export function getIslandId(provinceId: string): string {
  return ISLAND_BY_PROVINCE[provinceId] ?? provinceId;
}
