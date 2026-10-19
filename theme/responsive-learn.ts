import {
  createResponsiveTokens,
  getGridColumns,
  getStageMetrics,
  LayoutMetrics,
  responsiveConfig,
} from "./responsive";

/** Scrollable shelves use the same tokens, measured safe width and width cap. */
export function getLearningHubLayout(
  width: number,
  scale: number,
  fontScale = 1,
) {
  const tokens = createResponsiveTokens(scale);
  const padding = tokens.spacing.lg;
  const contentWidth = Math.max(
    0,
    Math.min(width, responsiveConfig.maxContentWidth),
  );
  const gridWidth = Math.max(0, contentWidth - padding * 2);
  const gap = tokens.spacing.md;
  const minimum =
    Math.max(144, tokens.s(152)) * Math.min(Math.max(fontScale, 1), 1.2);
  const columns = getGridColumns(gridWidth, minimum, gap, 4);
  const cardWidth = Math.max(0, (gridWidth - gap * (columns - 1)) / columns);
  return {
    tokens,
    padding,
    contentWidth,
    gridWidth,
    gap,
    columns,
    cardWidth,
    wide: columns === 1,
    artHeight: tokens.s(columns === 1 ? 126 : 116),
    cardHeight: tokens.s(columns === 1 ? 148 : 190),
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
}

/** Matching games keep their prompt, choices and navigation in one flex canvas. */
export function getLearnQuizLayout(metrics: LayoutMetrics) {
  const tokens = createResponsiveTokens(metrics.scale);
  const initial = getStageMetrics(metrics);
  const referenceWidth = initial.reference.width;
  const widthScale = Math.max(
    0.001,
    Math.min(
      Math.max(0, metrics.safeWidth - initial.edge * 2) / referenceWidth,
      responsiveConfig.maxContentWidth / referenceWidth,
      metrics.scale,
      responsiveConfig.maxScale,
    ),
  );
  const reference = {
    width: referenceWidth,
    height: Math.min(
      initial.reference.height,
      Math.max(0, metrics.safeHeight - initial.edge * 2) / widthScale,
    ),
  };
  const stage = getStageMetrics(metrics, reference);
  const scale = Math.max(stage.scale, 0.001);
  const padding = responsiveConfig.spacing.md;
  const gap = responsiveConfig.spacing.md;
  const innerWidth = Math.max(0, reference.width - padding * 2);
  const buttonHeight = tokens.button.height / scale;
  const bodyHeight = Math.max(
    0,
    reference.height - padding * 2 - buttonHeight - gap,
  );
  const stacked = initial.stacked;
  const promptWidth = stacked ? innerWidth : Math.min(innerWidth * 0.3, 200);
  const choicesWidth = stacked ? innerWidth : innerWidth - promptWidth - gap;
  const choiceSize = Math.min(
    132,
    (choicesWidth - gap * 2) / 3,
    stacked ? bodyHeight * 0.4 : bodyHeight,
  );
  const promptHeight = stacked
    ? Math.max(0, bodyHeight - choiceSize - gap)
    : bodyHeight;
  const urduSize = Math.max(
    0,
    Math.min(38, promptHeight * 0.24, tokens.fs(38) / scale),
  );
  const pictureSize = Math.max(
    0,
    Math.min(
      175,
      promptWidth,
      promptHeight -
        urduSize * responsiveConfig.type.urduLineHeight * 1.2 -
        tokens.icons.control / scale -
        gap,
    ),
  );
  const buttonLayout = {
    radius: tokens.radii.button / scale,
    gap: tokens.spacing.sm / scale,
    padding: tokens.button.padding / scale,
    borderWidth: responsiveConfig.card.borderWidth,
    iconSize: tokens.icons.control / scale,
    captionSize: tokens.type.button / scale,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
  return {
    stage,
    stacked,
    padding,
    gap,
    innerWidth,
    bodyHeight,
    promptWidth,
    promptHeight,
    choiceSize,
    pictureSize,
    urduSize,
    urduLineHeight: urduSize * responsiveConfig.type.urduLineHeight,
    buttonHeight,
    buttonWidth: Math.min(180, (innerWidth - gap) / 2),
    buttonLayout,
    exitSize: tokens.button.height,
    exitInset: tokens.spacing.sm,
    exitButtonLayout: {
      ...buttonLayout,
      radius: tokens.radii.button,
      iconSize: tokens.icons.control,
      captionSize: tokens.type.button,
      gap: tokens.spacing.sm,
      padding: tokens.button.padding,
    },
    radius: responsiveConfig.radii.tile,
    borderWidth: responsiveConfig.card.borderWidth,
    iconSize: tokens.icons.control / scale,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
}
