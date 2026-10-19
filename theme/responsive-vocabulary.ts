import {
  createResponsiveTokens,
  getStageMetrics,
  LayoutMetrics,
  responsiveConfig,
} from "./responsive";

/** Vocabulary lessons share one canvas, token scale, and physical touch floor. */
function vocabularyBase(metrics: LayoutMetrics) {
  const stage = getStageMetrics(metrics);
  const scale = stage.scale > 0 ? stage.scale : 1;
  const tokens = createResponsiveTokens(metrics.scale);
  const unit = (value: number) => value / scale;
  const exitSize = tokens.button.height;
  const exitButtonLayout = {
    radius: exitSize / 2,
    gap: tokens.spacing.xs,
    padding: tokens.button.padding,
    borderWidth: tokens.card.borderWidth,
    iconSize: tokens.icons.control,
    captionSize: tokens.type.caption,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
  const fontSize = unit(tokens.type.body);
  const statusFontSize = unit(tokens.type.caption);
  return {
    stage,
    stacked: stage.stacked,
    scale,
    unit,
    tokens,
    gap: responsiveConfig.spacing.sm,
    sceneGap: responsiveConfig.spacing.lg,
    padding: responsiveConfig.spacing.sm,
    borderWidth: responsiveConfig.card.borderWidth,
    cardRadius: responsiveConfig.radii.card,
    artRadius: responsiveConfig.radii.picture,
    fontSize,
    lineHeight: fontSize * responsiveConfig.type.urduLineHeight,
    statusFontSize,
    statusLineHeight: statusFontSize * responsiveConfig.type.urduLineHeight,
    speakerSize: unit(tokens.icons.control),
    iconSize: unit(tokens.icons.control * 0.7),
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
    exitSize,
    exitInset: tokens.spacing.sm,
    exitButtonLayout,
    statusSize: responsiveConfig.accessibility.statusSize / scale,
  };
}

export function getVocabularyGridLayout(metrics: LayoutMetrics, count = 8) {
  const base = vocabularyBase(metrics);
  const { stage, stacked, scale, gap, sceneGap } = base;
  const scene = stacked
    ? responsiveConfig.scene.stacked
    : responsiveConfig.scene.landscape;
  const guideWidth = scene.guideWidth;
  const guideHeight = stacked
    ? responsiveConfig.scene.stacked.guideHeight
    : Math.min(stage.reference.height, guideWidth * 1.65);
  const gridWidth = scene.boardWidth;
  // Reduce column count when the fitted canvas would make cards too narrow.
  const columns = Math.max(
    1,
    Math.min(
      stacked ? 2 : 4,
      Math.floor((gridWidth * scale + gap * scale) / (88 + gap * scale)),
    ),
  );
  const rows = Math.max(1, Math.ceil(Math.max(0, count) / columns));
  const gridHeight = Math.max(
    0,
    stage.reference.height - (stacked ? guideHeight + sceneGap : 0),
  );
  const tileWidth = Math.max(0, (gridWidth - gap * (columns - 1)) / columns);
  const tileHeight = Math.max(
    (responsiveConfig.minTouchTarget * 2) / scale,
    Math.min(tileWidth * 1.3, (gridHeight - gap * (rows - 1)) / rows),
  );
  return {
    ...base,
    guideVisible: guideWidth > 0,
    guideWidth,
    guideHeight,
    gridWidth,
    gridHeight,
    columns,
    rows,
    tileWidth,
    tileHeight,
  };
}

export type VocabularyGridLayout = ReturnType<typeof getVocabularyGridLayout>;

export function getAnimalStageLayout(metrics: LayoutMetrics, count = 9) {
  const base = vocabularyBase(metrics);
  const { stage, stacked, scale, gap, sceneGap, unit, tokens } = base;
  const guideWidth = stacked
    ? responsiveConfig.scene.stacked.guideWidth
    : responsiveConfig.scene.landscape.guideWidth;
  const guideHeight = stacked
    ? responsiveConfig.scene.stacked.guideHeight
    : Math.min(stage.reference.height, guideWidth * 1.65);
  const mainWidth = stacked
    ? responsiveConfig.scene.stacked.boardWidth
    : stage.reference.width * 0.46;
  const menuWidth = stacked
    ? mainWidth
    : stage.reference.width - guideWidth - mainWidth - sceneGap * 2;
  const buttonHeight = unit(tokens.button.height);
  const buttonWidth = (mainWidth - gap) / 2;
  const menuHeight = stacked
    ? stage.reference.height * 0.3
    : stage.reference.height;
  const cardHeight = Math.max(
    (responsiveConfig.minTouchTarget * 2) / scale,
    (stacked
      ? stage.reference.height - guideHeight - menuHeight - sceneGap * 2
      : stage.reference.height) -
      buttonHeight -
      gap,
  );
  const menuColumns = stacked ? 2 : 1;
  const menuRows = Math.max(1, Math.ceil(Math.max(0, count) / menuColumns));
  const tileWidth = (menuWidth - gap * (menuColumns - 1)) / menuColumns;
  const tileHeight = Math.max(
    responsiveConfig.minTouchTarget / scale,
    Math.min(
      responsiveConfig.tile.maxSize,
      (menuHeight - gap * (menuRows - 1)) / menuRows,
    ),
  );
  const heroFontSize = unit(tokens.type.title);
  return {
    ...base,
    guideVisible: guideWidth > 0,
    guideWidth,
    guideHeight,
    mainWidth,
    cardHeight,
    menuWidth,
    menuHeight,
    menuColumns,
    menuRows,
    tileWidth,
    tileHeight,
    buttonHeight,
    buttonWidth,
    heroFontSize,
    heroLineHeight: heroFontSize * responsiveConfig.type.urduLineHeight,
    menuPictureSize: Math.min(tileHeight - base.padding, tileWidth * 0.25),
    buttonLayout: {
      ...base.exitButtonLayout,
      radius: buttonHeight / 2,
      gap: unit(tokens.spacing.xs),
      padding: unit(
        Math.min(tokens.button.padding, buttonWidth * scale * 0.08),
      ),
      borderWidth: unit(tokens.card.borderWidth),
      iconSize: unit(tokens.icons.control),
      captionSize: unit(tokens.type.caption),
    },
  };
}

export type AnimalStageLayout = ReturnType<typeof getAnimalStageLayout>;
