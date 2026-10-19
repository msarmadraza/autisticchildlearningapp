import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useApp } from "../context/AppContext";
import { TextLabel } from "./ui";
import { useFullBleedActivityBackground } from "./ActivityStage";
import ScreenStage from "./ScreenStage";
import {
  createResponsiveTokens,
  getStageMetrics,
  responsiveConfig,
} from "../theme/responsive";

export default function ActivityLoadingScreen({
  progress,
  activityName,
  responsive = false,
}: {
  progress: number;
  activityName: string;
  responsive?: boolean;
}) {
  const { progress: preferences } = useApp();
  const fullBleedBackground = useFullBleedActivityBackground();
  const { height } = useWindowDimensions();
  const mascotBob = useRef(new Animated.Value(0)).current;
  const percent = Math.max(0, Math.min(100, Math.round(progress * 100)));

  useEffect(() => {
    if (!preferences.motion) {
      mascotBob.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotBob, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(mascotBob, {
          toValue: 0,
          duration: 850,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [mascotBob, preferences.motion]);

  const renderContent = (mascotHeight: number, captionSize = 20, gap = 20) => (
    <View style={[styles.content, { gap }]}>
      <Animated.View
        style={{
          height: mascotHeight,
          aspectRatio: 397 / 707,
          transform: [
            {
              translateY: mascotBob.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -6],
              }),
            },
          ],
        }}
      >
        <Image
          source={require("../assets/loading/bhalu-front.webp")}
          accessibilityLabel="Bhalu, the Orbly mascot"
          resizeMode="contain"
          style={{ width: "100%", height: "100%" }}
        />
      </Animated.View>
      <TextLabel
        size={captionSize}
        maxFontSizeMultiplier={
          responsive ? responsiveConfig.maxFontSizeMultiplier : undefined
        }
        weight="extra"
        color="#355B57"
        style={styles.loadingText}
      >
        Loading...
      </TextLabel>
    </View>
  );
  return (
    <View
      testID="activity-loading-screen"
      accessibilityRole="progressbar"
      accessibilityLabel={`Loading ${activityName}, ${percent}% complete`}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.root, fullBleedBackground && styles.transparentRoot]}
    >
      {responsive ? (
        <ScreenStage
          testID="learn-loading-stage"
          compose={(metrics) => {
            const stage = getStageMetrics(metrics);
            const tokens = createResponsiveTokens(metrics.scale);
            return {
              stage,
              captionSize: tokens.type.button / (stage.scale || 1),
              mascotHeight: Math.min(184, stage.reference.height * 0.45),
              gap: responsiveConfig.spacing.lg,
            };
          }}
        >
          {(layout) => (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {renderContent(
                layout.mascotHeight,
                layout.captionSize,
                layout.gap,
              )}
            </View>
          )}
        </ScreenStage>
      ) : (
        renderContent(Math.min(184, Math.max(118, height * 0.3)))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  transparentRoot: { backgroundColor: "transparent" },
  content: {
    alignItems: "center",
  },
  loadingText: { marginTop: 8 },
});
