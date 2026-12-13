import { describe, expect, it } from "vitest";
import { dragCropView, getCropRect } from "@/lib/profile-photo-crop";
import {
  sourcePhotoSchema,
  uploadedPhotoSchema,
} from "@/lib/validators/profile-photo";

const MEGABYTE = 1024 * 1024;

describe("sourcePhotoSchema", () => {
  it("accepts JPG, PNG, and WebP up to 2 MB", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(
        sourcePhotoSchema.safeParse({ type, size: 2 * MEGABYTE }).success,
      ).toBe(true);
    }
  });

  it("rejects other types and files over 2 MB", () => {
    expect(
      sourcePhotoSchema.safeParse({ type: "image/gif", size: 1000 }).success,
    ).toBe(false);
    expect(
      sourcePhotoSchema.safeParse({ type: "application/pdf", size: 1000 })
        .success,
    ).toBe(false);
    expect(
      sourcePhotoSchema.safeParse({ type: "image/png", size: 2 * MEGABYTE + 1 })
        .success,
    ).toBe(false);
  });
});

describe("uploadedPhotoSchema", () => {
  it("accepts a small cropped image and rejects anything else", () => {
    const webp = new Blob([new Uint8Array(40_000)], { type: "image/webp" });
    const tooLarge = new Blob([new Uint8Array(MEGABYTE)], {
      type: "image/webp",
    });
    const text = new Blob(["halo"], { type: "text/plain" });

    expect(uploadedPhotoSchema.safeParse(webp).success).toBe(true);
    expect(uploadedPhotoSchema.safeParse(tooLarge).success).toBe(false);
    expect(uploadedPhotoSchema.safeParse(text).success).toBe(false);
    expect(uploadedPhotoSchema.safeParse("bukan file").success).toBe(false);
  });
});

describe("getCropRect", () => {
  const landscape = { width: 400, height: 200 };

  it("takes the centered square of the shorter side at zoom 1", () => {
    expect(getCropRect(landscape, { zoom: 1, panX: 0, panY: 0 })).toEqual({
      x: 100,
      y: 0,
      size: 200,
    });
  });

  it("moves to the edges with full pan and shrinks the square when zoomed", () => {
    expect(getCropRect(landscape, { zoom: 1, panX: -1, panY: 0 })).toEqual({
      x: 0,
      y: 0,
      size: 200,
    });
    expect(getCropRect(landscape, { zoom: 1, panX: 1, panY: 0 })).toEqual({
      x: 200,
      y: 0,
      size: 200,
    });
    expect(getCropRect(landscape, { zoom: 2, panX: 0, panY: 1 })).toEqual({
      x: 150,
      y: 100,
      size: 100,
    });
  });
});

describe("dragCropView", () => {
  const square = { width: 300, height: 300 };

  it("pans opposite to the drag and never leaves the image", () => {
    const zoomed = { zoom: 2, panX: 0, panY: 0 };
    // Square 150 px shown in a 150 px frame: 1 px drag = 1 source px; free room is 75 px each side.
    expect(dragCropView(square, zoomed, 15, -30, 150)).toEqual({
      zoom: 2,
      panX: -0.2,
      panY: 0.4,
    });
    expect(dragCropView(square, zoomed, -1000, 1000, 150)).toEqual({
      zoom: 2,
      panX: 1,
      panY: -1,
    });
  });

  it("does not pan along an axis with no free room", () => {
    const fitted = { zoom: 1, panX: 0, panY: 0 };
    expect(dragCropView(square, fitted, 40, 40, 150)).toEqual(fitted);
  });
});
