import React from "react";
import { Image, View } from "react-native";
import {
  letterArtBounds,
  letterArtOverrides,
  letterArtSheets,
} from "../data/little-letter-art";

export default function LittleLetterPicture({
  index,
  size,
  label,
}: {
  index: number;
  size: number;
  label: string;
}) {
  const override = letterArtOverrides[index];
  if (override) {
    return (
      <View
        testID="letter-object"
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        style={{
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={override}
          accessible={false}
          resizeMode="contain"
          style={{ width: size, height: size }}
        />
      </View>
    );
  }
  const box = letterArtBounds[index];
  const sheet = letterArtSheets[box.sheet];
  const scale = (size * 0.96) / Math.max(box.width, box.height);
  return (
    <View
      testID="letter-object"
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: box.width * scale,
          height: box.height * scale,
          overflow: "hidden",
        }}
      >
        <Image
          source={sheet.source}
          accessible={false}
          resizeMode="stretch"
          style={{
            position: "absolute",
            width: sheet.width * scale,
            height: sheet.height * scale,
            left: -box.x * scale,
            top: -box.y * scale,
          }}
        />
      </View>
    </View>
  );
}
