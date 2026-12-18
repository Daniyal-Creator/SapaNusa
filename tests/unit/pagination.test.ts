import { describe, expect, it } from "vitest";
import { getPage } from "@/lib/pagination";

const tenItems = Array.from({ length: 10 }, (_, index) => index + 1);

describe("getPage", () => {
  it("returns the first six items on the first page", () => {
    expect(getPage(tenItems, 0, 6)).toEqual({
      items: [1, 2, 3, 4, 5, 6],
      pageIndex: 0,
      pageCount: 2,
      firstItemNumber: 1,
      lastItemNumber: 6,
    });
  });

  it("returns the remaining items on the last page", () => {
    const page = getPage(tenItems, 1, 6);
    expect(page.items).toEqual([7, 8, 9, 10]);
    expect(page.firstItemNumber).toBe(7);
    expect(page.lastItemNumber).toBe(10);
  });

  it("clamps a page index that is out of range", () => {
    expect(getPage(tenItems, 5, 6).pageIndex).toBe(1);
    expect(getPage(tenItems, -1, 6).pageIndex).toBe(0);
  });

  it("keeps one empty page when there are no items", () => {
    expect(getPage([], 0, 6)).toEqual({
      items: [],
      pageIndex: 0,
      pageCount: 1,
      firstItemNumber: 0,
      lastItemNumber: 0,
    });
  });
});
