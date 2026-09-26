import React from "react";
import { Image, StyleSheet, View } from "react-native";

const backgrounds = {
  alphabets: require("../assets/little-letters/lesson-background-v3.png"),
  numbers: require("../assets/little-numbers/count-me-in-background.png"),
  words: require("../assets/little-words/lesson-background-v4.png"),
  colors: require("../assets/little-colors/lesson-background-v5.png"),
  animals: require("../assets/little-animals/lesson-background-v5.png"),
  body: require("../assets/little-body/lesson-background-v3.png"),
  days: require("../assets/little-days/happy-days-room.png"),
  months: require("../assets/little-months/lesson-background-v3.png"),
};

export type LearningBackgroundTone = keyof typeof backgrounds;

/** Quiet edge decoration with an open center so the lesson stays in focus. */
export default function CalmLearningBackground({
  tone,
}: {
  tone: LearningBackgroundTone;
}) {
  return (
    <View
      testID={`calm-background-${tone}`}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFillObject}
    >
      <Image
        source={backgrounds[tone]}
        resizeMode="cover"
        fadeDuration={0}
        style={s.image}
      />
      {tone !== "colors" && tone !== "numbers" && <View style={s.wash} />}
    </View>
  );
}

const s = StyleSheet.create({
  image: { width: "100%", height: "100%" },
  wash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFFFFF0D",
  },
});
