import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { colors, fonts, Mood } from "../theme";
import { useApp } from "../context/AppContext";
import Mascot from "./Mascot";
import { appAudio } from "../audio/app-audio";
import type { SoundEffectId } from "../data/sound-effect-sources";
export { Mascot };
export function Icon({
  name,
  size = 24,
  color = colors.ink,
}: {
  name: React.ComponentProps<typeof Ionicons>["name"];
  size?: number;
  color?: string;
}) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={color}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden={true}
    />
  );
}
export function TextLabel({
  children,
  size = 16,
  color = colors.ink,
  weight = "bold",
  style,
  urdu = false,
  accessibilityRole,
  accessibilityLabel,
  accessibilityLanguage,
  maxFontSizeMultiplier,
  numberOfLines,
  adjustsFontSizeToFit,
}: {
  children?: React.ReactNode;
  size?: number;
  color?: string;
  weight?: keyof Omit<typeof fonts, "urdu">;
  style?: StyleProp<TextStyle>;
  urdu?: boolean;
  accessibilityRole?: React.ComponentProps<typeof Text>["accessibilityRole"];
  accessibilityLabel?: string;
  accessibilityLanguage?: string;
  maxFontSizeMultiplier?: number;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
}) {
  return (
    <Text
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityLanguage={accessibilityLanguage}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={adjustsFontSizeToFit}
      style={[
        {
          fontFamily: urdu ? fonts.urdu : fonts[weight],
          fontSize: size,
          color,
          lineHeight: size * (urdu ? 1.7 : 1.4),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Tap({
  children,
  onPress,
  style,
  label,
  disabled,
  selected,
  accessibilityHint,
  testID,
  sound = "button-tap",
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  label?: string;
  disabled?: boolean;
  selected?: boolean;
  accessibilityHint?: string;
  testID?: string;
  sound?: SoundEffectId | null;
}) {
  const { progress } = useApp();
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) => {
    if (progress.motion)
      Animated.spring(scale, {
        toValue,
        speed: 35,
        bounciness: 9,
        useNativeDriver: true,
      }).start();
  };
  const inside: any = { ...StyleSheet.flatten(style) };
  const outside: any = {};
  [
    "flex",
    "flexGrow",
    "flexShrink",
    "flexBasis",
    "width",
    "minWidth",
    "maxWidth",
    "alignSelf",
    "margin",
    "marginTop",
    "marginBottom",
    "marginLeft",
    "marginRight",
    "marginHorizontal",
    "marginVertical",
    "position",
    "top",
    "right",
    "bottom",
    "left",
    "zIndex",
  ].forEach((key) => {
    if (inside[key] !== undefined) {
      outside[key] = inside[key];
      delete inside[key];
    }
  });
  return (
    <Animated.View style={[outside, { transform: [{ scale }] }]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !!disabled, selected }}
        disabled={disabled}
        onPressIn={() => spring(0.96)}
        onPressOut={() => spring(1)}
        onPress={() => {
          appAudio.unlock();
          if (sound) appAudio.play(sound);
          if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
          onPress();
        }}
        style={({ hovered, pressed }: any) => [
          inside,
          // Unbounded scroll content must size from the button's own content.
          // Growing every Pressable made dashboard/game cards fill the viewport
          // on Android, covering their siblings with a blank color panel.
          { flexGrow: outside.flex !== undefined ? 1 : 0 },
          disabled && { opacity: 0.45 },
          hovered && { opacity: 0.91 },
          pressed && { opacity: 0.88 },
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
export function Button({
  title,
  onPress,
  icon = "arrow-forward",
  color = colors.purple,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  color?: string;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Tap
      onPress={onPress}
      label={title}
      disabled={disabled}
      style={{
        minHeight: 58,
        borderRadius: 21,
        backgroundColor: secondary ? "#FFFFFF" : color,
        borderWidth: secondary ? 1.5 : 0,
        borderColor: colors.line,
        paddingHorizontal: 22,
        paddingVertical: 14,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
        boxShadow: secondary
          ? "0 3px 0 #E8E2F4"
          : `0 5px 0 ${color === colors.purple ? "#4E1CB4" : "#00000019"}`,
      }}
    >
      <TextLabel
        size={17}
        weight="extra"
        color={secondary ? colors.ink : "#fff"}
      >
        {title}
      </TextLabel>
      <Icon name={icon} color={secondary ? colors.purple : "#fff"} size={23} />
    </Tap>
  );
}
export function Screen({
  children,
  background = colors.cream,
  scroll = true,
  scrollEnabled = true,
  scrollRef,
  contentStyle,
}: {
  children: React.ReactNode;
  background?: string;
  scroll?: boolean;
  scrollEnabled?: boolean;
  scrollRef?: React.Ref<ScrollView>;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { width } = useWindowDimensions();
  const content = (
    <View
      style={[
        {
          width: "100%",
          maxWidth: 1160,
          alignSelf: "center",
          paddingHorizontal: width < 500 ? 20 : 32,
          paddingTop: 24,
          paddingBottom: 32,
          gap: 24,
        },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );
  return scroll ? (
    <ScrollView
      ref={scrollRef}
      scrollEnabled={scrollEnabled}
      style={{ flex: 1, backgroundColor: background }}
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      {content}
    </ScrollView>
  ) : (
    <View style={{ flex: 1, backgroundColor: background }}>{content}</View>
  );
}
export function ScreenHeader({
  title,
  subtitle,
  back = true,
  right,
  titleColor = colors.ink,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
  titleColor?: string;
}) {
  const app = useApp();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
      {back && (
        <Tap onPress={app.back} label="Go back" style={ui.iconButton}>
          <Icon name="arrow-back" />
        </Tap>
      )}
      <View style={{ flex: 1 }}>
        <TextLabel size={27} weight="black" color={titleColor}>
          {title}
        </TextLabel>
        {subtitle && (
          <TextLabel size={13} weight="semibold" color={colors.muted}>
            {subtitle}
          </TextLabel>
        )}
      </View>
      {right}
    </View>
  );
}
export function SpeechBubble({
  text,
  urdu,
  mood = "happy",
  compact = false,
}: {
  text: string;
  urdu?: string;
  mood?: Mood;
  compact?: boolean;
}) {
  const { progress } = useApp();
  const [count, setCount] = useState(text.length);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    if (!progress.motion) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const interval = setInterval(
      () =>
        setCount((c) => {
          if (c >= text.length) clearInterval(interval);
          return Math.min(text.length, c + 2);
        }),
      24,
    );
    return () => clearInterval(interval);
  }, [text, replay, progress.motion]);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: compact ? 4 : 10,
      }}
    >
      <Mascot mood={mood} size={compact ? 65 : 86} />
      <View style={{ flex: 1 }}>
        <Tap
          label="Replay Bhalu's caption"
          onPress={() => setReplay((n) => n + 1)}
          style={{
            backgroundColor: "#fff",
            borderRadius: 22,
            borderBottomLeftRadius: 6,
            borderWidth: 1,
            borderColor: colors.line,
            paddingHorizontal: 17,
            paddingVertical: 12,
            minHeight: 58,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <TextLabel size={compact ? 14 : 16} style={{ flex: 1 }}>
              {text.slice(0, count)}
              {count < text.length ? " ·" : ""}
            </TextLabel>
            <Icon
              name="chatbubble-ellipses-outline"
              size={17}
              color={colors.teal}
            />
          </View>
          {urdu && (
            <TextLabel
              urdu
              size={20}
              color={colors.teal}
              style={{ textAlign: "right" }}
            >
              {urdu}
            </TextLabel>
          )}
        </Tap>
      </View>
    </View>
  );
}
export function ProgressBar({
  value,
  color = colors.teal,
}: {
  value: number;
  color?: string;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(Math.max(0, Math.min(1, value)) * 100),
      }}
      style={{
        height: 9,
        backgroundColor: "#E9EDE7",
        borderRadius: 9,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: "100%",
          width: `${Math.max(0, Math.min(1, value)) * 100}%`,
          backgroundColor: color,
          borderRadius: 9,
        }}
      />
    </View>
  );
}
export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View>
      <TextLabel size={22} weight="extra">
        {title}
      </TextLabel>
      {subtitle && (
        <TextLabel size={14} weight="semibold" color={colors.muted}>
          {subtitle}
        </TextLabel>
      )}
    </View>
  );
}
export const ui = StyleSheet.create({
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 27,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
});
