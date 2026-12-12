import type { AksaraKey, AksaraKeyGroup } from "./types";

// Tanda pelekat tidak bisa berdiri sendiri, jadi ditampilkan menempel pada lingkaran putus-putus seperti di buku pelajaran.
const DOTTED_CIRCLE = "◌";

type KeySpec = { id: string; insert: string; latin: string; name?: string };

export function standaloneKeys(
  group: AksaraKeyGroup,
  specs: KeySpec[],
): AksaraKey[] {
  return specs.map((spec) => ({ ...spec, group, display: spec.insert }));
}

export function attachedKeys(
  group: AksaraKeyGroup,
  specs: KeySpec[],
): AksaraKey[] {
  return specs.map((spec) => ({
    ...spec,
    group,
    display: `${DOTTED_CIRCLE}${spec.insert}`,
  }));
}

/** Angka 0-9 yang kode Unicode-nya berurutan mulai dari `zeroCodePoint`. */
export function digitKeys(idPrefix: string, zeroCodePoint: number) {
  return standaloneKeys(
    "number",
    Array.from({ length: 10 }, (_, digit) => ({
      id: `${idPrefix}-${digit}`,
      insert: String.fromCodePoint(zeroCodePoint + digit),
      latin: String(digit),
    })),
  );
}

export function syllable(...keyIds: string[]) {
  return keyIds;
}
