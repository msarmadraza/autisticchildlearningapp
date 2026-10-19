# Shared responsive system and complete Learn feature

Implemented in the current workspace. The user approved the word-builder reference and then authorized all Learn pages together. The Learn menu, eight activities, letter library, counting objects, matching quizzes, completion states and Learn loader now share the responsive system. No dependency was added; artwork, fonts, palettes, curriculum, recorded narration, progress semantics and native orientation locking are preserved.

## Audit summary

- Independent per-lesson caps and height breakpoints changed proportions (`data/little-words.ts`, previous implementation).
- Bear and card used separate absolute coordinates (`components/LittleWordsActivity.tsx`, previous implementation).
- Short-screen exit used 44dp; control font/icon thresholds differed (`LittleWordsActivity.tsx`, `LessonControls.tsx`).
- Full Urdu words had fixed-height text boxes and no font scaling cap (`LittleWordsActivity.tsx`).
- Root RTL direction differed between platforms.
- Safe-area support already existed and is now consumed exactly once. No module-level Dimensions.get calls were found.

See [full audit](responsive-audit.md) for before-change references and pending findings across other screens.

## Validation

TypeScript and all 220 tests passed. Pure tests cover both orientations, 2–8-letter words, all ten number counts, calendar ordering, all inset edges, larger display sizes and the 1.2 text scaling cap. Browser geometry checks passed for all eight activities at every one of the 24 viewport entries. Complete interactive walkthroughs passed at 360×640, 640×360, 768×1024 and 1600×900, including all eight completion paths and their once-only rewards. Phone and tablet resize checks retained selected items. Android/iOS physical-device checks remain in the [verification checklist](responsive-verification.md).

## Complete responsive system files

### theme/responsive.ts

```ts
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
```

### theme/useResponsive.ts

```ts
import { createContext, useContext, useMemo } from "react";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  createResponsiveTokens,
  getGridColumns,
  getLayoutMetrics,
} from "./responsive";

/** A shell may already have consumed its safe area and measured its content. */
export const ResponsiveViewportContext = createContext<{
  width: number;
  height: number;
  safeAreaApplied: boolean;
} | null>(null);

/** A mounted responsive stage opts into portrait presentation in its shell. */
export const ResponsivePresentationContext = createContext<
  ((enabled: boolean) => void) | null
>(null);

export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const viewport = useContext(ResponsiveViewportContext);
  return useMemo(() => {
    const windowMetrics = getLayoutMetrics(width, height, insets);
    const metrics = viewport
      ? {
          ...windowMetrics,
          safeWidth: viewport.width,
          safeHeight: viewport.height,
        }
      : windowMetrics;
    const tokens = createResponsiveTokens(metrics.scale);
    return {
      ...metrics,
      metrics,
      tokens,
      s: tokens.s,
      fs: tokens.fs,
      fontScale,
      safeAreaApplied: viewport?.safeAreaApplied ?? false,
      columns: (minimumWidth?: number, gap?: number, maximum?: number) =>
        getGridColumns(metrics.safeWidth, minimumWidth, gap, maximum),
    };
  }, [
    width,
    height,
    fontScale,
    insets.top,
    insets.right,
    insets.bottom,
    insets.left,
    viewport?.width,
    viewport?.height,
    viewport?.safeAreaApplied,
  ]);
}
```

### components/ScreenStage.tsx

```tsx
import React, { useContext, useEffect, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  createResponsiveTokens,
  getLayoutMetrics,
  getStageMetrics,
  LayoutMetrics,
  StageMetrics,
  responsiveConfig,
} from "../theme/responsive";
import {
  ResponsivePresentationContext,
  useResponsive,
} from "../theme/useResponsive";
import { fonts } from "../theme";

type StageLayout = { stage: StageMetrics };

export function ResponsiveDebugOverlay({
  metrics,
  stage,
  enabled = false,
}: {
  metrics: LayoutMetrics;
  stage: StageMetrics;
  enabled?: boolean;
}) {
  if (!__DEV__ || !enabled) return null;
  const tokens = createResponsiveTokens(metrics.scale);
  return (
    <View
      pointerEvents="none"
      testID="responsive-debug-overlay"
      style={[
        styles.debug,
        {
          bottom: tokens.spacing.sm,
          right: tokens.spacing.sm,
          padding: tokens.spacing.sm,
          borderRadius: tokens.radii.picture,
        },
      ]}
    >
      <Text
        style={{
          color: "#FFFFFF",
          fontFamily: fonts.bold,
          fontSize: tokens.type.caption,
        }}
        maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
      >
        {`${Math.round(metrics.width)} × ${Math.round(metrics.height)} · ${metrics.orientation}\n`}
        {`scale ${metrics.scale.toFixed(2)} · stage ${stage.scale.toFixed(2)} · ${metrics.deviceClass}\n`}
        {`safe ${Math.round(metrics.safeWidth)} × ${Math.round(metrics.safeHeight)}`}
      </Text>
    </View>
  );
}

/**
 * One uniformly scaled reference canvas. Insets are consumed exactly once;
 * decorative backgrounds cover the viewport, controls can live in the safe
 * overlay outside the transform, and all composition placement uses flex.
 */
export default function ScreenStage<T extends StageLayout = StageLayout>({
  children,
  compose,
  overlay,
  background,
  debug = false,
  testID = "screen-stage",
}: {
  children: (layout: T, metrics: LayoutMetrics) => React.ReactNode;
  compose?: (metrics: LayoutMetrics) => T;
  overlay?: (layout: T, metrics: LayoutMetrics) => React.ReactNode;
  background?: React.ReactNode | ImageSourcePropType;
  debug?: boolean;
  testID?: string;
}) {
  const responsive = useResponsive();
  const setResponsivePresentation = useContext(ResponsivePresentationContext);
  useEffect(() => {
    setResponsivePresentation?.(true);
    return () => setResponsivePresentation?.(false);
  }, [setResponsivePresentation]);
  const [measured, setMeasured] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const rootMetrics = measured
    ? getLayoutMetrics(
        measured.width,
        measured.height,
        responsive.safeAreaApplied ? {} : responsive.insets,
      )
    : responsive.metrics;
  // Classification and token scale use the full window, while canvas fitting
  // uses the real parent bounds (including split-screen and safe-area shells).
  const metrics = {
    ...responsive.metrics,
    safeWidth: rootMetrics.safeWidth,
    safeHeight: rootMetrics.safeHeight,
  };
  const layout = compose
    ? compose(metrics)
    : ({ stage: getStageMetrics(metrics) } as T);
  const { stage } = layout;
  const inset = responsive.safeAreaApplied
    ? { top: 0, right: 0, bottom: 0, left: 0 }
    : responsive.insets;
  const safePadding = {
    paddingTop: inset.top,
    paddingRight: inset.right,
    paddingBottom: inset.bottom,
    paddingLeft: inset.left,
  };
  return (
    <View
      testID={testID}
      style={styles.root}
      onLayout={({ nativeEvent }) => {
        const { width, height } = nativeEvent.layout;
        if (width > 0 && height > 0)
          setMeasured((previous) =>
            previous?.width === width && previous.height === height
              ? previous
              : { width, height },
          );
      }}
    >
      {React.isValidElement(background) ? (
        background
      ) : background ? (
        <Image
          source={background as ImageSourcePropType}
          resizeMode="cover"
          accessible={false}
          style={styles.background}
        />
      ) : null}
      <View style={[styles.safe, safePadding]}>
        <View
          style={[styles.frame, { width: stage.width, height: stage.height }]}
        >
          <View
            testID="screen-stage-canvas"
            style={{
              width: stage.reference.width,
              height: stage.reference.height,
              flexShrink: 0,
              transform: [{ scale: stage.scale }],
              direction: "ltr",
            }}
          >
            {children(layout, metrics)}
          </View>
        </View>
      </View>
      <View pointerEvents="box-none" style={[styles.overlay, safePadding]}>
        <View pointerEvents="box-none" style={styles.overlayContent}>
          {overlay?.(layout, metrics)}
          <ResponsiveDebugOverlay
            enabled={debug}
            metrics={metrics}
            stage={stage}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    backgroundColor: "transparent",
    direction: "ltr",
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  safe: { flex: 1, alignItems: "center", justifyContent: "center" },
  frame: { alignItems: "center", justifyContent: "center" },
  overlay: { ...StyleSheet.absoluteFillObject },
  overlayContent: { flex: 1 },
  debug: { position: "absolute", backgroundColor: "#121B46E6" },
});
```

### components/LittleWordsActivity.tsx

```tsx
import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import { useApp } from "../context/AppContext";
import { littleWords, WordCue } from "../data/little-words";
import { wordCueAtTime, wordLetterAtTime } from "../data/learn-audio";
import { wordsAudioSources } from "../data/learn-audio-sources";
import { fonts } from "../theme";
import { getWordStageLayout } from "../theme/responsive";
import ScreenStage from "./ScreenStage";
import CalmLearningBackground from "./CalmLearningBackground";
import LittleLetterGlyph from "./LittleLetterGlyph";
import { LessonExitButton, ToyButton } from "./LessonControls";
import Picture from "./Picture";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";

export default function LittleWordsActivity({
  index,
  onPrevious,
  onNext,
}: {
  index: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const { progress } = useApp();
  const item = littleWords[index];
  const [cue, setCue] = useState<WordCue | null>(null);
  const [focusedLetter, setFocusedLetter] = useState<number | null>(null);
  const pop = useRef(new Animated.Value(1)).current;
  const letterPop = useRef(new Animated.Value(1)).current;
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(wordsAudioSources[item.id], progress.sound);
  const reset = () => {
    stop();
    setCue(null);
    setFocusedLetter(null);
    pop.stopAnimation();
    pop.setValue(1);
    letterPop.stopAnimation();
    letterPop.setValue(1);
  };
  useEffect(() => {
    setCue("word");
    setFocusedLetter(null);
    pop.stopAnimation();
    pop.setValue(1);
    letterPop.stopAnimation();
    letterPop.setValue(1);
  }, [item.id, letterPop, pop]);
  useEffect(() => {
    if (!audioStatus.playing && !audioStatus.didJustFinish) return;
    const milliseconds = audioStatus.currentTime * 1000;
    const synchronizedCue = wordCueAtTime(item.id, milliseconds);
    const synchronizedLetter = wordLetterAtTime(item.id, milliseconds);
    setCue((previous) =>
      previous === synchronizedCue ? previous : synchronizedCue,
    );
    setFocusedLetter((previous) =>
      previous === synchronizedLetter ? previous : synchronizedLetter,
    );
  }, [
    audioStatus.currentTime,
    audioStatus.didJustFinish,
    audioStatus.playing,
    item.id,
  ]);
  useEffect(() => {
    if (cue !== "word" || !progress.motion) return;
    pop.stopAnimation();
    pop.setValue(1);
    Animated.sequence([
      Animated.timing(pop, {
        toValue: 1.035,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.spring(pop, {
        toValue: 1,
        speed: 18,
        bounciness: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cue, pop, progress.motion]);
  useEffect(() => {
    letterPop.stopAnimation();
    letterPop.setValue(1);
    if (focusedLetter !== null && progress.motion) {
      Animated.sequence([
        Animated.timing(letterPop, {
          toValue: 1.09,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(letterPop, {
          toValue: 1.03,
          speed: 18,
          bounciness: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [focusedLetter, progress.motion, letterPop]);

  const explore = () => {
    if (audioStatus.playing) stop();
    else void replay();
  };
  return (
    <ScreenStage
      testID="little-words-board"
      background={<CalmLearningBackground tone="words" />}
      compose={(metrics) => getWordStageLayout(metrics, item.letters.length)}
      overlay={(layout) => (
        <LessonExitButton
          size={layout.exitSize}
          inset={layout.exitInset}
          layout={layout.exitButtonLayout}
          onBeforeExit={reset}
          testID="words-exit"
        />
      )}
    >
      {(layout) => (
        <>
          <View
            style={[
              s.scene,
              {
                flexDirection: layout.stacked ? "column" : "row",
                gap: layout.sceneGap,
                alignItems: layout.stacked ? "center" : "flex-end",
              },
            ]}
          >
            {layout.guideVisible && (
              <View
                pointerEvents="none"
                style={[
                  s.guideColumn,
                  {
                    width: layout.guideWidth,
                    height: layout.guideHeight,
                  },
                ]}
              >
                <View
                  style={[
                    s.mascotShadow,
                    {
                      width: "62%",
                      height: layout.shadow.height,
                      borderRadius: layout.radius.button,
                    },
                  ]}
                />
                <Image
                  testID="word-guide-bear"
                  source={require("../assets/little-words/guide-bear-classic-v3.webp")}
                  accessible
                  accessibilityLabel="Bhalu is presenting the word"
                  resizeMode="contain"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
            )}
            <View style={{ width: layout.boardWidth, gap: layout.gap }}>
              <View
                testID="word-learning-card"
                style={[
                  s.board,
                  layout.shadow.card,
                  {
                    height: layout.cardHeight,
                    borderRadius: layout.radius.card,
                    borderWidth: layout.borderWidth,
                    padding: layout.padding,
                  },
                ]}
              >
                <View style={[s.wordAndPicture, { gap: layout.sceneGap }]}>
                  <View
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={item.english}
                    testID="word-picture"
                    style={{
                      width: layout.pictureWidth,
                      aspectRatio: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: item.accent + "12",
                      borderColor: item.accent + "38",
                      borderWidth: layout.borderWidth,
                      borderRadius: layout.radius.picture,
                    }}
                  >
                    <View
                      importantForAccessibility="no-hide-descendants"
                      accessibilityElementsHidden
                    >
                      <Picture value={item.picture} size={layout.pictureSize} />
                    </View>
                  </View>
                  <Animated.View
                    testID="word-full"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      alignItems: "center",
                      justifyContent: "center",
                      transform: [{ scale: cue === "word" ? pop : 1 }],
                    }}
                  >
                    <Text
                      testID="word-full-label"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                      accessibilityLanguage="ur"
                      style={{
                        fontFamily: fonts.urdu,
                        fontSize: layout.wordSize,
                        lineHeight: layout.wordLineHeight,
                        width: "100%",
                        color: item.accent,
                        textAlign: "center",
                        writingDirection: "rtl",
                        includeFontPadding: true,
                        flexShrink: 1,
                      }}
                    >
                      {item.urdu}
                    </Text>
                  </Animated.View>
                </View>
              </View>
              <View
                testID="word-letter-panel"
                style={[
                  s.letterPanel,
                  layout.shadow.panel,
                  {
                    minHeight: layout.panelHeight,
                    borderRadius: layout.radius.card,
                    borderWidth: layout.borderWidth,
                    padding: layout.letterPadding,
                  },
                ]}
              >
                <View
                  testID="word-letter-boxes"
                  accessibilityLabel={
                    "Letters in " + item.roman + ", from right to left"
                  }
                  style={{ width: "100%", gap: layout.tile.gap }}
                >
                  {layout.tile.rowCounts.map((count, row) => (
                    <View
                      key={row}
                      style={[s.letterRow, { gap: layout.tile.gap }]}
                    >
                      {item.letters
                        .slice(
                          row * layout.tile.columns,
                          row * layout.tile.columns + count,
                        )
                        .map((letter, column) => {
                          const n = row * layout.tile.columns + column;
                          const active = focusedLetter === n;
                          const spellingActive = focusedLetter !== null;
                          return (
                            <Animated.View
                              key={item.id + "-" + n}
                              testID={"word-letter-" + n}
                              accessible
                              accessibilityLabel={
                                (active
                                  ? "Current spelling letter"
                                  : "Letter") +
                                " " +
                                (n + 1) +
                                " of " +
                                item.letters.length +
                                ": " +
                                letter.name +
                                ", " +
                                letter.letter
                              }
                              style={[
                                s.letterBox,
                                {
                                  width: layout.tile.size,
                                  aspectRatio: 1,
                                  borderWidth: layout.borderWidth,
                                  borderRadius: layout.radius.tile,
                                  backgroundColor: active
                                    ? item.accent
                                    : "#FFFEFB",
                                  borderColor: active
                                    ? item.accent
                                    : item.accent + "9C",
                                  opacity: spellingActive && !active ? 0.58 : 1,
                                  transform: [
                                    { scale: active ? letterPop : 1 },
                                  ],
                                },
                              ]}
                            >
                              <LittleLetterGlyph
                                id={letter.id}
                                size={layout.tile.size * layout.glyphRatio}
                                color={active ? "#FFFFFF" : item.accent}
                              />
                            </Animated.View>
                          );
                        })}
                    </View>
                  ))}
                </View>
              </View>
              <View style={[s.controls, { gap: layout.navGap }]}>
                <ToyButton
                  icon="arrow-back"
                  label="Previous word"
                  testID="word-previous"
                  color="white"
                  width={layout.buttonHeight}
                  height={layout.buttonHeight}
                  layout={layout.buttonLayout}
                  disabled={index === 0}
                  onPress={() => {
                    reset();
                    onPrevious();
                  }}
                />
                <ToyButton
                  icon="volume-high"
                  caption={audioStatus.playing ? "Stop" : "Listen"}
                  label={
                    audioStatus.playing
                      ? "Stop narration"
                      : "Replay " + item.roman + " and its spelling"
                  }
                  testID="word-listen"
                  width={layout.navigationButtonWidth}
                  height={layout.buttonHeight}
                  layout={layout.buttonLayout}
                  onPress={explore}
                />
                <ToyButton
                  icon={
                    index === littleWords.length - 1
                      ? "checkmark"
                      : "arrow-forward"
                  }
                  label={
                    index === littleWords.length - 1
                      ? "Play word matching game"
                      : "Next word"
                  }
                  color="green"
                  caption={index === littleWords.length - 1 ? "Play" : "Next"}
                  testID="word-next"
                  width={layout.navigationButtonWidth}
                  height={layout.buttonHeight}
                  layout={layout.buttonLayout}
                  onPress={() => {
                    reset();
                    onNext();
                  }}
                />
              </View>
            </View>
          </View>
          <View
            testID="word-cue"
            accessibilityLiveRegion="polite"
            accessibilityLabel={
              focusedLetter !== null
                ? "Letter " +
                  (focusedLetter + 1) +
                  " of " +
                  item.letters.length +
                  ": " +
                  item.letters[focusedLetter].name
                : cue === "spelling"
                  ? "Spelling: " +
                    item.letters.map((letter) => letter.name).join(", ")
                  : cue === "word"
                    ? "Whole word: " + item.roman
                    : "Ready"
            }
            style={[
              s.hiddenStatus,
              { width: layout.statusSize, height: layout.statusSize },
            ]}
          />
        </>
      )}
    </ScreenStage>
  );
}

const s = StyleSheet.create({
  scene: {
    flex: 1,
    justifyContent: "center",
    direction: "ltr",
    backgroundColor: "transparent",
  },
  guideColumn: { alignItems: "center", justifyContent: "flex-end" },
  mascotShadow: {
    position: "absolute",
    bottom: 0,
    backgroundColor: "#6F4D3530",
  },
  board: {
    backgroundColor: "#FFFEFBF7",
    borderColor: "#FFFFFF",
    justifyContent: "center",
  },
  wordAndPicture: {
    flexDirection: "row",
    alignItems: "center",
    direction: "ltr",
  },
  letterPanel: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF9F1F2",
    borderColor: "#FFFFFF",
  },
  letterRow: {
    width: "100%",
    flexDirection: "row-reverse",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "center",
  },
  letterBox: { alignItems: "center", justifyContent: "center" },
  controls: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hiddenStatus: {
    position: "absolute",
    bottom: 0,
    overflow: "hidden",
  },
});
```

## Supporting integration

- `components/ActivityStage.tsx`: shares measured safe content bounds and allows a mounted ScreenStage to opt into portrait preview. Unmigrated content retains the rotation prompt.
- `components/LessonControls.tsx`: optional button metrics override layout only; defaults for other lessons remain. Exit targets use logical start inside an LTR container.
- `components/ui.tsx`: TextLabel forwards optional font multiplier and fitting props.
- `data/little-words.ts`: removed the obsolete layout function; curriculum and cue helpers remain.
- `tests/responsive.test.cjs`: matrix, inset, rotation, tile wrap, touch target, type cap, grid, and transient-input tests.
- `tests/little-words.test.cjs`: curriculum assertions retained; layout assertions now use the shared system.
- `design-review/capture-responsive-words.cjs`: rendered geometry and live-resize assertions.

## Learn batch files and debug overlay

Temporarily add the `debug` prop to ScreenStage in the word component in a development build. It shows live window size, safe bounds, token scale, actual canvas scale, orientation, and device class. It is off by default and disabled in production.

The approved Learn batch adds these pure compositions over the common metrics/tokens:

- `theme/responsive-foundations.ts`: letter/number scenes, wrapping count objects, safe letter library.
- `theme/responsive-vocabulary.ts`: color/body grids and animal scene with scrollable selectors.
- `theme/responsive-calendar.ts`: chronological RTL calendar rows and selected weekday focus.
- `theme/responsive-learn.ts`: measured Learn menu grid and matching quiz composition.

All eight `components/Little*Activity.tsx` files use `ScreenStage`. `LearningHub.tsx` uses `useResponsive` with measured width, while `LessonScreen.tsx` uses `ScreenStage` for all matching and success states. `CountingObjects.tsx` accepts optional shared grid/decoration metrics; its legacy defaults are preserved. `ActivityLoadingScreen.tsx` accepts a Learn-only responsive opt-in, supplied by `App.tsx`. `ActivityStage.tsx` recognizes migrated Learn themes in portrait as well as stage registration.

`tests/responsive-learn.test.cjs` and `tests/responsive-lessons.test.cjs` extend the complete orientation/inset/display-size matrix. `design-review/capture-learn-flow.cjs` verifies the rendered menu, all activities, selectors, quizzes, narration and completion paths. Learn screenshots/reports are under `output/responsive-learn/`. The [verification checklist](responsive-verification.md) includes native stress cases; physical Android/iOS verification remains not run.
