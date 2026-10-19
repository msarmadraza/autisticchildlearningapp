import React, { createContext, useContext } from "react";
import { Image, StyleSheet, View } from "react-native";

const backgrounds = {
  alphabets: require("../assets/little-letters/lesson-background-v3.webp"),
  numbers: require("../assets/little-numbers/count-me-in-background.webp"),
  words: require("../assets/little-words/lesson-background-v4.webp"),
  colors: require("../assets/little-colors/lesson-background-v5.webp"),
  animals: require("../assets/little-animals/lesson-background-v5.webp"),
  body: require("../assets/little-body/lesson-background-v3.webp"),
  days: require("../assets/little-days/happy-days-room.webp"),
  months: require("../assets/little-months/lesson-background-v3.webp"),
};

export type LearningBackgroundTone = keyof typeof backgrounds;
export const FullBleedLearningBackgroundContext = createContext(false);

/** Quiet edge decoration with an open center so the lesson stays in focus. */
export default function CalmLearningBackground({
  tone,
  fullBleed = false,
}: {
  tone: LearningBackgroundTone;
  fullBleed?: boolean;
}) {
  const providedByStage = useContext(FullBleedLearningBackgroundContext);
  if (providedByStage && !fullBleed) return null;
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
