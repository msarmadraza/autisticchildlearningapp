/** Keep each balloon's moving hitbox in its own horizontal lane on narrow windows. */
export function getBalloonTrack(
  fieldLeft: number,
  fieldWidth: number,
  ratios: readonly number[],
  index: number,
  targetSize: number,
) {
  if (fieldWidth >= 504)
    return {
      size: targetSize,
      left: fieldLeft + ratios[index] * fieldWidth - targetSize / 2,
      horizontalTravel: undefined,
    };

  // At the smallest split widths evenly sized lanes protect 48dp targets.
  const centres = ratios.map((ratio, lane) =>
    (fieldWidth < 254 ? (lane + 0.5) / ratios.length : ratio) * fieldWidth,
  );
  const centre = centres[index];
  const before = index > 0 ? (centres[index - 1] + centre) / 2 : 0;
  const after = index < centres.length - 1
    ? (centre + centres[index + 1]) / 2
    : fieldWidth;
  const radius = Math.min(centre - before, after - centre);
  const size = Math.min(Math.max(48, targetSize), Math.max(48, radius * 2 - 14), radius * 2);
  return {
    size,
    left: fieldLeft + centre - size / 2,
    horizontalTravel: Math.max(0, radius - size / 2 - 1),
  };
}
