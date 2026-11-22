/** Physical game controls live outside the play field and never scale below 48dp. */
export function getGameHeaderLayout(width: number, height: number, total: number) {
  const buttonSize = Math.min(width, height) > 500 ? 56 : 48;
  const inset = height < 350 ? 6 : 8;
  const padding = Math.min(16, Math.max(8, width * 0.015));
  const gap = 8;
  const sideWidth = buttonSize * 2 + gap;
  const count = Math.max(1, Math.trunc(total));
  const inlineWidth = width - padding * 2 - sideWidth * 2 - gap * 2;
  const progressInline = inlineWidth >= count + (count - 1) * 2;
  const availableProgressWidth = progressInline ? inlineWidth : width - padding * 2;
  const dotGap = availableProgressWidth < count * 12 ? 2 : 4;
  const dotSize = Math.max(1, Math.min(10, (availableProgressWidth - dotGap * (count - 1)) / count));
  const progressWidth = dotSize * count + dotGap * (count - 1);
  const progressRowHeight = progressInline ? 0 : gap + dotSize;
  return {
    height: buttonSize + inset * 2 + progressRowHeight,
    buttonSize,
    inset,
    padding,
    gap,
    sideWidth,
    progressInline,
    dotSize,
    dotGap,
    progressWidth,
    progressLeft: (width - progressWidth) / 2,
    progressCenterY: inset + (progressInline ? buttonSize / 2 : buttonSize + gap + dotSize / 2),
  };
}
