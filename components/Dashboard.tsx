import React, { useState } from "react";
import {
  Image,
  ImageBackground,
  ImageSourcePropType,
  StyleSheet,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, dashboardTokens } from "../theme";
import { Icon, Mascot, Tap, TextLabel } from "./ui";

export type LearningPath = {
  title: string;
  subtitle: string;
  shortSubtitle?: string;
  tint: string;
  ink: string;
  image: ImageSourcePropType;
  icon: ImageSourcePropType;
};

export function AdventureHero({
  celebrating,
  onPress,
  dense = false,
}: {
  celebrating: boolean;
  onPress: () => void;
  dense?: boolean;
}) {
  const [width, setWidth] = useState(360);
  const narrow = width < dashboardTokens.breakpoint.narrow;
  const phone = width < 500;
  const tablet = width >= dashboardTokens.breakpoint.tablet;
  const minHeight = dense ? 186 : tablet
    ? dashboardTokens.size.heroTablet
    : narrow
      ? dashboardTokens.size.heroNarrow
      : dashboardTokens.size.heroPhone;
  const mascotSize = Math.min(
    tablet ? 214 : 166,
    Math.max(dense ? 90 : narrow ? 118 : 138, width * (phone ? 0.4 : 0.43)),
  );
  return (
    <ImageBackground
      testID="dashboard-hero"
      source={require("../assets/dashboard/adventure-garden-background.jpg")}
      resizeMode="cover"
      imageStyle={styles.heroImage}
      style={[styles.hero, { height: minHeight }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <LinearGradient
        colors={["#FFFFFFF5", "#FFFFFFD9", "#FFFFFF20", "#FFFFFF00"]}
        locations={[0, 0.43, 0.66, 0.82]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.heroInner, { height: minHeight }]}>
        <View
          testID="dashboard-hero-copy"
          style={[styles.heroCopy, dense && styles.heroCopyDense, { flex: phone ? 0.62 : 0.58 }]}
        >
          <View style={styles.heroBadge}>
            <Icon name="sparkles" size={13} color="#B68100" />
            <TextLabel
              size={dense ? 8 : narrow ? 9 : 10}
              color={colors.navy}
              weight="extra"
              style={{ flexShrink: 1 }}
            >
              TODAY&apos;S ADVENTURE
            </TextLabel>
          </View>
          <TextLabel
            size={dense ? 18 : tablet ? 34 : narrow ? 23 : 26}
            color={colors.navy}
            weight="black"
            style={{ lineHeight: dense ? 21 : tablet ? 38 : narrow ? 27 : 30 }}
          >
            Let&apos;s learn Urdu
          </TextLabel>
          <TextLabel
            size={dense ? 10 : narrow ? 11 : 12}
            color={colors.navy}
            weight="semibold"
            style={{ flexShrink: 1 }}
          >
            One tiny step, one big smile.
          </TextLabel>
          <Tap
            label="Start today's lesson"
            sound="card-select"
      onPress={onPress}
            style={[styles.heroButton, dense && styles.heroButtonDense]}
          >
            <TextLabel size={dense ? 10 : narrow ? 12 : 13} color="#fff" weight="extra">
              Start learning
            </TextLabel>
            <Icon name="arrow-forward" size={dense ? 13 : 17} color="#fff" />
          </Tap>
        </View>
        <View
          testID="dashboard-hero-art"
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={[styles.heroArt, { flex: phone ? 0.38 : 0.42 }]}
        >
          <Mascot
            mood={celebrating ? "celebrating" : "happy"}
            size={mascotSize}
            style={styles.heroMascot}
          />
        </View>
      </View>
    </ImageBackground>
  );
}

export function LearningPathCard({
  item,
  onPress,
  testID,
  compact = false,
  dense = false,
  minimumHeight = 118,
  onCopyHeight,
}: {
  item: LearningPath;
  onPress: () => void;
  testID: string;
  compact?: boolean;
  dense?: boolean;
  minimumHeight?: number;
  onCopyHeight?: (height: number) => void;
}) {
  const [width, setWidth] = useState(360);
  const showMascot = width >= 280;
  const tinyMascot = width < 320;
  const compactMascot = width < 340;
  const roomy = width >= 390;
  const narrow = width < 250;
  return (
    <Tap
      testID={testID}
      label={`${item.title}. ${item.subtitle.replace(/\n/g, " ")}`}
      sound="card-select"
      onPress={onPress}
      style={[styles.pathCard, { minHeight: minimumHeight }, compact && styles.pathCardCompact, dense && styles.pathCardDense, { backgroundColor: item.tint }]}
    >
      <View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={[styles.pathInner, compact && styles.pathInnerCompact, dense && styles.pathInnerDense]}
      >
        {dense ? (
          <>
            <Image source={item.icon} style={styles.denseIcon} resizeMode="contain" />
            <TextLabel size={13} color={item.ink} weight="black" style={{ flex: 1 }}>
              {item.title}
            </TextLabel>
          </>
        ) : compact ? (
          <>
            <View style={styles.compactArtRow}>
              <Image source={item.icon} style={styles.compactIcon} resizeMode="contain" />
              <Image source={item.image} style={styles.compactMascot} resizeMode="contain" />
            </View>
            <View testID={`${testID}-copy`} style={styles.compactCopy}>
              <TextLabel size={14} color={item.ink} weight="black">
                {item.title}
              </TextLabel>
              <TextLabel size={10} color={colors.navy} weight="semibold">
                {item.shortSubtitle || item.subtitle}
              </TextLabel>
            </View>
          </>
        ) : (
          <>
        {!narrow && (
          <View style={styles.pathIcon}>
            <Image source={item.icon} style={styles.pathIconImage} resizeMode="contain" />
          </View>
        )}
        <View testID={`${testID}-copy`} style={styles.pathCopy} onLayout={(event) => onCopyHeight?.(event.nativeEvent.layout.height)}>
          <TextLabel
            size={width < 340 ? 17 : 19}
            color={item.ink}
            weight="black"
            style={{ flexShrink: 1 }}
          >
            {item.title}
          </TextLabel>
          <TextLabel
            size={width < 340 ? 11 : 12}
            color={colors.navy}
            weight="semibold"
            style={{ flexShrink: 1 }}
          >
            {item.subtitle}
          </TextLabel>
        </View>
        {showMascot && (
          <View
            testID={`${testID}-art`}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            style={[
              styles.pathMascotFrame,
              {
                width: roomy ? 96 : tinyMascot ? 64 : compactMascot ? 72 : 86,
                minHeight: roomy ? 104 : tinyMascot ? 86 : compactMascot ? 90 : 96,
              },
            ]}
          >
            <Image
              source={item.image}
              style={[
                styles.pathMascot,
                {
                  width: roomy ? 118 : tinyMascot ? 86 : compactMascot ? 94 : 106,
                  height: roomy ? 118 : tinyMascot ? 86 : compactMascot ? 94 : 106,
                },
              ]}
              resizeMode="contain"
            />
          </View>
        )}
        <View testID={`${testID}-arrow`} style={styles.pathArrow}>
          <Icon name="arrow-forward" size={20} color="#fff" />
        </View>
          </>
        )}
      </View>
    </Tap>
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
  hero: {
    width: "100%",
    borderRadius: dashboardTokens.radius.hero,
    overflow: "hidden",
    shadowColor: dashboardTokens.shadow.color,
    shadowOpacity: dashboardTokens.shadow.opacity,
    shadowRadius: dashboardTokens.shadow.radius,
    elevation: 3,
  },
  heroImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: dashboardTokens.radius.hero,
  },
  heroInner: { flexDirection: "row", width: "100%" },
  heroCopy: {
    minWidth: 0,
    paddingLeft: 17,
    paddingTop: 16,
    paddingBottom: 16,
    paddingRight: 4,
    alignItems: "flex-start",
  },
  heroCopyDense: { paddingLeft: 10, paddingTop: 8, paddingBottom: 8 },
  heroArt: {
    minWidth: 0,
    alignSelf: "stretch",
    overflow: "hidden",
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  heroBadge: {
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "#FFFFFFE8",
    marginBottom: 7,
  },
  heroButton: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: colors.purple,
    marginTop: 13,
    shadowColor: "#4E1CB4",
    shadowOpacity: 0.28,
    shadowRadius: 5,
    elevation: 3,
  },
  heroButtonDense: { minHeight: 38, paddingHorizontal: 8, paddingVertical: 6, marginTop: 5 },
  heroMascot: { marginRight: 4, marginBottom: -2 },
  pathCard: {
    width: "100%",
    minHeight: 118,
    borderRadius: dashboardTokens.radius.card,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: dashboardTokens.shadow.color,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    overflow: "hidden",
  },
  pathCardCompact: { minHeight: 130, height: 130, paddingHorizontal: 10, paddingVertical: 7 },
  pathCardDense: { minHeight: 76, height: 76, paddingHorizontal: 9, paddingVertical: 6 },
  pathInner: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  pathInnerCompact: { flexDirection: "column", alignItems: "stretch", gap: 2 },
  pathInnerDense: { flexDirection: "row", alignItems: "center", gap: 8 },
  denseIcon: { width: 35, height: 35, flexShrink: 0 },
  compactArtRow: {
    height: 57,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  compactIcon: { width: 39, height: 39 },
  compactMascot: { width: 66, height: 62 },
  compactCopy: { flex: 1, minWidth: 0, justifyContent: "center" },
  pathIcon: {
    width: 54,
    height: 54,
    flexShrink: 0,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFFC7",
  },
  pathIconImage: { width: 48, height: 48 },
  pathCopy: { flex: 1, minWidth: 0, justifyContent: "center" },
  pathMascotFrame: {
    flexShrink: 0,
    alignSelf: "stretch",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  pathMascot: { marginBottom: -7 },
  pathArrow: {
    width: 44,
    height: 44,
    flexShrink: 0,
    borderRadius: 22,
    backgroundColor: colors.navy,
    justifyContent: "center",
    alignItems: "center",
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
