import React, { useEffect, useRef } from "react";
import { Animated } from "react-native";

export default function RouteTransition({
  children,
  motion,
}: {
  children: React.ReactNode;
  motion: boolean;
}) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!motion) {
      opacity.setValue(1);
      return;
    }
    // Start only once the destination view exists, after media preloading.
    // A native animation on a detached shell view can leave the game hidden.
    opacity.setValue(0);
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [motion, opacity]);
  return <Animated.View style={{ flex: 1, opacity }}>{children}</Animated.View>;
}
