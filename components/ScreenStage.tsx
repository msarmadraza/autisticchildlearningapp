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
