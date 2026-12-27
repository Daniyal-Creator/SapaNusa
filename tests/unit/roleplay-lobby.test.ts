import { describe, expect, it } from "vitest";
import {
  buildRoleplayLanguageOptions,
  DEFAULT_ROLEPLAY_MODE,
  getNextRoleplayMode,
  ROLEPLAY_MODES,
} from "@/lib/game/roleplay-lobby";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

describe("mode Ruang Tunggu Ruang Peran", () => {
  it("mulai dari Matchmaking", () => {
    expect(DEFAULT_ROLEPLAY_MODE).toBe("matchmaking");
  });

  it("berganti satu langkah tiap ditekan lalu kembali ke awal", () => {
    expect(getNextRoleplayMode("matchmaking")).toBe("solo");
    expect(getNextRoleplayMode("solo")).toBe("friend");
    expect(getNextRoleplayMode("friend")).toBe("matchmaking");
    let mode = DEFAULT_ROLEPLAY_MODE;
    ROLEPLAY_MODES.forEach(() => (mode = getNextRoleplayMode(mode)));
    expect(mode).toBe(DEFAULT_ROLEPLAY_MODE);
  });
});

describe("pilihan bahasa Ruang Peran", () => {
  const options = buildRoleplayLanguageOptions([
    { code: "jv", level: 4, lockedRequirement: null },
    { code: "su", level: 1, lockedRequirement: 3 },
  ]);

  it("menampilkan semua bahasa di aplikasi", () => {
    expect(options.map(({ code }) => code)).toEqual(
      REGIONAL_LANGUAGES.map(({ code }) => code),
    );
  });

  it("membuka bahasa yang syarat Pelajaran-nya terpenuhi", () => {
    expect(options.find(({ code }) => code === "jv")?.status).toEqual({
      kind: "available",
      level: 4,
    });
  });

  it("mengunci bahasa yang Pelajaran-nya belum cukup dan yang belum tersedia", () => {
    expect(options.find(({ code }) => code === "su")?.status).toEqual({
      kind: "locked",
      requiredLessons: 3,
    });
    const vocabOnly = options.filter(({ playableCode }) => !playableCode);
    expect(vocabOnly.length).toBeGreaterThan(0);
    expect(vocabOnly.every(({ status }) => status.kind === "soon")).toBe(true);
  });

  it("mengunci bahasa lengkap yang belum dipelajari", () => {
    const [onlyJava] = [
      buildRoleplayLanguageOptions([
        { code: "jv", level: 2, lockedRequirement: null },
      ]),
    ];
    expect(onlyJava.find(({ code }) => code === "su")?.status).toEqual({
      kind: "not-learning",
    });
  });
});
