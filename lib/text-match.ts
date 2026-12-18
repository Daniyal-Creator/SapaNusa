export type TextMatch = {
  before: string;
  match: string;
  after: string;
};

/** Menyamakan ketikan sebelum dibandingkan: tanpa spasi berlebih dan huruf besar-kecil. */
export function normalizeSearchText(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Memecah label di sekitar kata kunci pertama yang cocok supaya bagian itu bisa ditebalkan. */
export function splitTextMatch(label: string, query: string): TextMatch | null {
  const keyword = normalizeSearchText(query);
  if (!keyword) return null;
  const start = label.toLowerCase().indexOf(keyword);
  if (start < 0) return null;
  const end = start + keyword.length;
  return {
    before: label.slice(0, start),
    match: label.slice(start, end),
    after: label.slice(end),
  };
}
