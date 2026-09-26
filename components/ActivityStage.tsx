import React, { createContext, useContext, useState } from "react";
import { Platform, StyleSheet, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../context/AppContext";
import { Icon, Tap, TextLabel } from "./ui";

const StageSize = createContext({ width: 844, height: 390 });
export const useActivitySize = () => useContext(StageSize);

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
  const [size, setSize] = useState({ width: 844, height: 390 });
  const [portrait, setPortrait] = useState(false);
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
            if (width > 0 && height > 0) setSize({ width, height });
          }}
        >
          <StageSize.Provider value={size}>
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
                portrait && { display: "none" },
              ]}
              pointerEvents={portrait ? "none" : "auto"}
              accessibilityElementsHidden={portrait}
              importantForAccessibility={
                portrait ? "no-hide-descendants" : "auto"
              }
            >
              {children}
            </View>
          </StageSize.Provider>
        </View>
      </View>
      {portrait && (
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
