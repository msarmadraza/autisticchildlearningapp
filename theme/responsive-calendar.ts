import {
  createResponsiveTokens,
  getStageMetrics,
  LayoutMetrics,
  responsiveConfig,
} from "./responsive";

export type CalendarLesson = "days" | "months";

const calendarComposition = {
  landscape: {
    boardWidth: responsiveConfig.scene.landscape.boardWidth,
    guideWidth: responsiveConfig.scene.landscape.guideWidth,
    guideHeightRatio: 0.8,
    daysBoardHeight: 300,
    daysHeroWidth: 164,
    monthsBoardHeight: 324,
    monthColumns: 4,
  },
  stacked: {
    boardWidth: responsiveConfig.scene.stacked.boardWidth,
    guideWidth: 112,
    guideHeightRatio: 0.14,
    daysHeroHeight: 160,
    daysCompactHeight: 142,
    monthsBoardHeight: 484,
    monthColumns: 3,
  },
  weekColumns: 3,
  focusFontRatio: 1.35,
  speakerRatio: 1.25,
  speakerIconRatio: 0.75,
  minimumArtHeight: responsiveConfig.spacing.xl,
} as const;

/** Chronological row groups; the view renders each row explicitly right to left. */
export function getCalendarRows(
  count: number,
  columns: number,
  excludedIndex?: number,
) {
  count = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  columns = Math.max(1, Math.floor(Number.isFinite(columns) ? columns : 1));
  const items = Array.from({ length: count }, (_, index) => index).filter(
    (index) => index !== excludedIndex,
  );
  return Array.from({ length: Math.ceil(items.length / columns) }, (_, row) =>
    items.slice(row * columns, (row + 1) * columns),
  );
}

/**
 * The same bounded stage and tokens as Little words. Card dimensions are canvas
 * units; typography and controls compensate for the actual transform so a
 * small canvas cannot silently shrink targets or clip scaled Urdu captions.
 */
export function getCalendarStageLayout(
  metrics: LayoutMetrics,
  lesson: CalendarLesson,
) {
  const initialStage = getStageMetrics(metrics);
  const stacked = initialStage.stacked;
  const tokens = createResponsiveTokens(metrics.scale);
  const scene = stacked
    ? calendarComposition.stacked
    : calendarComposition.landscape;
  const gap = responsiveConfig.spacing.sm;
  const sceneGap = stacked
    ? responsiveConfig.scene.stacked.gap
    : responsiveConfig.scene.landscape.gap;
  let boardWidth: number = scene.boardWidth;
  let guideVisible = initialStage.scale > 0;
  let reference = { ...initialStage.reference };
  const guideHeight = reference.height * scene.guideHeightRatio;
  const boardHeight =
    lesson === "months"
      ? scene.monthsBoardHeight
      : stacked
        ? calendarComposition.stacked.daysHeroHeight +
          gap +
          calendarComposition.stacked.daysCompactHeight * 2 +
          gap
        : calendarComposition.landscape.daysBoardHeight;
  const columns =
    lesson === "months" ? scene.monthColumns : calendarComposition.weekColumns;
  const rows = lesson === "months" ? Math.ceil(12 / columns) : 2;
  let heroWidth = stacked
    ? boardWidth
    : calendarComposition.landscape.daysHeroWidth;
  const heroHeight = stacked
    ? calendarComposition.stacked.daysHeroHeight
    : boardHeight;
  const calculateCards = () => ({
    tileWidth:
      (boardWidth -
        (lesson === "days" && !stacked ? heroWidth + gap : 0) -
        gap * (columns - 1)) /
      columns,
    tileHeight:
      (boardHeight -
        (lesson === "days" && stacked ? heroHeight + gap : 0) -
        gap * (rows - 1)) /
      rows,
  });
  let stage = initialStage;
  let cards = calculateCards();
  // Give learning content the mascot's room before accepting undersized cards.
  if (
    cards.tileWidth * stage.scale < responsiveConfig.minTouchTarget ||
    cards.tileHeight * stage.scale < tokens.button.height * 1.4
  ) {
    guideVisible = false;
    if (stacked) reference.height -= guideHeight + sceneGap;
    else {
      boardWidth = reference.width;
      heroWidth = calendarComposition.landscape.daysHeroWidth;
    }
    stage = getStageMetrics(metrics, reference);
    cards = calculateCards();
  }
  const scale = stage.scale > 0 ? stage.scale : 1;
  const padding = responsiveConfig.spacing.xs;
  const borderWidth = responsiveConfig.card.borderWidth;
  const compactFontSize = Math.min(
    tokens.type.body / scale,
    Math.max(
      0,
      (cards.tileHeight -
        (padding + borderWidth) * 2 -
        gap -
        calendarComposition.minimumArtHeight / scale) /
        (responsiveConfig.type.urduLineHeight *
          responsiveConfig.maxFontSizeMultiplier),
    ),
  );
  const heroFontSize = Math.min(
    (tokens.type.title * calendarComposition.focusFontRatio) / scale,
    (heroHeight - (padding + borderWidth) * 2 - gap) /
      (responsiveConfig.type.urduLineHeight *
        responsiveConfig.maxFontSizeMultiplier *
        2),
  );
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
  return {
    stage,
    stacked,
    boardWidth,
    boardHeight,
    heroWidth,
    heroHeight,
    columns,
    rows,
    ...cards,
    guideVisible,
    guideWidth: guideVisible ? scene.guideWidth : 0,
    guideHeight: guideVisible ? guideHeight : 0,
    guideSize: guideVisible ? Math.min(scene.guideWidth, guideHeight) : 0,
    gap,
    sceneGap,
    padding,
    borderWidth,
    radius: responsiveConfig.radii,
    compactFontSize,
    heroFontSize,
    urduLineHeight: responsiveConfig.type.urduLineHeight,
    statusFontSize: tokens.type.caption / scale,
    speakerSize:
      (tokens.icons.control * calendarComposition.speakerRatio) / scale,
    speakerIconSize:
      (tokens.icons.control * calendarComposition.speakerIconRatio) / scale,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
    exitSize,
    exitInset: tokens.spacing.sm,
    exitButtonLayout,
    shadow: {
      shadowColor: "#80613E",
      shadowOffset: { width: 0, height: responsiveConfig.shadow.cardOffset },
      shadowRadius: responsiveConfig.shadow.panelRadius,
      elevation: responsiveConfig.shadow.elevation,
    },
  };
}

export type CalendarStageLayout = ReturnType<typeof getCalendarStageLayout>;
