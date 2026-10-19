/** Landscape tracing keeps artwork, canvas and tools in separate spaces. */
export function tracingLayout(width: number, height: number) {
  const compact = height < 460;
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
