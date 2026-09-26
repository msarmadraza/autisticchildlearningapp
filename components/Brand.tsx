import React from "react";
import { Image, View } from "react-native";
import { TextLabel } from "./ui";
export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View
      accessibilityLabel="Urdu learning for kids"
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <Image
        source={require("../assets/review-v2/graphics/urdu-wordmark.png")}
        resizeMode="contain"
        style={{ width: compact ? 94 : 130, height: compact ? 38 : 53 }}
      />
      {!compact && (
        <TextLabel size={11} weight="black" color="#7026E9" style={{ letterSpacing: 1.4 }}>
          FOR KIDS
        </TextLabel>
      )}
    </View>
  );
}
