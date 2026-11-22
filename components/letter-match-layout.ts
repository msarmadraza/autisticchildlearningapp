import { getGameHeaderLayout } from "./game-header-layout";

/** Connector geometry and drop targets share the same safe window bounds. */
export function getLetterMatchLayout(width: number, height: number, total: number) {
  const compact = height < 470 || width < 760;
  const tiny = height < 350 || width < 620;
  const outerGap = tiny ? 7 : compact ? 12 : 20;
  const boardPadding = tiny ? 8 : compact ? 10 : 14;
  const rowGap = Math.max(6, Math.min(16, height * 0.023));
  const boardWidth = Math.min(1260, Math.max(1, width - outerGap * 2));
  const availableMatchHeight = Math.max(
    1,
    height - getGameHeaderLayout(width, height, total).height - outerGap - boardPadding * 2,
  );
  const cardHeight = Math.max(1, Math.min(160, (availableMatchHeight - rowGap * 2) / 3));
  const matchHeight = cardHeight * 3 + rowGap * 2;
  const matchWidth = boardWidth - boardPadding * 2;
  const letterCardWidth = Math.min(328, matchWidth * 0.28);
  const objectCardWidth = letterCardWidth;
  const imageSize = Math.min(cardHeight * (tiny ? 0.76 : 0.82), objectCardWidth * 0.68);
  const glyphSize = Math.min(cardHeight * (tiny ? 0.56 : 0.53), (letterCardWidth - 10) * 0.95);
  const columnInset = tiny ? 0 : Math.max(10, Math.min(30, matchWidth * 0.025));
  return {
    compact,
    tiny,
    outerGap,
    boardPadding,
    rowGap,
    boardWidth,
    cardHeight,
    matchHeight,
    matchWidth,
    letterCardWidth,
    objectCardWidth,
    imageSize,
    glyphSize,
    columnInset,
    leftAnchor: columnInset + letterCardWidth,
    rightAnchor: matchWidth - columnInset - objectCardWidth,
  };
}
