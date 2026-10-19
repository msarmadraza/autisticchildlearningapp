import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors, dashboardTokens } from "../theme";
import Mascot from "./Mascot";
import Picture from "./Picture";
import { Tap, TextLabel } from "./ui";

const avatarPictures: Record<string, string> = {
  bird: "🐦",
  flower: "🌻",
  star: "⭐",
};

export function LevelAvatar({
  avatar,
  progress,
  level,
  size = 52,
  accessible = true,
}: {
  avatar: string;
  progress: number;
  level?: number;
  size?: number;
  accessible?: boolean;
}) {
  const stroke = Math.max(4, Math.round(size * 0.045));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeProgress = Math.max(0, Math.min(1, progress));
  const innerSize = size - stroke * 2 - 4;
  return (
    <View
      accessible={accessible}
      accessibilityRole={accessible ? "progressbar" : undefined}
      accessibilityLabel={
        accessible ? `Level ${level ?? 1} progress` : undefined
      }
      accessibilityValue={
        accessible
          ? { min: 0, max: 100, now: Math.round(safeProgress * 100) }
          : undefined
      }
      style={{ width: size, height: size }}
    >
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={StyleSheet.absoluteFill}
        accessible={false}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dashboardTokens.level.track}
          strokeWidth={stroke}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dashboardTokens.level.fill}
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - safeProgress)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[
          styles.avatarInner,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            left: (size - innerSize) / 2,
            top: (size - innerSize) / 2,
          },
        ]}
      >
        {avatar === "bear" ? (
          <Mascot
            mood="happy"
            size={innerSize * 1.05}
            animated={false}
            accessible={false}
            style={{ marginBottom: -innerSize * 0.1 }}
          />
        ) : (
          <Picture value={avatarPictures[avatar] || "🧸"} size={innerSize * 0.72} />
        )}
      </View>
    </View>
  );
}

export function LevelProfileButton({
  avatar,
  progress,
  level,
  onPress,
  showLabelBeside = false,
}: {
  avatar: string;
  progress: number;
  level: number;
  onPress: () => void;
  showLabelBeside?: boolean;
}) {
  const percent = Math.round(progress * 100);
  return (
    <Tap
      testID="topbar-profile"
      label={`Open profile. Level ${level}. ${percent} percent progress`}
      onPress={onPress}
      style={[styles.profileButton, showLabelBeside && styles.profileButtonWide]}
    >
      <LevelAvatar
        avatar={avatar}
        progress={progress}
        level={level}
        size={dashboardTokens.size.profileAvatar}
        accessible={false}
      />
      <TextLabel
        size={showLabelBeside ? 12 : 9}
        color={colors.purple}
        weight="extra"
        style={showLabelBeside ? undefined : styles.levelBelow}
      >
        {showLabelBeside ? `Level ${level}` : `LEVEL ${level}`}
      </TextLabel>
    </Tap>
  );
}

const styles = StyleSheet.create({
  avatarInner: {
    position: "absolute",
    backgroundColor: "#FFF3D7",
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  profileButton: {
    minWidth: 54,
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
  },
  profileButtonWide: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 5,
  },
  levelBelow: {
    letterSpacing: 0.55,
    lineHeight: 11,
    marginTop: 1,
  },
});
