import { describe, expect, it } from "vitest";
import { findRegionalScript } from "@/lib/map/regional-scripts";

describe("findRegionalScript", () => {
  it("mengembalikan cuplikan aksara untuk bahasa yang punya aksara", () => {
    expect(findRegionalScript("jv")).toMatchObject({
      name: "Hanacaraka",
      latin: "Sugeng rawuh",
    });
  });

  it("menandai Jawi sebagai tulisan kanan ke kiri", () => {
    expect(findRegionalScript("msy")?.direction).toBe("rtl");
  });

  it("mengembalikan null untuk bahasa tanpa cuplikan aksara", () => {
    expect(findRegionalScript("pap")).toBeNull();
  });
});
