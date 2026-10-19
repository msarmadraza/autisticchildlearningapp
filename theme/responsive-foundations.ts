import {
  createResponsiveTokens,
  getGridColumns,
  getStageMetrics,
  LayoutMetrics,
  responsiveConfig,
} from "./responsive";

/** The letter and counting lessons share one composition and physical touch sizes. */
export const foundationsConfig = {
  menu: { maxVisible: 10, height: 60, glyphRatio: 0.67 },
  guide: { heightFraction: 0.8, ratio: 1.65, shrinkFraction: 0.6 },
  halves: { letter: 0.48, numeral: 0.46 },
  content: { glyphFraction: 0.82, wordSize: 28, pictureFraction: 0.9 },
  count: { maxColumns: 5, maxObject: 220, minimumWordSize: 18 },
  library: { tileSize: 96, maxColumns: 40 },
  glyphRatio: 0.72,
  boardBorder: { letters: 3, numbers: 5 },
  menuBorder: { letters: 2, numbers: 3, selected: 4 },
  dividerWidth: 1.5,
  stitchInset: 8,
  shadow: { offset: 5, radius: 16, opacity: 0.12, elevation: 3 },
} as const;

function countGrid(
  value: number,
  width: number,
  height: number,
  scale: number,
) {
  const count = Math.max(
    0,
    Math.min(10, Math.trunc(Number.isFinite(value) ? value : 0)),
  );
  const minimum = responsiveConfig.minTouchTarget / scale;
  const gap = responsiveConfig.tile.gap;
  const columns = Math.max(
    1,
    Math.min(
      foundationsConfig.count.maxColumns,
      count || 1,
      Math.floor((width + gap) / (minimum + gap)),
    ),
  );
  const rowCount = Math.ceil(count / columns);
  const rows = Array.from({ length: rowCount }, (_, row) =>
    Array.from(
      { length: Math.min(columns, count - row * columns) },
      (_, column) => row * columns + column,
    ),
  );
  const fittedSize =
    count === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            foundationsConfig.count.maxObject,
            (width - gap * (columns - 1)) / columns,
            (height - gap * (rowCount - 1)) / rowCount,
          ),
        );
  const itemSize = count === 0 ? 0 : Math.max(minimum, fittedSize);
  const contentHeight = itemSize * rowCount + gap * Math.max(0, rowCount - 1);
  return {
    rows,
    itemSize,
    gap,
    columns,
    minimum,
    contentHeight,
    scroll: contentHeight > height + 0.001,
    fits: count === 0 || fittedSize >= minimum - 0.001,
  };
}

export function getFoundationsStageLayout(
  metrics: LayoutMetrics,
  kind: "letters" | "numbers",
  count = 10,
  wordLength = 4,
) {
  const initial = getStageMetrics(metrics);
  const stacked = initial.stacked;
  const scene = stacked
    ? responsiveConfig.scene.stacked
    : responsiveConfig.scene.landscape;
  const tokens = createResponsiveTokens(metrics.scale);
  const widthFit = Math.min(
    Math.max(0, metrics.safeWidth - initial.edge * 2) / initial.reference.width,
    metrics.scale,
    responsiveConfig.maxScale,
  );
  const fitScale = stacked ? initial.scale : widthFit;
  const scale = fitScale > 0 ? fitScale : 1;
  const availableHeight =
    Math.max(0, metrics.safeHeight - initial.edge * 2) / scale;
  // Reserve the physical safe toolbar above the letter tabs. Extending the
  // reference into available height keeps the lesson proportions where possible.
  const toolbarHeight =
    kind === "letters"
      ? tokens.button.height / scale + responsiveConfig.spacing.sm
      : 0;
  const reference = {
    ...initial.reference,
    height: Math.min(
      initial.reference.height + toolbarHeight,
      availableHeight || initial.reference.height,
    ),
  };
  const gap = responsiveConfig.spacing.sm;
  const sceneGap = scene.gap;
  const padding = responsiveConfig.spacing.sm;
  const borderWidth = foundationsConfig.boardBorder[kind];
  const numberStacked = kind === "numbers" && stacked;
  const buttonHeight = tokens.button.height / scale;
  const tabsHeight = Math.max(
    foundationsConfig.menu.height,
    responsiveConfig.minTouchTarget / scale,
  );
  const tabGap = responsiveConfig.tile.gap;
  let guideVisible = fitScale > 0;
  let guideWidth: number = scene.guideWidth;
  let guideHeight = stacked
    ? responsiveConfig.scene.stacked.guideHeight
    : Math.min(
        (reference.height - toolbarHeight) *
          foundationsConfig.guide.heightFraction,
        guideWidth * foundationsConfig.guide.ratio,
      );

  const calculate = () => {
    const boardWidth = stacked
      ? scene.boardWidth
      : reference.width - (guideVisible ? guideWidth + sceneGap : 0);
    const reserved =
      toolbarHeight +
      tabsHeight +
      buttonHeight +
      gap * 2 +
      (stacked && guideVisible ? guideHeight + sceneGap : 0);
    const boardHeight = Math.max(0, reference.height - reserved);
    const innerWidth = Math.max(0, boardWidth - (padding + borderWidth) * 2);
    const innerHeight = Math.max(0, boardHeight - (padding + borderWidth) * 2);
    const numeralWidth =
      innerWidth * (numberStacked ? 0.38 : foundationsConfig.halves.numeral);
    const numeralHeight = numberStacked
      ? Math.min(96, innerHeight * 0.22)
      : innerHeight;
    const countWidth = numberStacked
      ? innerWidth
      : Math.max(0, innerWidth - numeralWidth - foundationsConfig.dividerWidth);
    const pictureWidth = innerWidth * (1 - foundationsConfig.halves.letter);
    const wordWidth = kind === "numbers" ? countWidth : pictureWidth;
    const wordSize = Math.max(
      0,
      Math.min(
        foundationsConfig.content.wordSize,
        (kind === "letters"
          ? tokens.type.body
          : tokens.fs(foundationsConfig.content.wordSize)) / scale,
        (innerHeight * (kind === "letters" ? 0.4 : 0.22)) /
          (responsiveConfig.type.urduLineHeight *
            responsiveConfig.maxFontSizeMultiplier),
        wordWidth / (Math.max(3, wordLength) * 0.68),
      ),
    );
    const wordLineHeight = wordSize * responsiveConfig.type.urduLineHeight;
    const wordReserve = wordLineHeight * responsiveConfig.maxFontSizeMultiplier;
    const countHeight = Math.max(
      0,
      innerHeight -
        (numberStacked ? Math.max(numeralHeight, wordReserve) : wordReserve) -
        gap,
    );
    const countLayout = countGrid(count, countWidth, countHeight, scale);
    const visibleCount = Math.max(
      1,
      Math.min(
        foundationsConfig.menu.maxVisible,
        Math.floor(
          (boardWidth + tabGap) /
            (responsiveConfig.minTouchTarget / scale + tabGap),
        ),
      ),
    );
    const tabWidth = Math.max(
      0,
      (boardWidth - tabGap * (visibleCount - 1)) / visibleCount,
    );
    return {
      boardWidth,
      boardHeight,
      innerWidth,
      innerHeight,
      numeralWidth,
      numeralHeight,
      countWidth,
      countHeight,
      countLayout,
      wordSize,
      wordLineHeight,
      wordReserve,
      visibleCount,
      tabWidth,
      tabsWidth: boardWidth,
      tabGlyphSize:
        Math.min(tabsHeight, tabWidth) * foundationsConfig.menu.glyphRatio,
      letterWidth: innerWidth * foundationsConfig.halves.letter,
      letterSize:
        Math.min(innerWidth * foundationsConfig.halves.letter, innerHeight) *
        foundationsConfig.content.glyphFraction,
      pictureSize: Math.max(
        0,
        Math.min(pictureWidth, innerHeight - wordReserve - gap) *
          foundationsConfig.content.pictureFraction,
      ),
      compositionHeight: reserved + boardHeight,
    };
  };
  let geometry = calculate();
  const tooTight = () =>
    kind === "numbers"
      ? !geometry.countLayout.fits
      : geometry.pictureSize * scale < responsiveConfig.minTouchTarget;
  if (tooTight() && guideVisible) {
    guideWidth *= foundationsConfig.guide.shrinkFraction;
    guideHeight *= foundationsConfig.guide.shrinkFraction;
    geometry = calculate();
  }
  if (tooTight() && guideVisible) {
    guideVisible = false;
    guideWidth = 0;
    guideHeight = 0;
    geometry = calculate();
  }
  const stage = getStageMetrics(metrics, reference);
  const buttonLayout = {
    radius: buttonHeight / 2,
    gap: tokens.spacing.xs / scale,
    padding: tokens.button.padding / scale,
    borderWidth: tokens.card.borderWidth / scale,
    iconSize: tokens.icons.control / scale,
    captionSize: tokens.type.caption / scale,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
  return {
    ...geometry,
    stage,
    stacked,
    numberStacked,
    guideVisible,
    guideWidth,
    guideHeight,
    gap,
    sceneGap,
    padding,
    borderWidth,
    tabsHeight,
    tabGap,
    buttonHeight,
    toolbarHeight,
    buttonLayout,
    buttonWidth: Math.max(
      buttonHeight,
      Math.min(
        responsiveConfig.button.width,
        (geometry.boardWidth -
          (kind === "letters" ? buttonHeight : 0) -
          gap * (kind === "letters" ? 2 : 1)) /
          2,
      ),
    ),
    numeralSize:
      Math.min(geometry.numeralWidth, geometry.numeralHeight) *
      foundationsConfig.content.glyphFraction,
    menuBorderWidth: foundationsConfig.menuBorder[kind],
    selectedMenuBorderWidth: foundationsConfig.menuBorder.selected,
    radius: responsiveConfig.radii,
    dividerWidth: foundationsConfig.dividerWidth,
    stitchInset: foundationsConfig.stitchInset,
    stitchBorderWidth: responsiveConfig.card.borderWidth,
    glyphRatio: foundationsConfig.glyphRatio,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
    statusSize: responsiveConfig.accessibility.statusSize / scale,
    shadow: {
      shadowOffset: { width: 0, height: foundationsConfig.shadow.offset },
      shadowRadius: foundationsConfig.shadow.radius,
      shadowOpacity: foundationsConfig.shadow.opacity,
      elevation: foundationsConfig.shadow.elevation,
    },
    exitSize: tokens.button.height,
    exitInset: tokens.spacing.sm,
    exitButtonLayout: {
      ...buttonLayout,
      radius: tokens.button.height / 2,
      gap: tokens.spacing.xs,
      padding: tokens.button.padding,
      borderWidth: tokens.card.borderWidth,
      iconSize: tokens.icons.control,
      captionSize: tokens.type.caption,
    },
    countDecoration: {
      radius: responsiveConfig.radii.tile,
      badgePadding: responsiveConfig.spacing.xs,
      badgeGlyphSize: tokens.type.caption / scale,
      badgeRadius: responsiveConfig.radii.button,
    },
  };
}

/** A scrolling picker is laid out in physical dp, outside the canvas transform. */
export function getLetterLibraryLayout(metrics: LayoutMetrics) {
  const tokens = createResponsiveTokens(metrics.scale);
  const edge = tokens.spacing.sm;
  const width = Math.max(
    0,
    Math.min(responsiveConfig.maxContentWidth, metrics.safeWidth - edge * 2),
  );
  const innerWidth = Math.max(0, width - tokens.spacing.md * 2);
  const gap = tokens.spacing.md;
  const target = Math.max(
    responsiveConfig.minTouchTarget,
    tokens.s(foundationsConfig.library.tileSize),
  );
  const columns = getGridColumns(
    innerWidth,
    target,
    gap,
    foundationsConfig.library.maxColumns,
  );
  const tileSize = Math.max(
    0,
    Math.min(target, (innerWidth - gap * (columns - 1)) / columns),
  );
  return {
    width,
    edge,
    padding: tokens.spacing.md,
    gap,
    columns,
    tileSize,
    glyphSize: tileSize * foundationsConfig.glyphRatio,
    titleSize: tokens.type.title,
    wordLineHeight: tokens.type.title * responsiveConfig.type.urduLineHeight,
    radius: tokens.radii.card,
    tileRadius: tokens.radii.tile,
    borderWidth: tokens.card.borderWidth,
    topSpace: tokens.button.height + edge * 2,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
}
