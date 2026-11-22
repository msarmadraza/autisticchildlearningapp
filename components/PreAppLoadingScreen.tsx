import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { adaptiveLaunchLayout } from "../data/activity-layout";

const LOAD_DURATION = 3000;
const STRIPE_COUNT = 18;

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function Sparkle({
  style,
  size,
}: {
  style: object;
  size: number;
}) {
  return (
    <Text
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.sparkle,
        style,
        {
          fontSize: size,
          lineHeight: size * 1.05,
          textShadowRadius: Math.max(2, size * 0.12),
        },
      ]}
    >
      ★
    </Text>
  );
}

export default function PreAppLoadingScreen({
  onFinish,
  motion = true,
}: {
  onFinish: () => void;
  motion?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const { top, right, bottom, left } = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(motion ? 0.04 : 1)).current;
  const stripeOffset = useRef(new Animated.Value(0)).current;
  const mascotFloat = useRef(new Animated.Value(0)).current;
  const logoFloat = useRef(new Animated.Value(0)).current;
  const finishRef = useRef(onFinish);
  const [percent, setPercent] = useState(motion ? 4 : 100);

  finishRef.current = onFinish;

  const shortSide = Math.min(width, height);

  const metrics = useMemo(() => {
    const safeWidth = Math.max(1, width - left - right);
    const safeHeight = Math.max(1, height - top - bottom);
    if (Platform.OS === "android" && (safeWidth < safeHeight * 1.25 || safeHeight < 300)) {
      const adapted = adaptiveLaunchLayout(safeWidth, safeHeight);
      return {
        ...adapted,
        logoTop: adapted.logoTop + top,
        logoLeft: adapted.logoLeft + left,
        mascotRight: adapted.mascotRight + right,
        mascotBottom: adapted.mascotBottom + bottom,
        loaderTop: adapted.loaderTop + top,
        loaderLeft: adapted.loaderLeft + left,
      };
    }
    const logoWidth = clamp(width * 0.38, 270, 600);
    const logoTop = clamp(height * 0.15, 20, 150);
    const mascotWidth = clamp(
      Math.min(width * 0.36, height * 0.68),
      275,
      570,
    );
    return {
      logoWidth,
      logoTop,
      logoLeft: clamp(width * 0.12, 24, 220),
      mascotWidth,
      mascotRight: clamp(width * 0.09, 18, 155),
      mascotBottom: clamp(height * 0.025, 6, 24),
      loaderWidth: clamp(width * 0.29, 235, 480),
      loaderLeft: clamp(width * 0.175, 38, 290),
      loaderTop:
        logoTop +
        logoWidth * (1086 / 1448) +
        clamp(shortSide * 0.018, 6, 18),
      trackHeight: clamp(shortSide * 0.037, 19, 34),
    };
  }, [height, shortSide, width, top, right, bottom, left]);

  useEffect(() => {
    const listenerId = progress.addListener(({ value }) => {
      setPercent(Math.round(clamp(value, 0, 1) * 100));
    });

    const progressAnimation = Animated.timing(progress, {
      toValue: 1,
      duration: motion ? LOAD_DURATION : 0,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    progressAnimation.start();

    const finishTimer = setTimeout(
      () => finishRef.current(),
      motion ? LOAD_DURATION + 250 : 900,
    );

    return () => {
      clearTimeout(finishTimer);
      progress.stopAnimation();
      progress.removeListener(listenerId);
    };
  }, [motion, progress]);

  useEffect(() => {
    if (!motion) return;

    const stripeAnimation = Animated.loop(
      Animated.timing(stripeOffset, {
        toValue: 1,
        duration: 620,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const mascotAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotFloat, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(mascotFloat, {
          toValue: 0,
          duration: 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const logoAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, {
          toValue: 1,
          duration: 1250,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(logoFloat, {
          toValue: 0,
          duration: 1250,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    stripeAnimation.start();
    mascotAnimation.start();
    logoAnimation.start();
    return () => {
      stripeAnimation.stop();
      mascotAnimation.stop();
      logoAnimation.stop();
    };
  }, [logoFloat, mascotFloat, motion, stripeOffset]);

  return (
    <View style={styles.root} testID="pre-app-loading-screen">
      <Image
        source={require("../assets/loading/cloud-rainbow-background.webp")}
        resizeMode="cover"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.backgroundImage,
          Platform.OS === "web" ? ({ objectFit: "cover" } as never) : undefined,
        ]}
      />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,255,255,0)", "rgba(235,242,255,0.14)"]}
          locations={[0.5, 1]}
          style={StyleSheet.absoluteFill}
        />

        <Sparkle
          size={clamp(shortSide * 0.052, 22, 42)}
          style={{ left: "6%", top: "15%" }}
        />
        <Sparkle
          size={clamp(shortSide * 0.037, 17, 32)}
          style={{ left: "51%", top: "13%" }}
        />
        <Sparkle
          size={clamp(shortSide * 0.032, 15, 28)}
          style={{ right: "7%", top: "48%" }}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.logoWrap,
            {
              width: metrics.logoWidth,
              top: metrics.logoTop,
              left: metrics.logoLeft,
              transform: [
                {
                  translateY: logoFloat.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -5],
                  }),
                },
                {
                  scale: logoFloat.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.012],
                  }),
                },
              ],
            },
          ]}
        >
          <Image
            source={require("../assets/loading/orbly-for-kids-logo.webp")}
            resizeMode="contain"
            accessibilityLabel="Urdu for Kids"
            style={styles.art}
          />
        </Animated.View>

        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`Loading Urdu for Kids, ${percent}% complete`}
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={[
            styles.loader,
            {
              width: metrics.loaderWidth,
              top: metrics.loaderTop,
              left: metrics.loaderLeft,
            },
          ]}
        >
          <View
            style={[
              styles.progressShell,
              {
                height: metrics.trackHeight + 12,
                borderRadius: (metrics.trackHeight + 12) / 2,
              },
            ]}
          >
            <View
              style={[
                styles.progressTrack,
                {
                  height: metrics.trackHeight,
                  borderRadius: metrics.trackHeight / 2,
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    borderRadius: metrics.trackHeight / 2,
                    width: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["4%", "100%"],
                    }),
                  },
                ]}
              >
                <LinearGradient
                  colors={["#FFE330", "#FFAE13", "#FF7A0B"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <Animated.View
                  style={[
                    styles.stripeRail,
                    {
                      height: metrics.trackHeight * 2,
                      transform: [
                        {
                          translateX: stripeOffset.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-30, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  {Array.from({ length: STRIPE_COUNT }).map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.stripe,
                        {
                          height: metrics.trackHeight * 2.1,
                          width: Math.max(9, metrics.trackHeight * 0.52),
                        },
                      ]}
                    />
                  ))}
                </Animated.View>
                <LinearGradient
                  pointerEvents="none"
                  colors={["rgba(255,255,255,0.72)", "rgba(255,255,255,0)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.fillShine}
                />
              </Animated.View>
            </View>
          </View>
          <Text
            style={[
              styles.loadingText,
              { fontSize: clamp(shortSide * 0.055, 25, 46) },
            ]}
          >
            Loading...
          </Text>
        </View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.mascotWrap,
            {
              width: metrics.mascotWidth,
              right: metrics.mascotRight,
              bottom: metrics.mascotBottom,
              transform: [
                {
                  translateY: mascotFloat.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -9],
                  }),
                },
                {
                  rotate: mascotFloat.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0deg", "1.2deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <Image
            source={require("../assets/loading/orbly-mascot.webp")}
            resizeMode="contain"
            accessibilityLabel="A happy bear mascot waving"
            style={styles.art}
          />
        </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: "hidden",
    backgroundColor: "#55C8FA",
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  art: { width: "100%", height: "100%" },
  logoWrap: {
    position: "absolute",
    zIndex: 3,
    aspectRatio: 1448 / 1086,
    ...Platform.select({
      web: { filter: "drop-shadow(0px 7px 6px rgba(61,31,135,0.16))" } as never,
      default: {},
    }),
  },
  mascotWrap: {
    position: "absolute",
    zIndex: 2,
    aspectRatio: 1145 / 1374,
    ...Platform.select({
      web: { filter: "drop-shadow(0px 9px 8px rgba(33,96,155,0.16))" } as never,
      default: {},
    }),
  },
  loader: {
    position: "absolute",
    zIndex: 5,
    alignItems: "center",
  },
  progressShell: {
    width: "100%",
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.98)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.98)",
    shadowColor: "#254D92",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.26,
    shadowRadius: 6,
    elevation: 8,
  },
  progressTrack: {
    width: "100%",
    overflow: "hidden",
    backgroundColor: "#E8E8EA",
    borderWidth: 2,
    borderColor: "#D0D1D6",
  },
  progressFill: {
    height: "100%",
    minWidth: 12,
    overflow: "hidden",
  },
  stripeRail: {
    position: "absolute",
    left: 0,
    top: -8,
    width: "135%",
    flexDirection: "row",
    gap: 12,
  },
  stripe: {
    flexShrink: 0,
    transform: [{ rotate: "28deg" }],
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  fillShine: {
    position: "absolute",
    left: 5,
    right: 5,
    top: 2,
    height: "42%",
    borderRadius: 999,
  },
  loadingText: {
    marginTop: 6,
    color: "#5821C9",
    fontFamily: "Nunito_900Black",
    fontWeight: "900",
    letterSpacing: 0.3,
    textShadowColor: "rgba(255,255,255,0.96)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 4,
  },
  sparkle: {
    position: "absolute",
    zIndex: 1,
    color: "#FFD52E",
    textShadowColor: "rgba(255,255,255,0.98)",
    textShadowOffset: { width: 0, height: 1 },
  },
});
