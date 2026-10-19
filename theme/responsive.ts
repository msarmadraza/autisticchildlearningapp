/** Pure layout calculations shared by native screens, web, and Node tests. */
export type Insets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type DeviceClass = "phoneSmall" | "phone" | "phoneLarge" | "tablet";
export type StageReference = { width: number; height: number };

export const responsiveConfig = {
  referenceShortSide: 390,
  minTouchTarget: 48,
  maxFontSizeMultiplier: 1.2,
  accessibility: { statusSize: 1 },
  minScale: 0.75,
  maxScale: 1.6,
  maxContentWidth: 1120,
  stageBreakpoint: 1.25,
  reference: {
    landscape: { width: 700, height: 340 },
    stacked: { width: 360, height: 590 },
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  radii: { card: 28, picture: 18, tile: 14, button: 24 },
  button: { height: 48, padding: 16, width: 180 },
  icons: { control: 24 },
  card: { pictureSize: 172, borderWidth: 2 },
  shadow: {
    cardOffset: 5,
    panelOffset: 4,
    cardRadius: 18,
    panelRadius: 14,
    opacity: 0.08,
    elevation: 2,
    mascotHeight: 8,
  },
  tile: { minSize: 48, maxSize: 60, gap: 6, borderWidth: 2 },
  type: {
    caption: 16,
    button: 18,
    body: 18,
    title: 28,
    urdu: 72,
    tile: 58,
    urduLineHeight: 1.8,
  },
  scene: {
    landscape: {
      guideWidth: 188,
      gap: 16,
      boardWidth: 496,
      cardHeight: 200,
      panelMinHeight: 76,
      stageHeight: 340,
    },
    stacked: {
      guideHeight: 108,
      guideWidth: 90,
      gap: 8,
      boardWidth: 344,
      cardHeight: 200,
      panelMinHeight: 76,
      stageHeight: 590,
    },
  },
} as const;

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function getLayoutMetrics(
  width: number,
  height: number,
  insets: Partial<Insets> = {},
) {
  width = nonNegative(width);
  height = nonNegative(height);
  const safeInsets: Insets = {
    top: Math.min(height, nonNegative(insets.top ?? 0)),
    right: Math.min(width, nonNegative(insets.right ?? 0)),
    bottom: Math.min(height, nonNegative(insets.bottom ?? 0)),
    left: Math.min(width, nonNegative(insets.left ?? 0)),
  };
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);
  const deviceClass: DeviceClass =
    shortSide < 375
      ? "phoneSmall"
      : shortSide < 410
        ? "phone"
        : shortSide < 600
          ? "phoneLarge"
          : "tablet";
  return {
    width,
    height,
    insets: safeInsets,
    safeWidth: Math.max(0, width - safeInsets.left - safeInsets.right),
    safeHeight: Math.max(0, height - safeInsets.top - safeInsets.bottom),
    orientation:
      width > height ? ("landscape" as const) : ("portrait" as const),
    shortSide,
    longSide,
    aspectRatio: height > 0 ? width / height : 0,
    deviceClass,
    scale: clamp(
      shortSide / responsiveConfig.referenceShortSide,
      responsiveConfig.minScale,
      responsiveConfig.maxScale,
    ),
  };
}

export type LayoutMetrics = ReturnType<typeof getLayoutMetrics>;

export function createResponsiveTokens(scale: number) {
  const safeScale = clamp(
    Number.isFinite(scale) ? scale : 1,
    responsiveConfig.minScale,
    responsiveConfig.maxScale,
  );
  const fontScale = clamp(1 + (safeScale - 1) * 0.5, 0.9, 1.25);
  const s = (value: number) => nonNegative(value) * safeScale;
  const fs = (value: number) => nonNegative(value) * fontScale;
  return {
    s,
    fs,
    fontScale,
    spacing: {
      xs: s(responsiveConfig.spacing.xs),
      sm: s(responsiveConfig.spacing.sm),
      md: s(responsiveConfig.spacing.md),
      lg: s(responsiveConfig.spacing.lg),
      xl: s(responsiveConfig.spacing.xl),
    },
    radii: {
      card: s(responsiveConfig.radii.card),
      picture: s(responsiveConfig.radii.picture),
      tile: s(responsiveConfig.radii.tile),
      button: s(responsiveConfig.radii.button),
    },
    button: {
      height: Math.max(
        responsiveConfig.minTouchTarget,
        s(responsiveConfig.button.height),
      ),
      padding: s(responsiveConfig.button.padding),
      width: s(responsiveConfig.button.width),
    },
    icons: { control: s(responsiveConfig.icons.control) },
    card: {
      pictureSize: s(responsiveConfig.card.pictureSize),
      borderWidth: s(responsiveConfig.card.borderWidth),
    },
    tile: {
      minSize: responsiveConfig.minTouchTarget,
      maxSize: Math.max(
        responsiveConfig.minTouchTarget,
        s(responsiveConfig.tile.maxSize),
      ),
      gap: s(responsiveConfig.tile.gap),
      borderWidth: s(responsiveConfig.tile.borderWidth),
    },
    type: {
      caption: fs(responsiveConfig.type.caption),
      button: fs(responsiveConfig.type.button),
      body: fs(responsiveConfig.type.body),
      title: fs(responsiveConfig.type.title),
      urdu: fs(responsiveConfig.type.urdu),
      tile: fs(responsiveConfig.type.tile),
      urduLineHeight: responsiveConfig.type.urduLineHeight,
    },
  };
}

/** A stage may shrink below the token scale floor so it never leaves the safe area. */
export function getStageMetrics(
  metrics: LayoutMetrics,
  reference?: StageReference,
) {
  const { safeWidth, safeHeight } = metrics;
  const safeAspect = safeHeight > 0 ? safeWidth / safeHeight : 0;
  const stacked = safeAspect < responsiveConfig.stageBreakpoint;
  const defaultReference = stacked
    ? responsiveConfig.reference.stacked
    : responsiveConfig.reference.landscape;
  const canvas = {
    width:
      reference && Number.isFinite(reference.width) && reference.width > 0
        ? reference.width
        : defaultReference.width,
    height:
      reference && Number.isFinite(reference.height) && reference.height > 0
        ? reference.height
        : defaultReference.height,
  };
  const edge = Math.min(
    responsiveConfig.spacing.sm * metrics.scale,
    safeWidth / 2,
    safeHeight / 2,
  );
  const scale = Math.max(
    0,
    Math.min(
      (safeWidth - edge * 2) / canvas.width,
      (safeHeight - edge * 2) / canvas.height,
      responsiveConfig.maxContentWidth / canvas.width,
      responsiveConfig.maxScale,
      metrics.scale,
    ),
  );
  const width = canvas.width * scale;
  const height = canvas.height * scale;
  return {
    reference: canvas,
    stacked,
    edge,
    scale,
    width,
    height,
    left: metrics.insets.left + (safeWidth - width) / 2,
    top: metrics.insets.top + (safeHeight - height) / 2,
  };
}

export type StageMetrics = ReturnType<typeof getStageMetrics>;

export type LetterTileOptions = {
  maxTile?: number;
  minTile?: number;
  gap?: number;
};

/** Tile dimensions are physical dp; divide by a stage's scale when drawing on its canvas. */
export function getLetterTileMetrics(
  availableWidth: number,
  letterCount: number,
  options: LetterTileOptions = {},
) {
  availableWidth = nonNegative(availableWidth);
  letterCount = Math.floor(nonNegative(letterCount));
  const minimum = Math.max(
    responsiveConfig.minTouchTarget,
    nonNegative(options.minTile ?? responsiveConfig.tile.minSize),
  );
  const maximum = Math.max(
    minimum,
    nonNegative(options.maxTile ?? responsiveConfig.tile.maxSize),
  );
  const gap = nonNegative(options.gap ?? responsiveConfig.tile.gap);
  if (letterCount === 0) {
    return {
      size: 0,
      columns: 0,
      rows: 0,
      rowCounts: [] as number[],
      rowWidth: 0,
      height: 0,
      gap,
    };
  }
  // A sub-48dp viewport cannot fit a touch target. Returning its width is the
  // only finite, non-overflowing result; real screen callers provide at least 48dp.
  const columns = Math.min(
    letterCount,
    Math.max(1, Math.floor((availableWidth + gap) / (minimum + gap))),
  );
  const size = Math.max(
    0,
    Math.min(maximum, (availableWidth - gap * (columns - 1)) / columns),
  );
  const rows = Math.ceil(letterCount / columns);
  const rowCounts = Array.from({ length: rows }, (_, row) =>
    Math.min(columns, letterCount - row * columns),
  );
  return {
    size,
    columns,
    rows,
    rowCounts,
    rowWidth: columns * size + gap * (columns - 1),
    height: rows * size + gap * (rows - 1),
    gap,
  };
}

export function getGridColumns(
  width: number,
  minColumnWidth = 240,
  gap = 16,
  maxColumns = 4,
) {
  width = Math.min(nonNegative(width), responsiveConfig.maxContentWidth);
  minColumnWidth = Math.max(1, nonNegative(minColumnWidth));
  gap = nonNegative(gap);
  maxColumns = Math.max(1, Math.floor(nonNegative(maxColumns)));
  return clamp(
    Math.floor((width + gap) / (minColumnWidth + gap)),
    1,
    maxColumns,
  );
}

/**
 * Reference composition in canvas units. Target sizes are compensated for the
 * actual transform. On short screens, keep width stable and reduce the card's
 * vertical space before sacrificing touch targets or adding more letter rows.
 */
export function getWordStageLayout(
  metrics: LayoutMetrics,
  letterCount: number,
) {
  const initialStage = getStageMetrics(metrics);
  const stacked = initialStage.stacked;
  const scene = stacked
    ? responsiveConfig.scene.stacked
    : responsiveConfig.scene.landscape;
  const tokens = createResponsiveTokens(metrics.scale);
  const padding = responsiveConfig.spacing.md;
  const borderWidth = responsiveConfig.card.borderWidth;
  const letterPadding = responsiveConfig.tile.gap;
  const gap = responsiveConfig.spacing.sm;
  const sceneGap = scene.gap;
  const availableWidth = Math.max(0, metrics.safeWidth - initialStage.edge * 2);
  const availableHeight = Math.max(
    0,
    metrics.safeHeight - initialStage.edge * 2,
  );
  const fitScale = stacked
    ? initialStage.scale
    : Math.min(
        availableWidth / initialStage.reference.width,
        metrics.scale,
        responsiveConfig.maxScale,
        responsiveConfig.maxContentWidth / initialStage.reference.width,
      );
  const scale = fitScale > 0 ? fitScale : 1;
  const reference = {
    ...initialStage.reference,
    height:
      fitScale > 0
        ? Math.min(initialStage.reference.height, availableHeight / scale)
        : initialStage.reference.height,
  };
  let boardWidth: number = scene.boardWidth;
  let guideVisible = fitScale > 0;
  const guideWidth = scene.guideWidth;
  const guideHeight = stacked
    ? responsiveConfig.scene.stacked.guideHeight
    : Math.min(reference.height * 0.8, guideWidth * 1.65);
  const buttonHeight = tokens.button.height / scale;

  const calculate = () => {
    const physicalTiles = getLetterTileMetrics(
      Math.max(0, boardWidth - letterPadding * 2 - borderWidth * 2) * scale,
      letterCount,
      {
        maxTile: responsiveConfig.tile.maxSize * scale,
        minTile: responsiveConfig.minTouchTarget,
        gap: responsiveConfig.tile.gap * scale,
      },
    );
    const tile = {
      ...physicalTiles,
      size: physicalTiles.size / scale,
      rowWidth: physicalTiles.rowWidth / scale,
      height: physicalTiles.height / scale,
      gap: physicalTiles.gap / scale,
    };
    const panelHeight = Math.max(
      scene.panelMinHeight,
      tile.height + letterPadding * 2 + borderWidth * 2,
    );
    const reserved =
      panelHeight +
      buttonHeight +
      gap * 2 +
      (stacked && guideVisible ? guideHeight + sceneGap : 0);
    const cardHeight = Math.max(
      0,
      Math.min(scene.cardHeight, reference.height - reserved),
    );
    return { tile, panelHeight, cardHeight, reserved };
  };
  let geometry = calculate();
  // Last resort: use the guide's space for the lesson. This is a space-based
  // rule, independent of device names or platform.
  if (geometry.cardHeight < scene.cardHeight * 0.6 && guideVisible) {
    guideVisible = false;
    if (!stacked) boardWidth = reference.width;
    geometry = calculate();
  }
  const { cardHeight } = geometry;
  const stage = getStageMetrics(metrics, reference);
  const innerWidth = Math.max(0, boardWidth - padding * 2 - borderWidth * 2);
  const innerHeight = Math.max(0, cardHeight - padding * 2 - borderWidth * 2);
  const pictureWidth = Math.min(innerWidth * 0.42, innerHeight);
  const wordWidth = Math.max(0, innerWidth - pictureWidth - sceneGap);
  const wordSize = Math.min(
    responsiveConfig.type.urdu,
    tokens.type.urdu / scale,
    innerHeight /
      (responsiveConfig.type.urduLineHeight *
        responsiveConfig.maxFontSizeMultiplier),
    wordWidth / (Math.max(3, nonNegative(letterCount)) * 0.68),
  );
  const navGap = gap;
  const navigationButtonWidth = Math.min(
    responsiveConfig.button.width,
    (boardWidth - buttonHeight - navGap * 2) / 2,
  );
  const buttonLayout = {
    radius: buttonHeight / 2,
    gap: tokens.spacing.xs / scale,
    padding: tokens.button.padding / scale,
    borderWidth: tokens.card.borderWidth / scale,
    iconSize: tokens.icons.control / scale,
    captionSize: tokens.type.caption / scale,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
  };
  const exitSize = tokens.button.height;
  const stackHeight =
    cardHeight + geometry.panelHeight + buttonHeight + gap * 2;
  return {
    stage,
    stacked,
    boardWidth,
    cardHeight,
    gap,
    sceneGap,
    padding,
    buttonHeight,
    guideWidth: guideVisible ? guideWidth : 0,
    guideHeight: guideVisible ? guideHeight : 0,
    guideVisible,
    letterPadding,
    borderWidth,
    navGap,
    pictureWidth,
    pictureSize: pictureWidth * 0.9,
    wordSize,
    wordLineHeight: wordSize * responsiveConfig.type.urduLineHeight,
    navigationButtonWidth: Math.max(0, navigationButtonWidth),
    buttonLayout,
    exitSize,
    exitInset: tokens.spacing.sm,
    exitButtonLayout: {
      ...buttonLayout,
      radius: exitSize / 2,
      gap: tokens.spacing.xs,
      padding: tokens.button.padding,
      borderWidth: tokens.card.borderWidth,
      iconSize: tokens.icons.control,
      captionSize: tokens.type.caption,
    },
    captionSize: buttonLayout.captionSize,
    iconSize: buttonLayout.iconSize,
    maxFontSizeMultiplier: responsiveConfig.maxFontSizeMultiplier,
    glyphRatio: 0.72,
    statusSize: responsiveConfig.accessibility.statusSize / scale,
    radius: responsiveConfig.radii,
    shadow: {
      height: responsiveConfig.shadow.mascotHeight,
      card: {
        shadowColor: "#81728E",
        shadowOffset: { width: 0, height: responsiveConfig.shadow.cardOffset },
        shadowRadius: responsiveConfig.shadow.cardRadius,
        shadowOpacity: responsiveConfig.shadow.opacity,
        elevation: responsiveConfig.shadow.elevation,
      },
      panel: {
        shadowColor: "#81728E",
        shadowOffset: { width: 0, height: responsiveConfig.shadow.panelOffset },
        shadowRadius: responsiveConfig.shadow.panelRadius,
        shadowOpacity: responsiveConfig.shadow.opacity,
        elevation: responsiveConfig.shadow.elevation,
      },
    },
    tile: geometry.tile,
    panelHeight: geometry.panelHeight,
    stackHeight,
    compositionHeight:
      stackHeight + (stacked && guideVisible ? guideHeight + sceneGap : 0),
  };
}
