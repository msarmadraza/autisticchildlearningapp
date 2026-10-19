import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleProp, View, ViewStyle } from "react-native";
import { Mood } from "../theme";
import { useApp } from "../context/AppContext";

const mascotSources: Record<Mood, number> = {
  happy: require("../assets/review-v2/mascots/hello-backpack.webp"),
  gentle: require("../assets/review-v2/mascots/hello-backpack.webp"),
  curious: require("../assets/review-v2/mascots/curious-pointing.webp"),
  sleepy: require("../assets/review-v2/mascots/sleepy-pillow.webp"),
  celebrating: require("../assets/review-v2/mascots/celebrate-star.webp"),
  thinking: require("../assets/review-v2/mascots/thinking.webp"),
};
export default function Mascot({
  mood = "happy",
  size = 120,
  style,
  animated = true,
  accessible = true,
}: {
  mood?: Mood;
  size?: number;
  style?: StyleProp<ViewStyle>;
  animated?: boolean;
  accessible?: boolean;
}) {
  const { progress } = useApp();
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    bob.setValue(0);
    if (!animated || !progress.motion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: mood === "celebrating" ? 420 : 1800,
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: mood === "celebrating" ? 420 : 1800,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [mood, animated, progress.motion]);
  const source = mascotSources[mood];
  return (
    <Animated.View
      accessible={accessible}
      accessibilityLabel={accessible ? `Bhalu is ${mood}` : undefined}
      style={[
        {
          width: size,
          height: size,
          transform: [
            {
              translateY: bob.interpolate({
                inputRange: [0, 1],
                outputRange: [0, mood === "celebrating" ? -12 : -5],
              }),
            },
          ],
        },
        style,
      ]}
    >
      <Image source={source} style={{ width: size, height: size }} resizeMode="contain" />
    </Animated.View>
  );
}
