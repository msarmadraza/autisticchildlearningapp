import { appAudio } from "../audio/app-audio";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { GestureResponderEvent } from "react-native";
import {
  calculateBalloonAccuracy,
  clampUrduBalloonRound,
  createUrduBalloonWave,
  isTargetBalloon,
  UrduBalloonLearningObject,
  UrduBalloonPopProgress,
  UrduBalloonPopResult,
  UrduBalloonRound,
  UrduBalloonWaveItem,
  URDU_BALLOON_HITS_TO_MASTER,
  urduBalloonPopRounds,
} from "../data/urdu-balloon-pop";
import { gameAudioSources } from "../data/game-audio-sources";
import { fonts } from "../theme";
import useRecordedGameAudio from "./useRecordedGameAudio";
import GameHeader, { getGameHeaderLayout } from "./GameHeader";
import { useFullBleedActivityBackground } from "./ActivityStage";
import { getBalloonTrack } from "./balloon-track-layout";

type Point = { x: number; y: number };
type GamePhase = "intro" | "playing" | "popping" | "complete";

const GOLDEN_OBJECT_ASSETS: Record<string, ImageSourcePropType> = {
  alif: require("../assets/balloon-pop/golden-objects/pomegranate.webp"),
  bay: require("../assets/balloon-pop/golden-objects/cat.webp"),
  pay: require("../assets/balloon-pop/golden-objects/kite.webp"),
  tay: require("../assets/balloon-pop/golden-objects/butterfly.webp"),
  jeem: require("../assets/balloon-pop/golden-objects/airplane.webp"),
  chay: require("../assets/balloon-pop/golden-objects/moon.webp"),
  daal: require("../assets/balloon-pop/golden-objects/tree.webp"),
  ray: require("../assets/balloon-pop/golden-objects/train.webp"),
  seen: require("../assets/balloon-pop/golden-objects/apple.webp"),
  sheen: require("../assets/balloon-pop/golden-objects/lion.webp"),
  ain: require("../assets/balloon-pop/golden-objects/glasses.webp"),
  ghain: require("../assets/balloon-pop/golden-objects/gazelle.webp"),
};

export type UrduBalloonPopGameProps = {
  initialRound?: number;
  soundEnabled?: boolean;
  motionEnabled?: boolean;
  backgroundSource?: ImageSourcePropType;
  onExit?: () => void;
  onToggleSound?: () => void;
  onProgress?: (progress: UrduBalloonPopProgress) => void;
  onComplete?: (result: UrduBalloonPopResult) => void;
  testID?: string;
};

type BalloonProps = {
  item: UrduBalloonWaveItem;
  round: UrduBalloonRound;
  index: number;
  left: number;
  fieldTop: number;
  fieldHeight: number;
  size: number;
  horizontalTravel?: number;
  active: boolean;
  animationsEnabled: boolean;
  onCorrect: (point: Point) => void;
  onWrong: () => void;
};

type GoldenLearningObjectProps = {
  object: UrduBalloonLearningObject;
  source: ImageSourcePropType;
  fallbackIcon: UrduBalloonLearningObject["icon"];
  targetLetter: string;
  left: number;
  fieldTop: number;
  fieldHeight: number;
  size: number;
  active: boolean;
  animationsEnabled: boolean;
  onSelect: (point: Point) => void;
};

const burstDirections = [
  { x: -48, y: -30, color: "#FFD65C", size: 8 },
  { x: -23, y: -53, color: "#FFFFFF", size: 7 },
  { x: 11, y: -55, color: "#FF8DA5", size: 9 },
  { x: 45, y: -27, color: "#70D7FF", size: 7 },
  { x: 53, y: 8, color: "#FFD65C", size: 9 },
  { x: 27, y: 42, color: "#FFFFFF", size: 7 },
  { x: -13, y: 49, color: "#8EE2B9", size: 8 },
  { x: -49, y: 19, color: "#BE9CFF", size: 7 },
] as const;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function FloatingBalloon({
  item,
  round,
  index,
  left,
  fieldTop,
  fieldHeight,
  size,
  horizontalTravel,
  active,
  animationsEnabled,
  onCorrect,
  onWrong,
}: BalloonProps) {
  const { choice, motion, startDepthRatio } = item;
  // The first painted frame is already below the clipping edge, so there is
  // never a one-frame flash before the first floating ascent begins.
  const rise = useRef(
    new Animated.Value(fieldHeight + 18 + size * startDepthRatio),
  ).current;
  const sway = useRef(new Animated.Value(0)).current;
  const cycleX = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const riseAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const swayAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const wrongAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const popAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showWrongMark, setShowWrongMark] = useState(false);
  const popped = useRef(false);
  const balloonHeight = size * 1.1;
  const totalHeight = size * 1.53;
  const swing = horizontalTravel === undefined ? motion.swayPx : Math.min(motion.swayPx, horizontalTravel * 0.55);
  const wobbleDistance = horizontalTravel === undefined ? 10 : Math.min(10, horizontalTravel * 0.2);

  const stopLoops = () => {
    riseAnimation.current?.stop();
    swayAnimation.current?.stop();
    riseAnimation.current = null;
    swayAnimation.current = null;
  };

  useEffect(() => {
    let cancelled = false;
    stopLoops();
    wrongAnimation.current?.stop();
    popAnimation.current?.stop();
    popped.current = false;
    pop.setValue(0);
    burst.setValue(0);
    wobble.setValue(0);
    sway.setValue(0);
    cycleX.setValue(0);

    if (!animationsEnabled) {
      // Keep stationary balloons fully inside the reserved field as well.
      const inset = Math.min(8, Math.max(0, fieldHeight - totalHeight) / 2);
      rise.setValue(inset + Math.max(0, fieldHeight - totalHeight - 16) * index / 3);
      cycleX.setValue((index % 2 === 0 ? -1 : 1) * Math.min(5 + index * 2, horizontalTravel ?? Infinity));
      return;
    }

    const runRiseCycle = (firstCycle: boolean) => {
      if (cancelled || popped.current) return;

      // Start the entire balloon below the clipped playfield. Per-cycle depth,
      // horizontal bias, wait and speed prevent a repeating conveyor pattern.
      const startY =
        fieldHeight + 18 + size * startDepthRatio + Math.random() * size * 0.24;
      const horizontalBias = (Math.random() - 0.5) * Math.min(34, size * 0.34, (horizontalTravel ?? Infinity) * 0.5);
      const waitMs = firstCycle
        ? motion.delayMs
        : 180 + Math.round(Math.random() * 980);
      const durationMs = Math.round(
        motion.durationMs * (0.91 + Math.random() * 0.22),
      );

      rise.setValue(startY);
      cycleX.setValue(horizontalBias);
      const animation = Animated.sequence([
        Animated.delay(waitMs),
        Animated.timing(rise, {
          toValue: -fieldTop - totalHeight - 24,
          duration: durationMs,
          easing: Easing.linear,
          // Layout-driven movement keeps Android's touch target aligned with
          // the painted balloon throughout its flight.
          useNativeDriver: false,
        }),
        // Let the final offscreen layout paint before resetting the next ascent.
        Animated.delay(100),
      ]);
      riseAnimation.current = animation;
      animation.start(({ finished }) => {
        if (finished && !cancelled && !popped.current) runRiseCycle(false);
      });
    };

    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, {
          toValue: swing,
          duration: motion.swayDurationMs,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(sway, {
          toValue: -swing,
          duration: Math.round(motion.swayDurationMs * 1.12),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(sway, {
          toValue: 0,
          duration: Math.round(motion.swayDurationMs * 0.72),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ]),
    );
    swayAnimation.current = swayLoop;
    runRiseCycle(true);
    swayLoop.start();

    return () => {
      cancelled = true;
      stopLoops();
    };
  }, [
    animationsEnabled,
    cycleX,
    choice.id,
    fieldHeight,
    fieldTop,
    horizontalTravel,
    index,
    motion.delayMs,
    motion.durationMs,
    motion.swayDurationMs,
    rise,
    size,
    startDepthRatio,
    sway,
    swing,
    totalHeight,
    wobble,
    pop,
    burst,
  ]);

  useEffect(
    () => () => {
      stopLoops();
      wrongAnimation.current?.stop();
      popAnimation.current?.stop();
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
      rise.stopAnimation();
      sway.stopAnimation();
      cycleX.stopAnimation();
      wobble.stopAnimation();
      pop.stopAnimation();
      burst.stopAnimation();
    },
    [],
  );

  const animateWrong = () => {
    if (wrongTimer.current) clearTimeout(wrongTimer.current);
    setShowWrongMark(true);
    wrongTimer.current = setTimeout(() => setShowWrongMark(false), 520);
    wrongAnimation.current?.stop();
    wobble.setValue(0);
    if (!animationsEnabled) return;
    const animation = Animated.sequence([
      Animated.timing(wobble, {
        toValue: -1,
        duration: 70,
        useNativeDriver: false,
      }),
      Animated.timing(wobble, {
        toValue: 1,
        duration: 105,
        useNativeDriver: false,
      }),
      Animated.timing(wobble, {
        toValue: -0.72,
        duration: 90,
        useNativeDriver: false,
      }),
      Animated.timing(wobble, {
        toValue: 0.45,
        duration: 80,
        useNativeDriver: false,
      }),
      Animated.spring(wobble, {
        toValue: 0,
        speed: 28,
        bounciness: 7,
        useNativeDriver: false,
      }),
    ]);
    wrongAnimation.current = animation;
    animation.start();
  };

  const animatePop = () => {
    popAnimation.current?.stop();
    if (!animationsEnabled) {
      pop.setValue(1);
      burst.setValue(1);
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(pop, {
        toValue: 1,
        duration: 410,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(burst, {
        toValue: 1,
        duration: 540,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    popAnimation.current = animation;
    animation.start();
  };

  const handlePress = (event: GestureResponderEvent) => {
    // A focused balloon keeps travelling after a wrong choice. Browsers may
    // otherwise scroll an overflow-hidden game root to follow that moving
    // element, shifting the fixed HUD out of view.
    if (Platform.OS === "web") {
      const target = event.currentTarget as unknown as { blur?: () => void };
      target.blur?.();
    }
    if (!active || popped.current) return;
    if (!isTargetBalloon(round, choice.id)) {
      animateWrong();
      onWrong();
      return;
    }

    popped.current = true;
    stopLoops();
    wrongAnimation.current?.stop();
    rise.stopAnimation((currentRise) => {
      sway.stopAnimation((currentSway) => {
        cycleX.stopAnimation((currentCycleX) => {
          animatePop();
          onCorrect({
            x:
              left +
              size / 2 +
              (Number(currentSway) || 0) +
              (Number(currentCycleX) || 0),
            y: fieldTop + (Number(currentRise) || 0) + balloonHeight * 0.48,
          });
        });
      });
    });
  };

  const wobbleX = wobble.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-wobbleDistance, 0, wobbleDistance],
  });
  const wobbleRotation = wobble.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: horizontalTravel === undefined ? ["-8deg", "0deg", "8deg"] : ["0deg", "0deg", "0deg"],
  });
  const scaleX = pop.interpolate({
    inputRange: [0, 0.3, 0.58, 1],
    outputRange: [1, 1.18, 0.9, 0.08],
  });
  const scaleY = pop.interpolate({
    inputRange: [0, 0.3, 0.58, 1],
    outputRange: [1, 0.82, 1.12, 0.08],
  });
  const balloonOpacity = pop.interpolate({
    inputRange: [0, 0.64, 1],
    outputRange: [1, 1, 0],
  });
  const burstOpacity = burst.interpolate({
    inputRange: [0, 0.18, 0.76, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.balloonLane,
        {
          left: Animated.add(left, Animated.add(cycleX, Animated.add(sway, wobbleX))),
          top: Animated.add(fieldTop, rise),
          width: size,
          height: totalHeight,
          transform: [{ rotate: wobbleRotation }],
        },
      ]}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: size / 2,
          top: balloonHeight * 0.46,
          zIndex: 5,
        }}
      >
        <Animated.View
          style={[
            styles.burstRing,
            {
              width: size * 0.86,
              height: size * 0.86,
              borderRadius: size,
              left: -size * 0.43,
              top: -size * 0.43,
              opacity: burstOpacity,
              transform: [
                {
                  scale: burst.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1.85],
                  }),
                },
              ],
            },
          ]}
        />
        {burstDirections.map((particle, particleIndex) => (
          <Animated.View
            key={`${choice.id}-particle-${particleIndex}`}
            style={{
              position: "absolute",
              width: particle.size,
              height: particle.size,
              left: -particle.size / 2,
              top: -particle.size / 2,
              borderRadius: particle.size,
              backgroundColor: particle.color,
              opacity: burstOpacity,
              transform: [
                {
                  translateX: burst.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, particle.x * (size / 82)],
                  }),
                },
                {
                  translateY: burst.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, particle.y * (size / 82)],
                  }),
                },
                {
                  scale: burst.interpolate({
                    inputRange: [0, 0.25, 1],
                    outputRange: [0.2, 1.15, 0.45],
                  }),
                },
              ],
            }}
          />
        ))}
      </View>

      <Animated.View
        style={{
          alignItems: "center",
          opacity: balloonOpacity,
          transform: [{ scaleX }, { scaleY }],
        }}
      >
        <Pressable
          testID={`urdu-balloon-${choice.id}`}
          accessibilityRole="button"
          accessibilityLabel={`حرف ${choice.letter}`}
          accessibilityHint={`ہدف ${round.target} تلاش کریں`}
          accessibilityState={{ disabled: !active }}
          disabled={!active}
          onPressIn={handlePress}
          hitSlop={12}
          style={({ pressed }) => [
            styles.balloonTap,
            { width: size, height: totalHeight },
            pressed && active && { opacity: 0.9 },
          ]}
        >
          <View
            style={[
              styles.balloonShadow,
              {
                width: size * 0.82,
                height: balloonHeight * 0.84,
                borderRadius: size,
                backgroundColor: choice.color.shadow,
                top: size * 0.13,
              },
            ]}
          />
          <LinearGradient
            colors={[choice.color.top, choice.color.bottom]}
            start={{ x: 0.22, y: 0 }}
            end={{ x: 0.78, y: 1 }}
            style={[
              styles.balloonBody,
              {
                width: size,
                height: balloonHeight,
                borderRadius: size,
                borderColor: choice.color.edge,
              },
            ]}
          >
            <Text
              allowFontScaling={false}
              style={[
                styles.balloonLetter,
                {
                  fontSize: size * 0.45,
                  lineHeight: size * 0.68,
                },
              ]}
            >
              {choice.letter}
            </Text>
          </LinearGradient>
          <View
            style={[
              styles.balloonNeck,
              {
                width: size * 0.13,
                height: size * 0.075,
                borderRadius: size,
                backgroundColor: choice.color.bottom,
              },
            ]}
          />
          <View
            style={[
              styles.balloonTie,
              {
                width: size * 0.2,
                height: size * 0.065,
                borderRadius: size,
                backgroundColor: choice.color.edge,
              },
            ]}
          />
          <View style={[styles.balloonString, { height: size * 0.34 }]} />
          {showWrongMark && (
            <View
              pointerEvents="none"
              style={[
                styles.wrongMark,
                { width: size * 0.31, height: size * 0.31 },
              ]}
            >
              <Ionicons name="refresh" size={size * 0.19} color="#BB4861" />
            </View>
          )}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function GoldenLearningObject({
  object,
  source,
  fallbackIcon,
  targetLetter,
  left,
  fieldTop,
  fieldHeight,
  size,
  active,
  animationsEnabled,
  onSelect,
}: GoldenLearningObjectProps) {
  const rise = useRef(new Animated.Value(fieldHeight + size * 1.4)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const selected = useRef(false);
  const riseAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const swayAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const bobAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const [assetFailed, setAssetFailed] = useState(false);

  const stopMotion = () => {
    riseAnimation.current?.stop();
    swayAnimation.current?.stop();
    bobAnimation.current?.stop();
    riseAnimation.current = null;
    swayAnimation.current = null;
    bobAnimation.current = null;
  };

  useEffect(() => {
    let cancelled = false;
    selected.current = false;
    stopMotion();
    sway.setValue(0);
    drift.setValue(0);
    bob.setValue(0);

    if (!animationsEnabled) {
      rise.setValue(Math.min(Math.max(30, fieldHeight * 0.5), Math.max(0, fieldHeight - size)));
      return;
    }

    const runCycle = (firstCycle: boolean) => {
      if (cancelled || selected.current) return;
      const startY = fieldHeight + size * (1.15 + Math.random() * 0.65);
      const waitMs = firstCycle
        ? 850 + Math.round(Math.random() * 1_250)
        : 500 + Math.round(Math.random() * 1_450);
      const durationMs = 7_700 + Math.round(Math.random() * 2_000);
      rise.setValue(startY);
      drift.setValue((Math.random() - 0.5) * Math.min(52, size * 0.72));

      const animation = Animated.sequence([
        Animated.delay(waitMs),
        Animated.timing(rise, {
          toValue: -fieldTop - size * 1.7,
          duration: durationMs,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.delay(100),
      ]);
      riseAnimation.current = animation;
      animation.start(({ finished }) => {
        if (finished && !cancelled && !selected.current) runCycle(false);
      });
    };

    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, {
          toValue: size * 0.14,
          duration: 1_500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(sway, {
          toValue: -size * 0.12,
          duration: 1_850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(sway, {
          toValue: 0,
          duration: 1_250,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ]),
    );
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1_100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(bob, {
          toValue: -1,
          duration: 1_350,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ]),
    );
    swayAnimation.current = swayLoop;
    bobAnimation.current = bobLoop;
    runCycle(true);
    swayLoop.start();
    bobLoop.start();

    return () => {
      cancelled = true;
      stopMotion();
    };
  }, [
    animationsEnabled,
    bob,
    drift,
    fieldHeight,
    fieldTop,
    object.icon,
    rise,
    size,
    sway,
  ]);

  useEffect(
    () => () => {
      stopMotion();
      rise.stopAnimation();
      sway.stopAnimation();
      drift.stopAnimation();
      bob.stopAnimation();
    },
    [],
  );

  const handleSelect = (event: GestureResponderEvent) => {
    if (Platform.OS === "web") {
      const target = event.currentTarget as unknown as { blur?: () => void };
      target.blur?.();
    }
    if (!active || selected.current) return;
    selected.current = true;
    stopMotion();
    rise.stopAnimation((currentRise) => {
      sway.stopAnimation((currentSway) => {
        drift.stopAnimation((currentDrift) => {
          onSelect({
            x:
              left +
              size / 2 +
              (Number(currentSway) || 0) +
              (Number(currentDrift) || 0),
            y: fieldTop + (Number(currentRise) || 0) + size / 2,
          });
        });
      });
    });
  };

  const rotation = bob.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ["-7deg", "0deg", "7deg"],
  });
  const bobY = bob.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [3, 0, -4],
  });

  return (
    <Animated.View
      testID="balloon-pop-learning-object"
      pointerEvents="box-none"
      style={[
        styles.goldenObjectLane,
        {
          // Move layout bounds with the object so Android can hit the image
          // at its painted position throughout the ascent and horizontal sway.
          left: Animated.add(left, Animated.add(drift, sway)),
          top: Animated.add(fieldTop, Animated.add(rise, bobY)),
          width: size,
          height: size,
          opacity: active ? 1 : 0.72,
          transform: [
            { rotate: rotation },
          ],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${object.word}, ${object.accessibilityName}, حرف ${targetLetter}`}
        accessibilityHint="اس سنہری چیز کو بڑا کر کے دیکھیں"
        disabled={!active}
        testID="balloon-pop-object-tap"
        onPressIn={handleSelect}
        hitSlop={10}
        style={({ pressed }) => [
          styles.goldenObjectTap,
          { width: size, height: size },
          pressed && active && { transform: [{ scale: 0.92 }] },
        ]}
      >
        <View
          style={[
            styles.goldenObjectGlow,
            {
              width: size * 0.94,
              height: size * 0.94,
              borderRadius: size,
            },
          ]}
        />
        {assetFailed ? (
          <Ionicons
            name={fallbackIcon}
            size={size * 0.72}
            color="#FFD33F"
            style={styles.goldenObjectIcon}
          />
        ) : (
          <Image
            source={source}
            resizeMode="contain"
            onError={() => setAssetFailed(true)}
            style={{ width: size * 1.12, height: size * 1.12 }}
          />
        )}
        <View style={[styles.goldDot, styles.goldDotOne]} />
        <View style={[styles.goldDot, styles.goldDotTwo]} />
        <View style={[styles.goldDot, styles.goldDotThree]} />
      </Pressable>
    </Animated.View>
  );
}

export default function UrduBalloonPopGame({
  initialRound,
  soundEnabled = true,
  motionEnabled = true,
  backgroundSource,
  onExit,
  onToggleSound,
  onProgress,
  onComplete,
  testID = "urdu-balloon-pop-game",
}: UrduBalloonPopGameProps) {
  const fullBleedBackground = useFullBleedActivityBackground();
  const firstRound = clampUrduBalloonRound(initialRound);
  const [roundIndex, setRoundIndex] = useState(firstRound);
  const [roundHits, setRoundHits] = useState(0);
  const [waveIndex, setWaveIndex] = useState(0);
  const [phase, setPhase] = useState<GamePhase>("intro");
  const [mistakes, setMistakes] = useState(0);
  const [masteredLetters, setMasteredLetters] = useState(() =>
    urduBalloonPopRounds.slice(0, firstRound).map((item) => item.target),
  );
  const [size, setSize] = useState({ width: 844, height: 390 });
  const [layoutReady, setLayoutReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [motionPreferenceReady, setMotionPreferenceReady] = useState(false);
  const [flight, setFlight] = useState<
    { letter: string; start: Point; roundIndex: number } | undefined
  >();
  const [objectFocus, setObjectFocus] = useState<
    { start: Point; roundIndex: number } | undefined
  >();
  const [objectDiscovered, setObjectDiscovered] = useState(false);
  const flightProgress = useRef(new Animated.Value(0)).current;
  const slotPulse = useRef(new Animated.Value(1)).current;
  const introProgress = useRef(new Animated.Value(0)).current;
  const objectFocusProgress = useRef(new Animated.Value(0)).current;
  const objectFocusCanDismiss = useRef(false);
  const flightAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const slotAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const introAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const objectFocusAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const objectFocusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextRoundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flightFrame = useRef<number | null>(null);
  const completionSent = useRef(false);
  const { play: playAudio, stop: stopAudio } =
    useRecordedGameAudio(soundEnabled);
  const round = urduBalloonPopRounds[roundIndex];
  const roundAudio =
    gameAudioSources.balloonPop.rounds[
      round.id as keyof typeof gameAudioSources.balloonPop.rounds
    ];
  const waveItems = useMemo(
    () => createUrduBalloonWave(round),
    [round, roundIndex, waveIndex],
  );
  const learningObjectXRatio = useMemo(
    () => 0.16 + Math.random() * 0.68,
    [roundIndex],
  );
  const animationsEnabled = motionEnabled && !reduceMotion;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduceMotion(enabled);
          setMotionPreferenceReady(true);
        }
      })
      .catch(() => {
        if (mounted) setMotionPreferenceReady(true);
      });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    onProgress?.({
      currentRound: Math.min(roundIndex + 1, urduBalloonPopRounds.length),
      totalRounds: urduBalloonPopRounds.length,
      completedRounds: masteredLetters.length,
      targetLetter: round.target,
      mistakes,
    });
  }, [masteredLetters.length, mistakes, onProgress, round.target, roundIndex]);

  useEffect(() => {
    if (phase === "intro") playAudio(roundAudio.prompt);
    if (phase === "complete") playAudio(gameAudioSources.balloonPop.complete);
  }, [phase, round.id, soundEnabled]);

  useEffect(
    () => () => {
      if (nextRoundTimer.current) clearTimeout(nextRoundTimer.current);
      if (objectFocusTimer.current) clearTimeout(objectFocusTimer.current);
      if (flightFrame.current !== null)
        cancelAnimationFrame(flightFrame.current);
      flightAnimation.current?.stop();
      slotAnimation.current?.stop();
      introAnimation.current?.stop();
      objectFocusAnimation.current?.stop();
      flightProgress.stopAnimation();
      slotPulse.stopAnimation();
      introProgress.stopAnimation();
      objectFocusProgress.stopAnimation();
    },
    [],
  );

  const compact = size.width < 690 || size.height < 360;
  const veryCompact = size.width < 610 || size.height < 330;
  const headerLayout = getGameHeaderLayout(size.width, size.height, urduBalloonPopRounds.length);
  const targetSize = veryCompact ? 48 : 52;
  const targetWidth = veryCompact ? 104 : 116;
  const targetTop = headerLayout.height + 4;
  const targetLeft = (size.width - targetWidth) / 2;
  const fieldTop = targetTop + targetSize + 8;
  const fieldHeight = Math.max(1, size.height - fieldTop);
  const fieldLeft = veryCompact ? 8 : 15;
  const fieldRight = veryCompact ? 8 : 15;
  const fieldWidth = Math.max(1, size.width - fieldLeft - fieldRight);
  const balloonSize = Math.min(
    clamp(fieldWidth / 4.22, 76, veryCompact ? 106 : compact ? 116 : 126),
    Math.max(48, (fieldHeight - 12) / 1.53),
  );
  const targetDestination = {
    x: targetLeft + targetWidth / 2,
    y: targetTop + targetSize / 2,
  };
  const introSize = clamp(
    Math.min(size.width * 0.25, size.height * 0.47),
    veryCompact ? 118 : 142,
    veryCompact ? 158 : 204,
  );
  const introLeft = size.width / 2 - introSize / 2;
  const introTop = size.height / 2 - introSize * 0.56;
  const introDeltaX = targetDestination.x - size.width / 2;
  const introDeltaY = targetDestination.y - (introTop + introSize * 0.54);
  const learningObjectSize = veryCompact ? 58 : compact ? 66 : 74;
  const learningObjectEdge = fieldWidth < 504
    ? 6 + Math.min(52, learningObjectSize * 0.72) / 2 + learningObjectSize * 0.14
    : 5;
  const learningObjectLeft = clamp(
    fieldLeft + learningObjectXRatio * fieldWidth - learningObjectSize / 2,
    fieldLeft + learningObjectEdge,
    size.width - fieldRight - learningObjectSize - learningObjectEdge,
  );
  const objectFocusStart = objectFocus?.start ?? {
    x: size.width / 2,
    y: size.height / 2,
  };
  const objectFocusCenterY = size.height * (veryCompact ? 0.43 : 0.46);
  const objectFocusScale = clamp(
    (Math.min(size.width, size.height) * 0.42) / learningObjectSize,
    1.85,
    2.55,
  );
  const objectFocusDeltaX = size.width / 2 - objectFocusStart.x;
  const objectFocusDeltaY = objectFocusCenterY - objectFocusStart.y;

  useEffect(() => {
    if (phase !== "intro" || !layoutReady || !motionPreferenceReady) return;

    introAnimation.current?.stop();
    introProgress.setValue(0);

    if (!animationsEnabled) {
      introProgress.setValue(1);
      setPhase("playing");
      return;
    }

    const animation = Animated.sequence([
      Animated.timing(introProgress, {
        toValue: 0.3,
        duration: 280,
        easing: Easing.out(Easing.back(1.35)),
        useNativeDriver: true,
      }),
      Animated.delay(650),
      Animated.timing(introProgress, {
        toValue: 1,
        duration: 620,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    introAnimation.current = animation;
    animation.start(({ finished }) => {
      if (finished) setPhase("playing");
    });

    return () => animation.stop();
  }, [
    animationsEnabled,
    introDeltaX,
    introDeltaY,
    introProgress,
    layoutReady,
    motionPreferenceReady,
    phase,
    roundIndex,
  ]);

  useEffect(() => {
    objectFocusAnimation.current?.stop();
    if (objectFocusTimer.current) clearTimeout(objectFocusTimer.current);
    objectFocusProgress.setValue(0);
    setObjectFocus(undefined);
    setObjectDiscovered(false);
  }, [objectFocusProgress, roundIndex]);

  useEffect(() => {
    if (!objectFocus) return;
    objectFocusAnimation.current?.stop();
    if (objectFocusTimer.current) clearTimeout(objectFocusTimer.current);
    objectFocusProgress.setValue(0);

    if (!animationsEnabled) {
      objectFocusProgress.setValue(1);
      objectFocusTimer.current = setTimeout(() => {
        setObjectFocus(undefined);
      }, 2_100);
      return () => {
        if (objectFocusTimer.current) clearTimeout(objectFocusTimer.current);
      };
    }

    const animation = Animated.sequence([
      Animated.timing(objectFocusProgress, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.delay(2_000),
      Animated.timing(objectFocusProgress, {
        toValue: 2,
        duration: 320,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    objectFocusAnimation.current = animation;
    animation.start(({ finished }) => {
      if (finished) setObjectFocus(undefined);
    });

    return () => animation.stop();
  }, [animationsEnabled, objectFocus, objectFocusProgress]);

  const handleLearningObject = (point: Point) => {
    if (phase !== "playing" || objectFocus || objectDiscovered) return;
    objectFocusCanDismiss.current = false;
    playAudio(roundAudio.object);
    setObjectDiscovered(true);
    setObjectFocus({ start: point, roundIndex });
  };

  const dismissObjectFocus = (event?: GestureResponderEvent) => {
    if (!objectFocus) return;
    // Only a fresh gesture may dismiss the preview. The opening touch can
    // finish here (including a delayed web compatibility click).
    const keyboardActivation = Platform.OS === "web" &&
      (event?.nativeEvent as unknown as { detail?: number })?.detail === 0;
    if (!objectFocusCanDismiss.current && !keyboardActivation) return;
    if (objectFocusTimer.current) clearTimeout(objectFocusTimer.current);
    objectFocusAnimation.current?.stop();

    if (!animationsEnabled) {
      setObjectFocus(undefined);
      return;
    }

    objectFocusProgress.stopAnimation(() => {
      const animation = Animated.timing(objectFocusProgress, {
        toValue: 2,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      });
      objectFocusAnimation.current = animation;
      animation.start(({ finished }) => {
        if (finished) setObjectFocus(undefined);
      });
    });
  };

  const completeHit = (completedIndex: number, targetLetter: string) => {
    const nextHitCount = roundHits + 1;
    const targetMastered = nextHitCount >= URDU_BALLOON_HITS_TO_MASTER;
    playAudio(
      targetMastered
        ? gameAudioSources.common.letterComplete
        : gameAudioSources.common.correct,
    );
    setFlight(undefined);
    setRoundHits(targetMastered ? 0 : nextHitCount);
    if (targetMastered) {
      setMasteredLetters((current) => {
        if (current[completedIndex] === targetLetter) return current;
        const next = current.slice(0, completedIndex);
        next[completedIndex] = targetLetter;
        return next;
      });
    }

    slotAnimation.current?.stop();
    slotPulse.setValue(targetMastered && animationsEnabled ? 0.72 : 1);
    if (targetMastered && animationsEnabled) {
      const pulse = Animated.spring(slotPulse, {
        toValue: 1,
        speed: 21,
        bounciness: 15,
        useNativeDriver: true,
      });
      slotAnimation.current = pulse;
      pulse.start();
    }

    const isLastTarget =
      targetMastered && completedIndex === urduBalloonPopRounds.length - 1;
    nextRoundTimer.current = setTimeout(
      () => {
        if (!targetMastered) {
          setWaveIndex((current) => current + 1);
          setPhase("playing");
        } else if (isLastTarget) {
          setPhase("complete");
          if (!completionSent.current) {
            completionSent.current = true;
            onComplete?.({
              completedRounds: urduBalloonPopRounds.length,
              totalRounds: urduBalloonPopRounds.length,
              mistakes,
              accuracy: calculateBalloonAccuracy(
                urduBalloonPopRounds.length * URDU_BALLOON_HITS_TO_MASTER,
                mistakes,
              ),
              masteredLetters: urduBalloonPopRounds.map((item) => item.target),
            });
          }
        } else {
          setWaveIndex(0);
          setRoundIndex(completedIndex + 1);
          setPhase("intro");
        }
      },
      targetMastered ? 2700 : animationsEnabled ? 330 : 120,
    );
  };

  const handleCorrect = (point: Point) => {
    if (phase !== "playing") return;
    appAudio.play("balloon-pop");
    const completedIndex = roundIndex;
    const targetLetter = round.target;
    setPhase("popping");
    setFlight({
      letter: targetLetter,
      start: point,
      roundIndex: completedIndex,
    });
    flightProgress.setValue(0);

    if (!animationsEnabled) {
      completeHit(completedIndex, targetLetter);
      return;
    }

    if (flightFrame.current !== null) cancelAnimationFrame(flightFrame.current);
    flightFrame.current = requestAnimationFrame(() => {
      flightFrame.current = null;
      const animation = Animated.sequence([
        Animated.delay(55),
        Animated.timing(flightProgress, {
          toValue: 1,
          duration: 640,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
      flightAnimation.current = animation;
      animation.start(({ finished }) => {
        if (finished) completeHit(completedIndex, targetLetter);
      });
    });
  };

  const handleWrong = () => {
    if (phase === "playing") {
      appAudio.play("try-again");
      setMistakes((count) => count + 1);
      playAudio(gameAudioSources.common.tryAgain);
    }
  };

  const replay = () => {
    appAudio.play("replay");
    stopAudio();
    if (nextRoundTimer.current) clearTimeout(nextRoundTimer.current);
    if (flightFrame.current !== null) cancelAnimationFrame(flightFrame.current);
    flightAnimation.current?.stop();
    slotAnimation.current?.stop();
    flightProgress.setValue(0);
    slotPulse.setValue(1);
    completionSent.current = false;
    setFlight(undefined);
    setMasteredLetters([]);
    setRoundHits(0);
    setWaveIndex(0);
    setMistakes(0);
    setRoundIndex(0);
    setPhase("intro");
  };

  const flightSize = veryCompact ? 47 : 56;
  const flightDeltaX = flight ? targetDestination.x - flight.start.x : 0;
  const flightDeltaY = flight ? targetDestination.y - flight.start.y : 0;

  return (
    <View
      testID={testID}
      style={styles.root}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width > 0 && height > 0) {
          setSize({ width, height });
          setLayoutReady(true);
        }
      }}
    >
      {!fullBleedBackground && <LinearGradient
        colors={["#DDF7FF", "#FFF5D8"]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />}
      {!fullBleedBackground && (backgroundSource ? (
        <Image
          source={backgroundSource}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={[styles.cloud, styles.cloudOne]}>
            <View style={styles.cloudPuffLarge} />
            <View style={[styles.cloudPuffSmall, { left: 36, top: 15 }]} />
            <View style={[styles.cloudPuffSmall, { left: -27, top: 20 }]} />
          </View>
          <View style={[styles.cloud, styles.cloudTwo]}>
            <View style={styles.cloudPuffLarge} />
            <View style={[styles.cloudPuffSmall, { left: 38, top: 18 }]} />
          </View>
          <View style={[styles.hill, styles.hillBack]} />
          <View style={[styles.hill, styles.hillFront]} />
          <View style={styles.grassBand} />
          <View style={[styles.flower, { left: "19%", bottom: 18 }]} />
          <View style={[styles.flower, { left: "72%", bottom: 25 }]} />
          <View style={[styles.flower, { right: "8%", bottom: 13 }]} />
        </View>
      ))}
      {!fullBleedBackground && <LinearGradient
        pointerEvents="none"
        colors={["#FFFFFF1C", "#FFFFFF00", "#FFE7A817"]}
        style={StyleSheet.absoluteFill}
      />}

      <GameHeader
        width={size.width} height={size.height}
        total={urduBalloonPopRounds.length} completed={masteredLetters.length} current={roundIndex}
        testID="balloon-pop-header" exitTestID="balloon-pop-exit"
        progressTestID="balloon-pop-progress" soundTestID="balloon-pop-sound"
        hintTestID="balloon-pop-hint" hintDisabled={phase !== "playing"}
        onExit={onExit ? () => { stopAudio(); onExit(); } : undefined}
        onSound={() => {
          if (!soundEnabled) onToggleSound?.();
          playAudio(roundAudio.prompt);
        }} soundEnabled={soundEnabled}
        soundLabel={soundEnabled ? "Hear the target letter" : "Turn sound on and hear the target letter"}
        onHint={() => {
          if (!soundEnabled) onToggleSound?.();
          playAudio(roundAudio.prompt);
          if (!animationsEnabled) return;
          slotAnimation.current?.stop();
          slotPulse.setValue(1.06);
          const pulse = Animated.spring(slotPulse, {toValue:1,speed:18,bounciness:6,useNativeDriver:true});
          slotAnimation.current=pulse; pulse.start();
        }} hintLabel="Hear the target letter"
      />

      <Animated.View
        testID="balloon-pop-target"
        accessible accessibilityRole="text"
        accessibilityLabel={`ہدف حرف ${round.target}, ${roundHits} of ${URDU_BALLOON_HITS_TO_MASTER} balloons`}
        style={[styles.targetBadge, {
          width: targetWidth, height: targetSize, left: targetLeft, top: targetTop,
          transform: [{scale:slotPulse}],
          opacity: phase === "intro" ? introProgress.interpolate({inputRange:[0,0.8,1],outputRange:[0,0,1]}) : 1,
        }]}
      >
        <Text allowFontScaling={false} style={[styles.targetLetter,{fontSize:targetSize*.7,lineHeight:targetSize*.88}]}>{round.target}</Text>
        <View pointerEvents="none" style={styles.targetPips}>
          {Array.from({length:URDU_BALLOON_HITS_TO_MASTER},(_,index)=>(
            <View key={index} style={[styles.targetPip,index<roundHits&&styles.targetPipFilled]} />
          ))}
        </View>
      </Animated.View>

      {phase === "intro" && layoutReady && motionPreferenceReady && (
        <Animated.View
          testID="balloon-pop-target-intro"
          pointerEvents="none"
          style={[
            styles.introTarget,
            {
              width: introSize,
              height: introSize * 1.26,
              left: introLeft,
              top: introTop,
              opacity: introProgress.interpolate({
                inputRange: [0, 0.07, 0.86, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  translateX: introProgress.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: [0, 0, introDeltaX],
                  }),
                },
                {
                  translateY: introProgress.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: [0, 0, introDeltaY],
                  }),
                },
                {
                  scale: introProgress.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: [0.38, 1, targetSize / introSize],
                  }),
                },
                {
                  rotate: introProgress.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: ["-5deg", "0deg", "-2deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.introLetterCard,{width:introSize,height:introSize}]}>
            <Text allowFontScaling={false} style={[styles.introLetter,{fontSize:introSize*.58,lineHeight:introSize*.82}]}>{round.target}</Text>
          </View>
        </Animated.View>
      )}

      <View testID="balloon-pop-play-field" pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, {overflow:"hidden"}]}>
      {(phase === "playing" || phase === "popping") &&
        waveItems.map((item, index) => {
          const track = getBalloonTrack(fieldLeft, fieldWidth, waveItems.map(({ xRatio }) => xRatio), index, balloonSize * item.sizeScale);
          return (
            <FloatingBalloon
              key={`${round.id}-${waveIndex}-${item.choice.id}`}
              item={item}
              round={round}
              index={index}
              left={track.left}
              fieldTop={fieldTop}
              fieldHeight={fieldHeight}
              size={track.size}
              horizontalTravel={track.horizontalTravel}
              active={phase === "playing"}
              animationsEnabled={animationsEnabled}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
            />
          );
        })}

      {(phase === "playing" || phase === "popping") &&
        !objectDiscovered &&
        !objectFocus && (
          <GoldenLearningObject
            key={`learning-object-${round.id}`}
            object={round.object}
            source={GOLDEN_OBJECT_ASSETS[round.id]}
            fallbackIcon={round.object.icon}
            targetLetter={round.target}
            left={learningObjectLeft}
            fieldTop={fieldTop}
            fieldHeight={fieldHeight}
            size={learningObjectSize}
            active={phase === "playing"}
            animationsEnabled={animationsEnabled}
            onSelect={handleLearningObject}
          />
        )}

      </View>

      {flight && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.flyingLetter,
            {
              width: flightSize,
              height: flightSize,
              borderRadius: flightSize / 2,
              left: flight.start.x - flightSize / 2,
              top: flight.start.y - flightSize / 2,
              opacity: flightProgress.interpolate({
                inputRange: [0, 0.82, 1],
                outputRange: [1, 1, 0.15],
              }),
              transform: [
                {
                  translateX: flightProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, flightDeltaX],
                  }),
                },
                {
                  translateY: flightProgress.interpolate({
                    inputRange: [0, 0.55, 1],
                    outputRange: [
                      0,
                      flightDeltaY * 0.55 - (veryCompact ? 20 : 34),
                      flightDeltaY,
                    ],
                  }),
                },
                {
                  scale: flightProgress.interpolate({
                    inputRange: [0, 0.55, 1],
                    outputRange: [1, 0.82, Math.min(1, targetSize * 0.6 / flightSize)],
                  }),
                },
                {
                  rotate: flightProgress.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: ["0deg", "8deg", "0deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: fonts.urdu,
              fontSize: flightSize * 0.56,
              lineHeight: flightSize * 0.76,
              color: "#70531B",
              textAlign: "center",
            }}
          >
            {flight.letter}
          </Text>
        </Animated.View>
      )}

      {objectFocus && objectFocus.roundIndex === roundIndex && (
        <Animated.View
          testID="balloon-pop-object-focus"
          pointerEvents="box-none"
          style={[
            styles.objectFocusLayer,
            {
              opacity: objectFocusProgress.interpolate({
                inputRange: [0, 0.08, 1, 1.72, 2],
                outputRange: [0, 1, 1, 1, 0],
              }),
              transform: [
                {
                  scale: objectFocusProgress.interpolate({
                    inputRange: [0, 0.08, 2],
                    outputRange: [0.99, 1, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${round.object.word}, ${round.object.accessibilityName}, حرف ${round.target}`}
            accessibilityHint="مرکزی منظر بند کریں"
            onTouchStart={() => { objectFocusCanDismiss.current = true; }}
            onPointerDown={() => { objectFocusCanDismiss.current = true; }}
            accessibilityActions={[{name:"activate",label:"Close preview"}]}
            onAccessibilityAction={() => { objectFocusCanDismiss.current = true; dismissObjectFocus(); }}
            onPress={dismissObjectFocus}
            style={StyleSheet.absoluteFill}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                styles.objectFocusBackdrop,
                {
                  opacity: objectFocusProgress.interpolate({
                    inputRange: [0, 0.5, 1, 1.7, 2],
                    outputRange: [0, 0.58, 0.72, 0.72, 0],
                  }),
                },
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.objectFocusItem,
                {
                  width: learningObjectSize,
                  height: learningObjectSize,
                  left: objectFocusStart.x - learningObjectSize / 2,
                  top: objectFocusStart.y - learningObjectSize / 2,
                  opacity: objectFocusProgress.interpolate({
                    inputRange: [0, 0.1, 1.65, 2],
                    outputRange: [0.72, 1, 1, 0],
                  }),
                  transform: [
                    {
                      translateX: objectFocusProgress.interpolate({
                        inputRange: [0, 1, 2],
                        outputRange: [0, objectFocusDeltaX, objectFocusDeltaX],
                      }),
                    },
                    {
                      translateY: objectFocusProgress.interpolate({
                        inputRange: [0, 1, 2],
                        outputRange: [0, objectFocusDeltaY, objectFocusDeltaY],
                      }),
                    },
                    {
                      scale: objectFocusProgress.interpolate({
                        inputRange: [0, 0.62, 1, 1.72, 2],
                        outputRange: [
                          1,
                          objectFocusScale * 1.08,
                          objectFocusScale,
                          objectFocusScale,
                          0.2,
                        ],
                      }),
                    },
                    {
                      rotate: objectFocusProgress.interpolate({
                        inputRange: [0, 0.65, 1, 2],
                        outputRange: ["-8deg", "5deg", "0deg", "0deg"],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.objectFocusGlow} />
              <Image
                source={GOLDEN_OBJECT_ASSETS[round.id]}
                resizeMode="contain"
                style={{
                  width: learningObjectSize * 1.12,
                  height: learningObjectSize * 1.12,
                }}
              />
              <View style={[styles.focusGoldDot, styles.focusGoldDotOne]} />
              <View style={[styles.focusGoldDot, styles.focusGoldDotTwo]} />
              <View style={[styles.focusGoldDot, styles.focusGoldDotThree]} />
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.objectFocusWordWrap,
                {
                  top:
                    objectFocusCenterY +
                    (learningObjectSize * objectFocusScale) / 2 +
                    (veryCompact ? 8 : 13),
                  opacity: objectFocusProgress.interpolate({
                    inputRange: [0, 0.62, 0.9, 1.7, 2],
                    outputRange: [0, 0, 1, 1, 0],
                  }),
                  transform: [
                    {
                      translateY: objectFocusProgress.interpolate({
                        inputRange: [0, 0.9, 1.7, 2],
                        outputRange: [12, 0, 0, -8],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.objectFocusLetterChip}>
                <Text
                  allowFontScaling={false}
                  style={[
                    styles.objectFocusLetter,
                    { fontSize: veryCompact ? 21 : 25 },
                  ]}
                >
                  {round.target}
                </Text>
              </View>
              <Text
                allowFontScaling={false}
                style={[
                  styles.objectFocusWord,
                  {
                    fontSize: veryCompact ? 29 : 38,
                    lineHeight: veryCompact ? 43 : 55,
                  },
                ]}
              >
                {round.object.word}
              </Text>
            </Animated.View>
          </Pressable>
        </Animated.View>
      )}

      {phase === "complete" && (
        <View style={[styles.completeScrim, {top:headerLayout.height}]}>
          <View
            accessible
            accessibilityLabel="شاباش، تمام حروف مکمل"
            style={[
              styles.completeCard,
              {
                maxWidth: veryCompact ? 370 : 460,
                padding: veryCompact ? 15 : 22,
              },
            ]}
          >
            <View style={styles.completeStar}>
              <Ionicons
                name="star"
                size={veryCompact ? 30 : 38}
                color="#FFFFFF"
              />
            </View>
            <Text
              allowFontScaling={false}
              style={[
                styles.completeTitle,
                {
                  fontSize: veryCompact ? 31 : 39,
                  lineHeight: veryCompact ? 49 : 61,
                },
              ]}
            >
              شاباش!
            </Text>
            <View style={styles.completeLetters}>
              {urduBalloonPopRounds.map((item) => (
                <View
                  key={`complete-${item.id}`}
                  style={[
                    styles.completeLetter,
                    {
                      width: veryCompact ? 25 : 31,
                      height: veryCompact ? 25 : 31,
                      borderRadius: veryCompact ? 9 : 11,
                    },
                  ]}
                >
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: fonts.urdu,
                      color: "#6B5524",
                      fontSize: veryCompact ? 16 : 19,
                      lineHeight: veryCompact ? 23 : 29,
                    }}
                  >
                    {item.target}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.completeActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Play again"
                onPress={replay}
                style={({ pressed }) => [
                  styles.completeAction,
                  { backgroundColor: "#32AEDD" },
                  pressed && { transform: [{ scale: 0.94 }] },
                ]}
              >
                <Ionicons name="refresh" size={26} color="#FFFFFF" />
              </Pressable>
              {onExit && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Go back to games"
                  onPress={onExit}
                  style={({ pressed }) => [
                    styles.completeAction,
                    { backgroundColor: "#F2A83A" },
                    pressed && { transform: [{ scale: 0.94 }] },
                  ]}
                >
                  <Ionicons name="home" size={25} color="#FFFFFF" />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  cloud: {
    position: "absolute",
    width: 84,
    height: 55,
    opacity: 0.63,
  },
  cloudOne: { top: "24%", left: "25%", transform: [{ scale: 0.86 }] },
  cloudTwo: { top: "18%", right: "12%", transform: [{ scale: 1.12 }] },
  cloudPuffLarge: {
    position: "absolute",
    width: 70,
    height: 38,
    borderRadius: 38,
    backgroundColor: "#FFFFFF",
    left: 3,
    top: 19,
  },
  cloudPuffSmall: {
    position: "absolute",
    width: 47,
    height: 34,
    borderRadius: 34,
    backgroundColor: "#FFFFFF",
  },
  hill: {
    position: "absolute",
    width: "74%",
    height: "45%",
    borderRadius: 999,
  },
  hillBack: {
    backgroundColor: "#BDE8A5",
    right: "-12%",
    bottom: "-21%",
    transform: [{ rotate: "-4deg" }],
  },
  hillFront: {
    backgroundColor: "#8ED079",
    left: "-13%",
    bottom: "-27%",
    transform: [{ rotate: "4deg" }],
  },
  grassBand: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 17,
    backgroundColor: "#65B85E",
  },
  flower: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 9,
    backgroundColor: "#FFF1A2",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  targetBadge: {
    position: "absolute", zIndex: 20, flexDirection: "row", gap: 14,
    alignItems: "center", justifyContent: "center", borderRadius: 18,
    backgroundColor: "#FFFCF0", borderWidth: 2, borderColor: "#F3E3B9",
  },
  targetLetter: { fontFamily: fonts.urdu, color: "#745933", textAlign: "center" },
  targetPips: { flexDirection: "row", gap: 5 },
  targetPip: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#E6DCC3" },
  targetPipFilled: { backgroundColor: "#6AAF99" },
  introTarget: {
    position: "absolute",
    zIndex: 70,
    alignItems: "center",
  },
  introLetterCard: {
    alignItems: "center", justifyContent: "center", borderRadius: 28,
    backgroundColor: "#FFFCF0", borderWidth: 3, borderColor: "#F3E3B9",
    shadowColor: "#36576B", shadowOffset: {width:0,height:5}, shadowOpacity:0.12, shadowRadius:10,
  },
  introLetter: {fontFamily:fonts.urdu,color:"#745933",textAlign:"center"},
  balloonLane: {
    position: "absolute",
    zIndex: 10,
    alignItems: "center",
  },
  balloonTap: {
    alignItems: "center",
  },
  balloonShadow: {
    position: "absolute",
    opacity: 0.25,
    transform: [{ translateY: 5 }],
  },
  balloonBody: {
    overflow: "hidden",
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#3E5160",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 7,
    elevation: 5,
  },
  balloonLetter: {
    zIndex: 2,
    fontFamily: fonts.urdu,
    color: "#FFFFFF",
    textAlign: "center",
    textShadowColor: "#4B365566",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
    marginTop: -5,
  },
  balloonNeck: {
    marginTop: -4,
  },
  balloonTie: {
    marginTop: -1,
  },
  balloonString: {
    width: 2,
    backgroundColor: "#647D7D88",
    borderRadius: 2,
  },
  goldenObjectLane: {
    position: "absolute",
    zIndex: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  goldenObjectTap: {
    alignItems: "center",
    justifyContent: "center",
  },
  goldenObjectGlow: {
    position: "absolute",
    backgroundColor: "#FFC82E2E",
    borderWidth: 2,
    borderColor: "#D99A1654",
  },
  goldenObjectIcon: {
    position: "absolute",
  },
  goldDot: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 7,
    backgroundColor: "#E7A20B",
  },
  goldDotOne: { left: "7%", top: "18%" },
  goldDotTwo: { right: "4%", top: "31%", transform: [{ scale: 0.7 }] },
  goldDotThree: { left: "17%", bottom: "6%", transform: [{ scale: 0.5 }] },
  wrongMark: {
    position: "absolute",
    right: -2,
    top: -3,
    borderRadius: 999,
    backgroundColor: "#FFF5F7",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#713342",
    shadowOpacity: 0.16,
    shadowRadius: 3,
  },
  burstRing: {
    position: "absolute",
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },
  objectFocusLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 90,
  },
  objectFocusBackdrop: {
    backgroundColor: "#173F52",
  },
  objectFocusItem: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  objectFocusGlow: {
    position: "absolute",
    width: "136%",
    height: "136%",
    borderRadius: 999,
    backgroundColor: "#FFC72E24",
    borderWidth: 2,
    borderColor: "#D999133D",
  },
  focusGoldDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 6,
    backgroundColor: "#E5A008",
  },
  focusGoldDotOne: { left: -9, top: 5 },
  focusGoldDotTwo: { right: -12, top: 16, transform: [{ scale: 0.75 }] },
  focusGoldDotThree: { right: 1, bottom: -10, transform: [{ scale: 0.55 }] },
  objectFocusWordWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  objectFocusLetterChip: {
    minWidth: 39,
    height: 39,
    paddingHorizontal: 9,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFD33F",
    borderWidth: 2,
    borderColor: "#BA7508",
  },
  objectFocusLetter: {
    fontFamily: fonts.urdu,
    color: "#704108",
    lineHeight: 34,
    textAlign: "center",
  },
  objectFocusWord: {
    fontFamily: fonts.urdu,
    color: "#FFD65A",
    textAlign: "center",
    textShadowColor: "#5C3508",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  flyingLetter: {
    position: "absolute",
    zIndex: 70,
    backgroundColor: "#FFF7C8",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C6220",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 6,
    elevation: 8,
  },
  completeScrim: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#2D697C52",
  },
  completeCard: {
    width: "100%",
    alignItems: "center",
    borderRadius: 30,
    backgroundColor: "#FFFEF7F5",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#244C5A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 10,
  },
  completeStar: {
    width: 57,
    height: 57,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4B836",
    borderWidth: 4,
    borderColor: "#FFE69A",
    marginTop: -42,
  },
  completeTitle: {
    fontFamily: fonts.urdu,
    color: "#376C80",
    textAlign: "center",
    marginTop: 1,
  },
  completeLetters: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
    marginTop: -4,
  },
  completeLetter: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF0A7",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  completeActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 13,
  },
  completeAction: {
    width: 54,
    height: 48,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#31596A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 4,
  },
});
