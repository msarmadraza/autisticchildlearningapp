/** Tracing keeps artwork, canvas and tools in separate spaces at any size. */
export function tracingLayout(width: number, height: number) {
  const compact = height < 460;
  const stacked = width <= height || width < 500;
  if (stacked) {
    const railGap = 5;
    const splitToolbar = width < 280;
    const topReserved = splitToolbar ? 112 : 60;
    const paletteBottom = 8;
    const paletteRows = width < 430 && height >= 520 ? 2 : 1;
    const paletteColumns = 8 / paletteRows;
    const swatchGap = 5;
    const palettePadding = 6;
    const paletteEdges = (palettePadding + 2) * 2;
    const swatchSize = Math.max(
      1,
      Math.min(44, Math.floor((width - 16 - paletteEdges - (paletteColumns - 1) * swatchGap) / paletteColumns)),
    );
    const paletteWidth = paletteEdges + paletteColumns * swatchSize + (paletteColumns - 1) * swatchGap;
    const paletteHeight = paletteEdges + paletteRows * swatchSize + (paletteRows - 1) * swatchGap;
    const bottomReserved = paletteBottom + paletteHeight + 16;
    const availableHeight = Math.max(1, height - topReserved - bottomReserved);
    const canvas = Math.max(1, Math.min(width - 24, availableHeight, 680));
    const blankBelow = Math.max(0, (availableHeight - canvas) / 2);
    const coachHeight = blankBelow >= 80 ? Math.min(180, blankBelow - 12) : 0;
    return {
      stacked, compact, canvas, canvasLeft: (width - canvas) / 2,
      railGap, splitToolbar, topReserved, bottomReserved,
      swatchSize, swatchGap, palettePadding, paletteWidth, paletteHeight,
      paletteBottom, paletteTop: height - paletteBottom - paletteHeight,
      coachLeft: Math.min(32, width * 0.08), coachHeight,
      coachWidth: coachHeight * (2 / 3),
      coachBottom: bottomReserved + 4,
      cardWidth: Math.max(1, Math.min(380, width - 32)),
    };
  }
  const canvas = Math.max(1, Math.min(height - 28, width - 300, 680));
  const canvasLeft = (width - canvas) / 2;
  const coachLeft = width < 650 ? 64 : 72;
  const coachHeight = Math.max(
    1,
    Math.min(300, height * 0.6, (canvasLeft - coachLeft - 12) * 1.5),
  );
  const swatchGap = compact ? 5 : 7;
  const palettePadding = compact ? 6 : 8;
  const swatchSize = Math.max(
    16,
    Math.min(
      compact ? 26 : 36,
      Math.floor((height - 24 - 7 * swatchGap - 2 * palettePadding) / 8),
    ),
  );
  const paletteHeight = 8 * swatchSize + 7 * swatchGap + 2 * palettePadding;
  return {
    stacked,
    compact,
    canvas,
    canvasLeft,
    coachLeft,
    coachHeight,
    coachWidth: coachHeight * (2 / 3),
    coachBottom: Math.max(44, height * 0.1),
    swatchSize,
    swatchGap,
    palettePadding,
    paletteHeight,
    paletteTop: Math.max(8, (height - paletteHeight) / 2),
    cardWidth: Math.min(380, width - 48),
  };
}
