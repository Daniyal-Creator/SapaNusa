/** Kotak dalam piksel layar. */
export type Box = { left: number; top: number; width: number; height: number };

/** Letak tubuh Nusa di dalam sebuah gambar, dalam piksel gambar itu. */
export type FigureBounds = {
  imageWidth: number;
  imageHeight: number;
  /** Ujung atas kepala (termasuk ikat kepala). */
  top: number;
  /** Telapak kaki. */
  bottom: number;
  /** Titik tengah kepala; ekor membuat tengah gambar tidak sama dengan tengah tubuh. */
  headX: number;
};

/**
 * Kotak frame lompatan supaya tubuh Nusa di frame terakhir (menghadap pemain) menimpa tepat tubuh maskot
 * idle di Ruang Tunggu: tingginya sama, kakinya di garis yang sama, dan kepalanya segaris.
 */
export function fitFrameOnStage(
  stage: Box,
  stageFigure: FigureBounds,
  frameFigure: FigureBounds,
): Box {
  const stageScale = stage.height / stageFigure.imageHeight;
  const figureHeight = (stageFigure.bottom - stageFigure.top) * stageScale;
  const feetY = stage.top + stageFigure.bottom * stageScale;
  const headX =
    stage.left + stageFigure.headX * (stage.width / stageFigure.imageWidth);

  const frameScale = figureHeight / (frameFigure.bottom - frameFigure.top);
  return {
    left: headX - frameFigure.headX * frameScale,
    top: feetY - frameFigure.bottom * frameScale,
    width: frameFigure.imageWidth * frameScale,
    height: frameFigure.imageHeight * frameScale,
  };
}

/** Tempat Nusa mulai melompat: di tengah celah gerbang, kaki sedikit di atas tepi bawah layar. */
export function placeAtGateGap(
  size: Pick<Box, "width" | "height">,
  frameFigure: FigureBounds,
  viewport: { width: number; height: number },
  bottomGap: number,
): Box {
  const scale = size.height / frameFigure.imageHeight;
  return {
    left: viewport.width / 2 - frameFigure.headX * scale,
    top: viewport.height - bottomGap - frameFigure.bottom * scale,
    width: size.width,
    height: size.height,
  };
}
