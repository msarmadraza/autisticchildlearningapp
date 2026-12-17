import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  ImageSourcePropType,
  StyleSheet,
  View,
} from "react-native";
import { colors, dashboardTokens } from "../theme";
import { useApp } from "../context/AppContext";
import { Icon, Tap, TextLabel } from "./ui";
import RateButtonArt from "./RateButtonArt";

const WINTER_MASCOT = require("../assets/dashboard/winter-mascot-standee.webp");
const WINTER_BACKGROUND = require("../assets/dashboard/winter-background.webp");
const SNOWFALL_DURATION_MS = 10_000;

// Dashboard covers have 22 px of outer padding. Clip 2 px farther into the art
// so image interpolation cannot show the tile backing at the edge.
const COVER_CROP_PER_EDGE = 24;
const COVER_HEIGHT = 1024;
const COVER_SCALE = COVER_HEIGHT / (COVER_HEIGHT - 2 * COVER_CROP_PER_EDGE);
const WIDE_COVER_WIDTH = 2048;
const WIDE_COVER_SCALE_X = WIDE_COVER_WIDTH / (WIDE_COVER_WIDTH - 2 * COVER_CROP_PER_EDGE);

function Snowflake({
  left,
  phase,
  size,
  cycles,
  opacity,
  height,
  reduceMotion,
  snowfall,
}: {
  left: number;
  phase: number;
  size: number;
  cycles: number;
  opacity: number;
  height: number;
  reduceMotion: boolean;
  snowfall: Animated.Value;
}) {
  const transform = useMemo(() => {
    // Stagger each flake's starting position and wrap it after it leaves the screen.
    const fall = Animated.modulo(Animated.add(Animated.multiply(snowfall, cycles), phase), 1);
    return [
      { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [-16, height + 16] }) },
      { translateX: fall.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, size * 1.4, 0] }) },
    ];
  }, [snowfall, cycles, phase, height, size]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: `${left}%`,
        top: reduceMotion ? `${phase * 100}%` : 0,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: "#FFFFFF",
        opacity: reduceMotion ? opacity * 0.6 : opacity,
        transform: reduceMotion ? undefined : transform,
      }}
    />
  );
}

export function SnowfallOverlay({ height }: { height: number }) {
  const { progress } = useApp();
  const snowfall = useRef(new Animated.Value(0)).current;
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!progress.motion) return;

    setFinished(false);
    snowfall.setValue(0);
    const animation = Animated.timing(snowfall, {
      toValue: 1,
      duration: SNOWFALL_DURATION_MS,
      easing: Easing.linear,
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start(({ finished }) => {
      if (finished) setFinished(true);
    });
    return () => animation.stop();
  }, [progress.motion, snowfall]);

  const flakes = useMemo(
    () =>
      Array.from({ length: 42 }).map((_, index) => ({
        id: index,
        left: Math.random() * 100,
        phase: Math.random(),
        size: 4 + Math.random() * 8,
        cycles: SNOWFALL_DURATION_MS / (5000 + Math.random() * 6000),
        opacity: 0.5 + Math.random() * 0.45,
      })),
    [],
  );

  if (progress.motion && finished) return null;

  return (
    <View
      testID="dashboard-snowfall"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      {flakes.map((flake) => (
        <Snowflake
          key={flake.id}
          {...flake}
          height={height}
          reduceMotion={!progress.motion}
          snowfall={snowfall}
        />
      ))}
    </View>
  );
}

export function WinterBackdrop({ height }: { height: number }) {
  return (
    <View
      testID="dashboard-winter-backdrop"
      pointerEvents="none"
      style={styles.backdrop}
    >
      <Image
        source={WINTER_BACKGROUND}
        accessible={false}
        resizeMode="cover"
        style={styles.fillImage}
      />
      <SnowfallOverlay height={height} />
    </View>
  );
}

export function WinterMascot({ size, width }: { size: number; width: number }) {
  const { progress } = useApp();
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    bob.setValue(0);
    if (!progress.motion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [progress.motion]);
  return (
    <Animated.View
      testID="dashboard-mascot"
      accessible
      accessibilityLabel="Bhalu is waving hello"
      style={{
        width,
        height: size,
        overflow: "hidden",
        transform: [
          {
            translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }),
          },
        ],
      }}
    >
      <Image
        source={WINTER_MASCOT}
        accessible={false}
        resizeMode="contain"
        // Bhalu's silhouette is centered at 47.5% of the square artwork.
        style={{ position: "absolute", left: width / 2 - size * 0.475, width: size, height: size }}
      />
    </Animated.View>
  );
}

export type WinterTileItem = {
  id: string;
  title: string;
  accent: string;
  cover: ImageSourcePropType;
  wide?: boolean;
};

export function WinterTile({
  item,
  size,
  gap,
  onPress,
  testID,
}: {
  item: WinterTileItem;
  size: number;
  gap: number;
  onPress: () => void;
  testID: string;
}) {
  const width = item.wide ? size * 2 + gap : size;
  const depth = Math.max(2, Math.round(size * 0.035));
  const borderRadius = Math.round(size * 0.08);
  return (
    <Tap
      testID={testID}
      label={item.title}
      sound="card-select"
      onPress={onPress}
      style={{ width, height: size }}
    >
      <View
        style={[
          styles.tileShadow,
          { top: depth, borderRadius, backgroundColor: shadeColor(item.accent, -0.3) },
        ]}
      />
      <View style={[
        styles.tileFace,
        {
          bottom: depth,
          borderRadius,
          borderWidth: Math.max(1.5, Math.min(3, size * 0.024)),
          borderColor: item.accent,
        },
      ]}>
        <Image
          source={item.cover}
          style={[styles.tileImage, item.wide && styles.wideTileImage]}
          resizeMode="stretch"
        />
      </View>
    </Tap>
  );
}

export function shadeColor(hex: string, amount: number) {
  const clean = hex.replace("#", "");
  const value = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, Math.round(((value >> 16) & 255) * (1 + amount))));
  const g = Math.max(0, Math.min(255, Math.round(((value >> 8) & 255) * (1 + amount))));
  const b = Math.max(0, Math.min(255, Math.round((value & 255) * (1 + amount))));
  return `rgb(${r}, ${g}, ${b})`;
}

const dashboardButtonArt = {
  parents: {
    source: require("../assets/dashboard/ui-3d/for-parents-button.png"),
    aspectRatio: 336 / 132,
  },
  sound: {
    source: require("../assets/dashboard/ui-3d/speaker-button.png"),
    aspectRatio: 1,
  },
  rewards: {
    source: require("../assets/dashboard/ui-3d/gift-button.png"),
    aspectRatio: 1,
  },
  // Drawn rather than required: see RateButtonArt.
  rate: {
    source: null,
    aspectRatio: 1,
  },
} as const;

export function WinterArtButton({
  control,
  label,
  size,
  muted = false,
  onPress,
  testID,
}: {
  control: keyof typeof dashboardButtonArt;
  label: string;
  size: number;
  muted?: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const { source, aspectRatio } = dashboardButtonArt[control];

  return (
    <Tap
      testID={testID}
      label={label}
      onPress={onPress}
      style={{ width: size * aspectRatio, height: size }}
    >
      {source ? (
        <Image
          source={source}
          accessible={false}
          resizeMode="contain"
          style={[styles.fillImage, muted && styles.mutedButtonArt]}
        />
      ) : (
        <RateButtonArt size={size} />
      )}
      {muted && (
        <View pointerEvents="none" style={styles.muteOverlay}>
          <View style={[styles.muteSlash, { width: size * 0.62 }]} />
        </View>
      )}
    </Tap>
  );
}

export function UrduKidsBrand({ width }: { width: number }) {
  return (
    <Image
      testID="dashboard-wordmark"
      source={require("../assets/dashboard/ui-3d/urdu-for-kids-wordmark.png")}
      accessible
      accessibilityLabel="Urdu for Kids"
      resizeMode="contain"
      style={{ width, height: width * (168 / 522) }}
    />
  );
}

export function DashboardStateCard({
  variant,
  title,
  message,
  actionLabel,
  onAction,
}: {
  variant: "loading" | "empty" | "error";
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const defaults = {
    loading: {
      icon: "sparkles" as const,
      title: "Getting your adventure ready",
      message: "Bhalu is packing a little learning magic.",
    },
    empty: {
      icon: "leaf-outline" as const,
      title: "Your first path is waiting",
      message: "New learning adventures will appear here.",
    },
    error: {
      icon: "refresh-outline" as const,
      title: "Let's try that again",
      message: "Something needs a tiny reset.",
    },
  }[variant];
  return (
    <View
      accessibilityRole={variant === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={styles.stateCard}
    >
      <View style={styles.stateIcon}>
        <Icon name={defaults.icon} size={24} color={colors.purple} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <TextLabel size={17} weight="extra">
          {title || defaults.title}
        </TextLabel>
        <TextLabel size={13} color={colors.muted} weight="semibold">
          {message || defaults.message}
        </TextLabel>
      </View>
      {actionLabel && onAction && (
        <Tap label={actionLabel} onPress={onAction} style={styles.stateAction}>
          <TextLabel size={13} color="#fff" weight="extra">
            {actionLabel}
          </TextLabel>
        </Tap>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, overflow: "hidden" },
  tileShadow: {
    ...StyleSheet.absoluteFillObject,
  },
  tileFace: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    shadowColor: dashboardTokens.shadow.color,
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  tileImage: {
    width: "100%",
    height: "100%",
    transform: [{ scale: COVER_SCALE }],
  },
  wideTileImage: {
    transform: [{ scaleX: WIDE_COVER_SCALE_X }, { scaleY: COVER_SCALE }],
  },
  fillImage: { width: "100%", height: "100%" },
  mutedButtonArt: { opacity: 0.66 },
  muteOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  muteSlash: {
    height: 5,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#174182",
    transform: [{ rotate: "-45deg" }],
  },
  stateCard: {
    width: "100%",
    minHeight: 104,
    padding: 16,
    borderRadius: dashboardTokens.radius.card,
    backgroundColor: "#F6F1FF",
    borderWidth: 1,
    borderColor: "#E8DCF9",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stateIcon: {
    width: 48,
    height: 48,
    flexShrink: 0,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  stateAction: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.purple,
    alignItems: "center",
    justifyContent: "center",
  },
});
