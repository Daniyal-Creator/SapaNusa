import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const SCENERY_CSS = "components/room/scenery/scenery.module.css";
const SHARE_SCENE_CSS = "components/share/share-card-scene.module.css";

function readBlock(path: string, selector: string): string {
  const css = readFileSync(path, "utf8");
  const start = css.indexOf(`${selector} {`);
  return css.slice(start, css.indexOf("}", start));
}

function definedVariables(block: string): string[] {
  return [...block.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name);
}

describe("share card scene palette", () => {
  // Warna yang tidak diisi jatuh ke hitam, dan kartu bagikan memakai palet sendiri di luar palet per waktu.
  it("defines every color the shared scenery uses", () => {
    const sceneryVariables = definedVariables(
      readBlock(SCENERY_CSS, '.scene[data-time="dawn"]'),
    );
    const shareVariables = definedVariables(
      readBlock(SHARE_SCENE_CSS, ".scene"),
    );

    expect(sceneryVariables.length).toBeGreaterThan(0);
    expect(shareVariables).toEqual(expect.arrayContaining(sceneryVariables));
  });
});
