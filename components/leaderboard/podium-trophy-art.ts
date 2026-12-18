import type { PodiumRank, TrophyPlacement } from "@/lib/leaderboard-podium";

const OUTLINE_COLOR = "#3b2418";
const OUTLINE_WIDTH = 10;

type TrophyPalette = {
  cupLight: string;
  cupMid: string;
  cupDark: string;
  rimHighlight: string;
  emblemFill: string;
  emblemStroke: string;
  baseTop: string;
  baseBody: string;
  basePlinth: string;
  sparkleFill: string;
  label: "1" | "2" | "star";
};

const TROPHY_PALETTES: Record<PodiumRank, TrophyPalette> = {
  1: {
    cupLight: "#fff4b3",
    cupMid: "#fdb12c",
    cupDark: "#c67617",
    rimHighlight: "#fffbe0",
    emblemFill: "#fff4c2",
    emblemStroke: "#8a4a06",
    baseTop: "#8b4b1e",
    baseBody: "#623112",
    basePlinth: "#4a220a",
    sparkleFill: "#fffdf0",
    label: "1",
  },
  2: {
    cupLight: "#ffffff",
    cupMid: "#d7dde7",
    cupDark: "#8f98a8",
    rimHighlight: "#ffffff",
    emblemFill: "#f5f7fb",
    emblemStroke: "#596170",
    baseTop: "#6f7785",
    baseBody: "#4e5561",
    basePlinth: "#3a404a",
    sparkleFill: "#ffffff",
    label: "2",
  },
  3: {
    cupLight: "#ffe1c4",
    cupMid: "#d48549",
    cupDark: "#8f4b1d",
    rimHighlight: "#fff0df",
    emblemFill: "#ffe6cc",
    emblemStroke: "#6d3410",
    baseTop: "#7f4520",
    baseBody: "#5c2e13",
    basePlinth: "#43200c",
    sparkleFill: "#fff5e4",
    label: "star",
  },
};

/**
 * Menggambar piala ilustrasi (Emas #1, Perak #2, Perunggu ★) tepat di telapak tangan Nusa.
 * Titik asal (0, 0) berada di tangkai piala tempat jari Nusa menggenggam.
 */
export function drawPodiumTrophy(
  context: CanvasRenderingContext2D,
  rank: PodiumRank,
  placement: TrophyPlacement,
) {
  const palette = TROPHY_PALETTES[rank];
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.translate(placement.x, placement.y);
  context.rotate(placement.rotationRad);
  context.scale(placement.scale, placement.scale);
  context.lineJoin = "round";
  context.lineCap = "round";

  drawHandles(context, palette);
  drawBaseAndStem(context, palette);
  drawCupBody(context, palette, placement.glintProgress);
  drawCupEmblem(context, palette);
  if (placement.sparkleStrength > 0.05) {
    drawRimSparkle(context, palette.sparkleFill, placement.sparkleStrength);
  }

  context.restore();
}

function drawHandles(
  context: CanvasRenderingContext2D,
  palette: TrophyPalette,
) {
  for (const side of [-1, 1] as const) {
    context.save();
    context.scale(side, 1);
    context.beginPath();
    context.moveTo(64, -138);
    context.bezierCurveTo(116, -142, 122, -74, 62, -56);
    context.strokeStyle = OUTLINE_COLOR;
    context.lineWidth = 24;
    context.stroke();

    context.strokeStyle = palette.cupMid;
    context.lineWidth = 12;
    context.stroke();

    context.beginPath();
    context.moveTo(70, -132);
    context.bezierCurveTo(106, -132, 108, -88, 72, -68);
    context.strokeStyle = palette.cupLight;
    context.lineWidth = 4;
    context.stroke();
    context.restore();
  }
}

function drawBaseAndStem(
  context: CanvasRenderingContext2D,
  palette: TrophyPalette,
) {
  // Tangkai piala (titik genggam di sekitar y = 0).
  const stemGradient = context.createLinearGradient(-22, -32, 22, 30);
  stemGradient.addColorStop(0, palette.cupLight);
  stemGradient.addColorStop(0.55, palette.cupMid);
  stemGradient.addColorStop(1, palette.cupDark);

  context.beginPath();
  context.moveTo(-20, -34);
  context.quadraticCurveTo(-13, 0, -28, 30);
  context.lineTo(28, 30);
  context.quadraticCurveTo(13, 0, 20, -34);
  context.closePath();
  context.fillStyle = stemGradient;
  context.fill();
  context.strokeStyle = OUTLINE_COLOR;
  context.lineWidth = OUTLINE_WIDTH;
  context.stroke();

  // Cincin dekoratif di tengah tangkai.
  context.beginPath();
  context.ellipse(0, -14, 24, 9, 0, 0, Math.PI * 2);
  context.fillStyle = palette.cupLight;
  context.fill();
  context.stroke();

  // Alas kayu / logam bertingkat.
  context.beginPath();
  context.roundRect(-48, 28, 96, 22, 10);
  context.fillStyle = palette.baseTop;
  context.fill();
  context.stroke();

  context.beginPath();
  context.roundRect(-58, 46, 116, 24, 10);
  context.fillStyle = palette.baseBody;
  context.fill();
  context.stroke();

  // Sorotan tepi alas agar tampak 3D.
  context.beginPath();
  context.moveTo(-40, 34);
  context.lineTo(26, 34);
  context.strokeStyle = palette.cupLight;
  context.globalAlpha = 0.45;
  context.lineWidth = 4;
  context.stroke();
  context.globalAlpha = 1;
}

function drawCupBody(
  context: CanvasRenderingContext2D,
  palette: TrophyPalette,
  glintProgress: number,
) {
  const cupGradient = context.createLinearGradient(-74, -165, 74, -30);
  cupGradient.addColorStop(0, palette.cupLight);
  cupGradient.addColorStop(0.32, palette.cupMid);
  cupGradient.addColorStop(0.75, palette.cupMid);
  cupGradient.addColorStop(1, palette.cupDark);

  context.save();
  buildCupPath(context);
  context.fillStyle = cupGradient;
  context.fill();

  // Kilau vertikal lembut + sapuan kilau diagonal berjalan di dalam badan cawan.
  context.save();
  context.clip();
  context.fillStyle = palette.rimHighlight;
  context.globalAlpha = 0.42;
  context.beginPath();
  context.ellipse(-42, -104, 15, 48, -0.14, 0, Math.PI * 2);
  context.fill();

  if (glintProgress >= 0) {
    const sweepX = -120 + glintProgress * 240;
    context.fillStyle = "#ffffff";
    context.globalAlpha = Math.sin(glintProgress * Math.PI) * 0.65;
    context.beginPath();
    context.moveTo(sweepX - 18, -185);
    context.lineTo(sweepX + 16, -185);
    context.lineTo(sweepX - 24, -15);
    context.lineTo(sweepX - 58, -15);
    context.closePath();
    context.fill();
  }
  context.restore();

  buildCupPath(context);
  context.strokeStyle = OUTLINE_COLOR;
  context.lineWidth = OUTLINE_WIDTH;
  context.stroke();

  // Bibir atas piala yang tebal dan mengilap.
  context.beginPath();
  context.ellipse(0, -166, 78, 17, 0, 0, Math.PI * 2);
  context.fillStyle = palette.cupLight;
  context.fill();
  context.stroke();

  context.beginPath();
  context.ellipse(0, -166, 58, 9, 0, 0, Math.PI * 2);
  context.fillStyle = palette.cupDark;
  context.globalAlpha = 0.5;
  context.fill();
  context.globalAlpha = 1;
  context.restore();
}

function buildCupPath(context: CanvasRenderingContext2D) {
  context.beginPath();
  context.moveTo(-76, -166);
  context.bezierCurveTo(-78, -94, -56, -34, 0, -28);
  context.bezierCurveTo(56, -34, 78, -94, 76, -166);
  context.closePath();
}

function drawCupEmblem(
  context: CanvasRenderingContext2D,
  palette: TrophyPalette,
) {
  if (palette.label === "star") {
    drawFivePointStar(context, 0, -98, 28, 12, palette);
    return;
  }

  // Daun salam melengkung mengapit angka #1 / #2 seperti referensi piala.
  context.save();
  context.strokeStyle = palette.emblemStroke;
  context.lineWidth = 4.5;
  for (const side of [-1, 1] as const) {
    context.save();
    context.scale(side, 1);
    context.beginPath();
    context.arc(0, -96, 40, -0.55, 0.85);
    context.stroke();
    for (const angle of [-0.35, 0.1, 0.55]) {
      const leafX = Math.cos(angle) * 40;
      const leafY = -96 + Math.sin(angle) * 40;
      context.beginPath();
      context.ellipse(
        leafX + 6,
        leafY - 3,
        6,
        3.2,
        angle - 0.6,
        0,
        Math.PI * 2,
      );
      context.fillStyle = palette.emblemFill;
      context.fill();
      context.stroke();
    }
    context.restore();
  }

  if (palette.label === "1") {
    drawFivePointStar(context, 0, -134, 11, 5, palette);
  }

  context.font = "900 52px system-ui, -apple-system, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineWidth = 7;
  context.strokeStyle = palette.emblemStroke;
  context.strokeText(palette.label, 0, -92);
  context.fillStyle = palette.emblemFill;
  context.fillText(palette.label, 0, -92);
  context.restore();
}

function drawFivePointStar(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  outerRadius: number,
  innerRadius: number,
  palette: TrophyPalette,
) {
  context.save();
  context.beginPath();
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const radius = index % 2 === 0 ? outerRadius : innerRadius;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = palette.emblemFill;
  context.fill();
  context.strokeStyle = palette.emblemStroke;
  context.lineWidth = 5;
  context.stroke();
  context.restore();
}

function drawRimSparkle(
  context: CanvasRenderingContext2D,
  fill: string,
  strength: number,
) {
  const radius = 16 + strength * 14;
  context.save();
  context.translate(64, -174);
  context.globalAlpha = 0.55 + strength * 0.45;
  context.beginPath();
  for (let index = 0; index < 8; index += 1) {
    const angle = (index * Math.PI) / 4;
    const pointRadius = index % 2 === 0 ? radius : radius * 0.24;
    const x = Math.cos(angle) * pointRadius;
    const y = Math.sin(angle) * pointRadius;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.restore();
}
