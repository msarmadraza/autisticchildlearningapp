import { getGameHeaderLayout } from "./game-header-layout";

/** Fit the same picture, word and choices when an Android window is resized. */
export function getJorTorLayout(
  width: number,
  height: number,
  rounds: number,
  maxLetters: number,
) {
  const compact = width < 820 || height < 480;
  const tiny = width < 610 || height < 365;
  const stacked = width < 560 || height > width;
  const headerHeight = getGameHeaderLayout(width, height, rounds).height;
  const availableHeight = Math.max(0, height - headerHeight);
  const playHeight = Math.max(180, availableHeight - (compact ? 11 : 32));

  if (!stacked) {
    const stageWidth = Math.min(1240, width * (compact ? 0.96 : 0.94));
    const podWidth = Math.max(
      compact ? 144 : 220,
      Math.min(stageWidth * 0.39, compact ? 255 : 430),
    );
    const puzzleContentWidth =
      Math.min(720, stageWidth - podWidth - (compact ? 14 : 30)) -
      (compact ? 40 : 76);
    return {
      compact,
      stacked,
      playHeight,
      stageWidth,
      podWidth,
      pictureSize: Math.min(tiny ? 128 : compact ? 174 : 245, playHeight * 0.7),
      letterSize: Math.min(tiny ? 58 : compact ? 70 : 88, (puzzleContentWidth - 12 * (maxLetters - 1)) / maxLetters),
      optionSize: tiny ? 62 : compact ? 76 : 96,
      wordGap: 12,
      choiceGap: 22,
      puzzlePadding: compact ? 16 : 34,
    };
  }

  const stageWidth = Math.min(660, width * 0.94);
  const puzzlePadding = width < 350 ? 9 : width < 560 ? 12 : 22;
  const puzzleContentWidth = stageWidth - puzzlePadding * 2 - 8;
  const wordGap = width < 350 ? 6 : width < 560 ? 9 : 12;
  const choiceGap = width < 350 ? 12 : width < 560 ? 16 : 22;
  const shortWindow = availableHeight < 390;
  const podWidth = Math.min(
    stageWidth * 0.73,
    shortWindow ? Math.max(86, availableHeight * 0.38) : availableHeight * 0.43,
    width < 560 ? 248 : 328,
  );
  return {
    compact,
    stacked,
    playHeight,
    stageWidth,
    podWidth,
    pictureSize: podWidth * 0.72,
    letterSize: Math.min(
      shortWindow ? 52 : width < 560 ? 66 : 84,
      (puzzleContentWidth - wordGap * (maxLetters - 1)) / maxLetters,
    ),
    optionSize: Math.min(
      shortWindow ? 54 : width < 560 ? 68 : 88,
      (puzzleContentWidth - choiceGap * 2) / 3,
    ),
    wordGap,
    choiceGap,
    puzzlePadding,
  };
}
