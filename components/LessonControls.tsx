import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "../context/AppContext";
import { Icon, TextLabel } from "./ui";

export function ToyButton({
  icon,
  label,
  onPress,
  color = "blue",
  width,
  height,
  disabled = false,
  testID,
  caption,
  captionUrdu = false,
  iconSize,
  captionSize,
}: {
  icon: React.ComponentProps<typeof Icon>["name"];
  label: string;
  onPress: () => void;
  color?: "blue" | "green" | "white";
  width: number;
  height: number;
  disabled?: boolean;
  testID?: string;
  caption?: string;
  captionUrdu?: boolean;
  iconSize?: number;
  captionSize?: number;
}) {
  const [hovered, setHovered] = useState(false);
  const palette =
    color === "green"
      ? (["#73D65F", "#58C650"] as const)
      : color === "white"
        ? (["#FFFEFB", "#FFF9EF"] as const)
        : (["#56B4F5", "#399CEB"] as const);
  return (
    <View style={{ width, height, zIndex: hovered ? 50 : 1 }}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={({ pressed }) => [
          s.toyButton,
          {
            width,
            height,
            borderRadius: caption ? Math.min(32, height / 2) : height / 2,
            opacity: disabled ? 0.42 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}
      >
        <LinearGradient colors={palette} style={s.buttonFace}>
          <Icon
            name={icon}
            size={
              iconSize ??
              (caption
                ? height < 70
                  ? 25
                  : Math.min(42, height * 0.4)
                : height < 60
                  ? 26
                  : 34)
            }
            color={color === "white" ? "#548BB1" : "#FFFFFF"}
          />
          {caption && (
            <TextLabel
              urdu={captionUrdu}
              size={
                captionSize ?? (height < 70 ? 13 : Math.min(28, height * 0.28))
              }
              weight="extra"
              color={color === "white" ? "#548BB1" : "#FFFFFF"}
              style={
                captionUrdu ? { lineHeight: height < 70 ? 22 : 30 } : undefined
              }
            >
              {caption}
            </TextLabel>
          )}
        </LinearGradient>
      </Pressable>
      {Platform.OS === "web" && hovered && !caption && (
        <View pointerEvents="none" style={s.tooltip}>
          <TextLabel size={11} color="#FFFFFF" style={{ textAlign: "center" }}>
            {label}
          </TextLabel>
        </View>
      )}
    </View>
  );
}

export function LessonExitButton({
  size = 52,
  inset = 12,
  onBeforeExit,
  testID = "lesson-exit",
}: {
  size?: number;
  inset?: number;
  onBeforeExit?: () => void;
  testID?: string;
}) {
  const { back } = useApp();
  return (
    <View style={[s.exit, { top: inset, left: inset }]}>
      <ToyButton
        icon="arrow-back"
        label="Back to lessons"
        color="white"
        width={size}
        height={size}
        testID={testID}
        onPress={() => {
          onBeforeExit?.();
          back();
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  exit: { position: "absolute", zIndex: 30 },
  toyButton: {
    borderWidth: 1.5,
    borderColor: "#FFFFFFBA",
    overflow: "hidden",
    shadowColor: "#234F66",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 7,
    elevation: 3,
  },
  buttonFace: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    overflow: "hidden",
  },
  tooltip: {
    position: "absolute",
    top: "100%",
    marginTop: 3,
    width: 126,
    left: "50%",
    marginLeft: -63,
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#355A6D",
    zIndex: 100,
  },
});
