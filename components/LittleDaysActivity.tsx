import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { useApp } from "../context/AppContext";
import {
  dayCardFrame,
  littleDays,
  daysActivityLayout,
} from "../data/little-days";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import Mascot from "./Mascot";
import { Icon } from "./ui";

const images: Record<string, number> = {
  monday: require("../assets/little-days/monday.png"),
  tuesday: require("../assets/little-days/tuesday.png"),
  wednesday: require("../assets/little-days/wednesday.png"),
  thursday: require("../assets/little-days/thursday.png"),
  friday: require("../assets/little-days/friday.png"),
  saturday: require("../assets/little-days/saturday.png"),
  sunday: require("../assets/little-days/sunday.png"),
};

export default function LittleDaysActivity() {
  const { progress, updateProgress } = useApp();
  const { width, height } = useActivitySize();
  const l = daysActivityLayout(width, height);
  const [selected, setSelected] = useState(0);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const audioRun = useRef(0);
  const visited = useRef(new Set<number>());
  const saved = useRef(false);
  const cardMotion = useRef(
    littleDays.map((_, index) => {
      const frame = dayCardFrame(l, index, 0);
      return {
        left: new Animated.Value(frame.left),
        top: new Animated.Value(frame.top),
        width: new Animated.Value(frame.width),
        height: new Animated.Value(frame.height),
        focus: new Animated.Value(index === 0 ? 1 : 0),
      };
    }),
  ).current;
  const stop = useCallback(() => {
    audioRun.current += 1;
    setSpeaking(null);
    void Speech.stop().catch(() => {});
  }, []);

  useEffect(() => {
    stop();
    setAudioMessage("");
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    return () => {
      audioRun.current += 1;
      void Speech.stop().catch(() => {});
      listener.remove();
    };
  }, [progress.sound, stop]);
  useEffect(() => {
    if (height > width) stop();
  }, [height, width, stop]);

  useEffect(() => {
    const animations: Animated.CompositeAnimation[] = [];
    littleDays.forEach((_, index) => {
      const frame = dayCardFrame(l, index, selected);
      const motion = cardMotion[index];
      if (!progress.motion) {
        motion.left.setValue(frame.left);
        motion.top.setValue(frame.top);
        motion.width.setValue(frame.width);
        motion.height.setValue(frame.height);
        motion.focus.setValue(index === selected ? 1 : 0);
        return;
      }
      const spring = (value: Animated.Value, toValue: number) =>
        Animated.spring(value, {
          toValue,
          damping: 20,
          stiffness: 175,
          mass: 0.8,
          useNativeDriver: false,
        });
      animations.push(
        spring(motion.left, frame.left),
        spring(motion.top, frame.top),
        spring(motion.width, frame.width),
        spring(motion.height, frame.height),
        Animated.timing(motion.focus, {
          toValue: index === selected ? 1 : 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      );
    });
    const group = Animated.parallel(animations);
    group.start();
    return () => group.stop();
  }, [
    cardMotion,
    l.boardHeight,
    l.boardWidth,
    l.compactCardHeight,
    l.compactCardWidth,
    l.gap,
    l.heroHeight,
    l.heroWidth,
    progress.motion,
    selected,
  ]);

  const select = async (index: number) => {
    const wasSpeaking = speaking === index;
    stop();
    setSelected(index);
    setAudioMessage("");
    visited.current.add(index);
    if (visited.current.size === littleDays.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-days", 3));
    }
    if (wasSpeaking) return;
    if (!progress.sound) {
      setAudioMessage("آواز بند ہے");
      return;
    }
    const run = audioRun.current;
    try {
      await Speech.stop();
      if (run !== audioRun.current) return;
      const voices = await Speech.getAvailableVoicesAsync();
      if (run !== audioRun.current) return;
      const voice = voices.find((v) => /^ur([-_]|$)/i.test(v.language));
      if (!voice) {
        setAudioMessage("اردو آواز دستیاب نہیں");
        return;
      }
      setSpeaking(index);
      const done = () => {
        if (run === audioRun.current) setSpeaking(null);
      };
      Speech.speak(littleDays[index].urdu, {
        language: voice.language,
        voice: voice.identifier,
        rate: 0.72,
        pitch: 1,
        onDone: done,
        onStopped: done,
        onError: () => {
          if (run === audioRun.current) {
            setSpeaking(null);
            setAudioMessage("دوبارہ کوشش کریں");
          }
        },
      });
    } catch {
      if (run === audioRun.current) {
        setSpeaking(null);
        setAudioMessage("اردو آواز دستیاب نہیں");
      }
    }
  };

  return (
    <View testID="little-days-board" style={s.root}>
      <CalmLearningBackground tone="days" />
      <LessonExitButton
        size={l.homeSize}
        inset={l.edge}
        onBeforeExit={stop}
        testID="days-exit"
      />
      <View
        style={[
          s.composition,
          { width: l.contentWidth, height: l.compositionHeight },
        ]}
      >
        <View
          testID="days-bhalu"
          pointerEvents="none"
          style={[
            s.guide,
            {
              width: l.guideSize,
              height: l.guideSize,
              left: Math.max(
                -l.guideSize * 0.04,
                (l.mascotZoneWidth - l.guideSize) / 2,
              ),
              bottom: 0,
            },
          ]}
        >
          <Mascot mood="curious" size={l.guideSize} />
        </View>
        <View
          testID="days-menu"
          style={[
            s.board,
            {
              width: l.boardWidth,
              height: l.boardHeight,
              left: l.boardLeft,
              top: l.boardTop,
            },
          ]}
        >
          {littleDays.map((part, index) => (
            <Animated.View
              key={part.id}
              style={[
                s.cardSlot,
                {
                  left: cardMotion[index].left,
                  top: cardMotion[index].top,
                  width: cardMotion[index].width,
                  height: cardMotion[index].height,
                  zIndex: selected === index ? 3 : 1,
                  borderColor: cardMotion[index].focus.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["#FFFFFF", "#7FC8F4"],
                  }),
                  shadowOpacity: cardMotion[index].focus.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.14, 0.24],
                  }),
                },
              ]}
            >
              <Pressable
                testID={`day-card-${part.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${part.urdu} کا نام سنیں`}
                accessibilityState={{ selected: selected === index }}
                onPress={() => void select(index)}
                style={({ pressed }) => [
                  s.card,
                  {
                    padding: l.compact ? 5 : 8,
                    opacity: pressed ? 0.86 : 1,
                    transform: [
                      { scale: pressed && progress.motion ? 0.96 : 1 },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    s.art,
                    {
                      backgroundColor: part.tint,
                      borderRadius: l.compact ? 12 : 18,
                    },
                  ]}
                >
                  <Image
                    source={images[part.id]}
                    accessible={false}
                    resizeMode="contain"
                    style={{ width: "82%", height: "82%", borderRadius: 12 }}
                  />
                  {selected === index && !!audioMessage && (
                    <Text
                      testID="day-audio-status"
                      accessibilityLiveRegion="polite"
                      style={[s.status, { fontSize: l.compact ? 11 : 14 }]}
                    >
                      {audioMessage}
                    </Text>
                  )}
                </View>
                <Animated.View
                  style={[
                    s.caption,
                    {
                      height: cardMotion[index].focus.interpolate({
                        inputRange: [0, 1],
                        outputRange: [
                          l.compactCaptionHeight,
                          l.heroCaptionHeight,
                        ],
                      }),
                    },
                  ]}
                >
                  <Animated.Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                    style={[
                      s.word,
                      {
                        fontSize: cardMotion[index].focus.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            part.id === "thursday"
                              ? l.compactFontSize * 0.84
                              : l.compactFontSize,
                            part.id === "thursday"
                              ? l.heroFontSize * 0.88
                              : l.heroFontSize,
                          ],
                        }),
                        lineHeight: cardMotion[index].focus.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            l.compactCaptionHeight * 0.92,
                            l.heroCaptionHeight * 0.9,
                          ],
                        }),
                      },
                    ]}
                  >
                    {part.urdu}
                  </Animated.Text>
                  <Animated.View
                    accessible={false}
                    style={[
                      s.speaker,
                      {
                        width: cardMotion[index].focus.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            l.compact ? 24 : 30,
                            l.compact ? 38 : 48,
                          ],
                        }),
                        height: cardMotion[index].focus.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            l.compact ? 24 : 30,
                            l.compact ? 38 : 48,
                          ],
                        }),
                        backgroundColor:
                          speaking === index ? "#368DCF" : "#EAF6FF",
                      },
                    ]}
                  >
                    <Icon
                      name={speaking === index ? "stop" : "volume-high"}
                      size={selected === index ? (l.compact ? 21 : 27) : 17}
                      color={speaking === index ? "#FFFFFF" : "#347FB8"}
                    />
                  </Animated.View>
                </Animated.View>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9E5C4",
    ...(Platform.OS !== "web" ? { direction: "ltr" as const } : {}),
  },
  composition: { position: "relative" },
  board: { position: "absolute" },
  guide: { position: "absolute", zIndex: 8 },
  cardSlot: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    borderRadius: 26,
    shadowColor: "#80613E",
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 7 },
    elevation: 6,
  },
  card: {
    flex: 1,
    minHeight: 0,
    borderRadius: 23,
    overflow: "hidden",
  },
  art: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  caption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 4,
  },
  word: {
    flex: 1,
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    textAlign: "center",
    color: "#163D67",
  },
  speaker: { alignItems: "center", justifyContent: "center", borderRadius: 20 },
  status: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFFF2",
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    color: "#32563D",
    textAlign: "center",
    padding: 2,
  },
});
