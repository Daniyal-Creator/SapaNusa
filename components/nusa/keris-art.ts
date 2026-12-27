// Bentuk keris berlekuk menghadap ke kanan dalam kotak 64 × 16, dipakai bersama oleh keris SVG
// (yang dilempar di desktop) dan keris yang digambar di genggaman Nusa pada canvas.

export const KERIS_VIEWBOX = { width: 64, height: 16 } as const;

/** Titik tengah hulu (gagang) keris, tempat keris digenggam. */
export const KERIS_GRIP = { x: 7, y: 7.2 } as const;

export const KERIS_OUTLINE = "#3b2a1e";
export const KERIS_GOLD_OUTLINE = "#7a4a10";
export const KERIS_STROKE_WIDTH = 0.6;

/** Warna bilah dari atas ke bawah: terang, baja, gelap. */
export const KERIS_BLADE_STOPS = [
  { offset: 0, color: "#e9eef2" },
  { offset: 0.5, color: "#9aa6b0" },
  { offset: 1, color: "#5d6872" },
] as const;

/** Bilah dengan luk (lekukan) yang meruncing ke ujung. */
export const KERIS_BLADE_PATH =
  "M20 5.6Q25 3.9 30 5.9T40 6T50 6.5Q56 7.3 63 8Q56 8.9 50 9.6T40 9.9T30 10.1Q25 12 20 10.4Z";

/** Pamor: garis terang di tengah bilah. */
export const KERIS_PAMOR = {
  path: "M21 8Q26 6.6 31 8T41 8T51 8.1Q56 8 60 8",
  color: "rgb(255 255 255 / 0.7)",
  width: 0.7,
} as const;

/** Ganja: pelindung emas yang lebih lebar di sisi atas. */
export const KERIS_GANJA = {
  path: "M15 3.6L20.6 5.2V10.8L15 11.6Z",
  color: "#fdb12c",
} as const;

/** Selut: cincin emas antara hulu dan ganja. */
export const KERIS_SELUT = {
  x: 12.4,
  y: 5.4,
  width: 2.8,
  height: 5.2,
  radius: 0.8,
  color: "#ffd36b",
} as const;

/** Hulu kayu yang melengkung, dengan garis serat kayu. */
export const KERIS_HILT = {
  path: "M12.6 6C10 4.4 6.4 2.6 3 3.6 0.6 4.4 0.6 7 2 8.4 3.6 10 7 10.6 12.6 10.2Z",
  color: "#8b4a1c",
  grainPath: "M4 5.2Q7 5 10 6.6",
  grainColor: "#c27a3c",
  grainWidth: 0.7,
} as const;

/** Menggambar keris di canvas, dalam satuan kotak 64 × 16 pada transformasi yang sedang dipakai. */
export function drawKerisShape(context: CanvasRenderingContext2D) {
  context.lineJoin = "round";
  context.lineCap = "round";
  context.lineWidth = KERIS_STROKE_WIDTH;

  const blade = context.createLinearGradient(0, 0, 0, KERIS_VIEWBOX.height);
  for (const stop of KERIS_BLADE_STOPS) {
    blade.addColorStop(stop.offset, stop.color);
  }
  fillAndStroke(context, new Path2D(KERIS_BLADE_PATH), blade, KERIS_OUTLINE);

  context.lineWidth = KERIS_PAMOR.width;
  context.strokeStyle = KERIS_PAMOR.color;
  context.stroke(new Path2D(KERIS_PAMOR.path));

  context.lineWidth = KERIS_STROKE_WIDTH;
  fillAndStroke(
    context,
    new Path2D(KERIS_GANJA.path),
    KERIS_GANJA.color,
    KERIS_GOLD_OUTLINE,
  );
  const selut = new Path2D();
  selut.roundRect(
    KERIS_SELUT.x,
    KERIS_SELUT.y,
    KERIS_SELUT.width,
    KERIS_SELUT.height,
    KERIS_SELUT.radius,
  );
  fillAndStroke(context, selut, KERIS_SELUT.color, KERIS_GOLD_OUTLINE);
  fillAndStroke(
    context,
    new Path2D(KERIS_HILT.path),
    KERIS_HILT.color,
    KERIS_OUTLINE,
  );

  context.lineWidth = KERIS_HILT.grainWidth;
  context.strokeStyle = KERIS_HILT.grainColor;
  context.stroke(new Path2D(KERIS_HILT.grainPath));
}

function fillAndStroke(
  context: CanvasRenderingContext2D,
  path: Path2D,
  fill: string | CanvasGradient,
  outline: string,
) {
  context.fillStyle = fill;
  context.fill(path);
  context.strokeStyle = outline;
  context.stroke(path);
}
