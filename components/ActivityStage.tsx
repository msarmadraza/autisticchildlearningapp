import React, { createContext, useContext, useState } from "react";
import { Image, Platform, StyleSheet, useWindowDimensions, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ResponsivePresentationContext,
  ResponsiveViewportContext,
} from "../theme/useResponsive";
import { useApp } from "../context/AppContext";
import { Icon, Tap, TextLabel } from "./ui";
import { controlSound } from "../audio/app-audio";
import CalmLearningBackground, {
  FullBleedLearningBackgroundContext,
  LearningBackgroundTone,
} from "./CalmLearningBackground";

const learningThemes = new Set([
  "alphabets",
  "numbers",
  "words",
  "colors",
  "animals",
  "body",
  "days",
  "months",
]);
const activityBackgrounds: Record<string, number> = {
  trace: require("../assets/tracing/trace-garden-background.webp"),
  "balloon-pop": require("../assets/balloon-pop/sky-playground-background.webp"),
  "jor-tor": require("../assets/jor-tor/meadow-background.webp"),
  "letter-match": require("../assets/letter-match/quiet-hills-background.webp"),
};

const StageSize = createContext({ width: 844, height: 390 });
export const useActivitySize = () => useContext(StageSize);
const FullBleedActivityBackground = createContext(false);
export const useFullBleedActivityBackground = () =>
  useContext(FullBleedActivityBackground);

export function ActivityButton({
  icon,
  label,
  onPress,
  disabled,
  selected,
  color = "#276E69",
  testID,
}: {
  icon: React.ComponentProps<typeof Icon>["name"];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  color?: string;
  testID?: string;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <View
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Tap
        label={label}
        testID={testID}
        sound={controlSound(icon)}
        onPress={onPress}
        disabled={disabled}
        style={[
          styles.button,
          selected && { backgroundColor: "#D8F3E5", borderColor: color },
        ]}
      >
        <Icon name={icon} size={25} color={color} />
      </Tap>
      {Platform.OS === "web" && hovered && (
        <View pointerEvents="none" style={styles.tooltip}>
          <TextLabel size={11} color="#fff" style={{ textAlign: "center" }}>
            {label}
          </TextLabel>
        </View>
      )}
    </View>
  );
}

export default function ActivityStage({
  theme,
  children,
}: {
  theme: string;
  children: React.ReactNode;
}) {
  const { back } = useApp();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [size, setSize] = useState(() => ({
    width: Math.max(1, window.width - insets.left - insets.right),
    height: Math.max(1, window.height - insets.top - insets.bottom),
  }));
  const [portrait, setPortrait] = useState(false);
  const [responsivePresentation, setResponsivePresentation] = useState(false);
  const isLearningTheme = learningThemes.has(theme);
  // Android activities can run in portrait on tablets, foldables or split
  // windows, where rotating the device may not change the app window's shape.
  // Keep the existing preview prompt on platforms that still use it.
  const requiresRotation =
    Platform.OS !== "android" &&
    portrait && !isLearningTheme && !responsivePresentation;
  return (
    <View
      testID="activity-stage"
      style={[
        styles.stage,
        { backgroundColor: theme === "trace" ? "#F4F8F7" : "#FFFFFF" },
      ]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setPortrait(height > width);
      }}
    >
      {isLearningTheme ? (
        <CalmLearningBackground
          tone={theme as LearningBackgroundTone}
          fullBleed
        />
      ) : activityBackgrounds[theme] ? (
        <Image
          testID={`activity-background-${theme}`}
          source={activityBackgrounds[theme]}
          resizeMode={theme === "trace" ? "stretch" : "cover"}
          blurRadius={theme === "jor-tor" ? 5 : 0}
          accessible={false}
          style={styles.background}
        />
      ) : null}
      <View
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        <View
          style={{ flex: 1 }}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            if (width > 0 && height > 0) {
              setSize((previous) =>
                previous.width === width && previous.height === height
                  ? previous
                  : { width, height },
              );
            }
          }}
        >
          <StageSize.Provider value={size}>
            <ResponsivePresentationContext.Provider
              value={setResponsivePresentation}
            >
              <ResponsiveViewportContext.Provider
                value={{ ...size, safeAreaApplied: true }}
              >
                <FullBleedLearningBackgroundContext.Provider
                  value={isLearningTheme}
                >
                  <FullBleedActivityBackground.Provider
                    value={isLearningTheme || !!activityBackgrounds[theme]}
                  >
                    <View
                      style={[
                        styles.stage,
                        // A fixed web lesson must not scroll its clipped content when
                        // the browser keeps a menu button focused during rotation.
                        (theme === "animals" ||
                          theme === "colors" ||
                          theme === "body" ||
                          theme === "days" ||
                          theme === "months") &&
                          Platform.OS === "web" &&
                          ({ overflow: "clip" } as unknown as ViewStyle),
                        requiresRotation && { display: "none" },
                      ]}
                      pointerEvents={requiresRotation ? "none" : "auto"}
                      accessibilityElementsHidden={requiresRotation}
                      importantForAccessibility={
                        requiresRotation ? "no-hide-descendants" : "auto"
                      }
                    >
                      {children}
                    </View>
                  </FullBleedActivityBackground.Provider>
                </FullBleedLearningBackgroundContext.Provider>
              </ResponsiveViewportContext.Provider>
            </ResponsivePresentationContext.Provider>
          </StageSize.Provider>
        </View>
      </View>
      {requiresRotation && (
        <View testID="rotate-prompt" style={styles.rotate}>
          <Icon name="phone-landscape-outline" size={84} color="#276E69" />
          <TextLabel size={22} color="#276E69">
            Turn your phone
          </TextLabel>
          <View style={{ marginTop: 24 }}>
            <ActivityButton icon="arrow-back" label="Go back" onPress={back} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
    // Override the bundled image's intrinsic native dimensions.
    width: "100%",
    height: "100%",
  },
  stage: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#E1E8E6",
    backgroundColor: "#F8FAF9",
    alignItems: "center",
    justifyContent: "center",
  },
  tooltip: {
    position: "absolute",
    zIndex: 50,
    top: 52,
    width: 104,
    left: -28,
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#244D49",
  },
  rotate: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    backgroundColor: "#EFFAF3EE",
  },
});
