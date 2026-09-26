import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { useApp } from "../context/AppContext";
import {
  animalActivityLayout,
  littleAnimals,
  nextAnimal,
} from "../data/little-animals";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton, ToyButton } from "./LessonControls";

const images: Record<string, number> = {
  parrot: require("../assets/little-animals/parrot.png"),
  peacock: require("../assets/little-animals/peacock.png"),
  duck: require("../assets/little-animals/duck.png"),
  sparrow: require("../assets/little-animals/sparrow.png"),
  elephant: require("../assets/little-animals/elephant.png"),
  rabbit: require("../assets/little-animals/rabbit.png"),
  cat: require("../assets/little-animals/cat.png"),
  lion: require("../assets/little-animals/lion.png"),
  goat: require("../assets/little-animals/goat.png"),
};

export default function LittleAnimalsActivity() {
  const { progress, updateProgress } = useApp();
  const { width, height } = useActivitySize();
  const l = animalActivityLayout(width, height);
  const [index, setIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [audioMessage, setAudioMessage] = useState("");
  const visited = useRef(new Set([0]));
  const rewardSaved = useRef(false);
  const audioRun = useRef(0);
  const pulse = useRef(new Animated.Value(1)).current;
  const item = littleAnimals[index];
  const stop = () => {
    audioRun.current += 1;
    void Speech.stop().catch(() => {});
    setSpeaking(false);
  };
  useEffect(() => {
    stop();
    setAudioMessage("");
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    return () => {
      audioRun.current += 1;
      void Speech.stop().catch(() => {});
      subscription.remove();
    };
  }, [index, progress.sound]);
  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(1);
    if (progress.motion) {
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.96,
          duration: 70,
          useNativeDriver: true,
        }),
        Animated.spring(pulse, {
          toValue: 1,
          speed: 18,
          bounciness: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
    return () => pulse.stopAnimation();
  }, [index, progress.motion, pulse]);

  const select = (next: number) => {
    stop();
    setAudioMessage("");
    setIndex(next);
    visited.current.add(next);
    if (visited.current.size === littleAnimals.length && !rewardSaved.current) {
      rewardSaved.current = true;
      updateProgress(finishActivity(progress, "lesson-animals", 3));
    }
  };
  const listen = async () => {
    if (speaking) {
      stop();
      return;
    }
    if (!progress.sound) {
      setAudioMessage("آواز بند ہے");
      return;
    }
    stop();
    const run = audioRun.current;
    setAudioMessage("");
    try {
      await Speech.stop();
      const voices = await Speech.getAvailableVoicesAsync();
      if (run !== audioRun.current) return;
      const voice = voices.find((v) => /^ur([-_]|$)/i.test(v.language));
      if (!voice) {
        setAudioMessage("اردو آواز دستیاب نہیں");
        return;
      }
      setSpeaking(true);
      const done = () => {
        if (run === audioRun.current) setSpeaking(false);
      };
      Speech.speak(item.urdu, {
        language: voice.language,
        voice: voice.identifier,
        rate: 0.72,
        pitch: 1,
        onDone: done,
        onStopped: done,
        onError: () => {
          if (run === audioRun.current) {
            setSpeaking(false);
            setAudioMessage("دوبارہ کوشش کریں");
          }
        },
      });
    } catch {
      if (run === audioRun.current) {
        setSpeaking(false);
        setAudioMessage("اردو آواز دستیاب نہیں");
      }
    }
  };

  return (
    <View testID="little-animals-board" style={s.root}>
      <CalmLearningBackground tone="animals" />
      <LessonExitButton
        size={l.compact ? 44 : 60}
        inset={l.edge}
        onBeforeExit={stop}
        testID="animals-exit"
      />
      <View
        style={{
          width: l.contentWidth,
          height: l.contentHeight,
          paddingTop: l.topInset,
        }}
      >
        <View
          style={[
            s.body,
            { height: l.bodyHeight, gap: l.gap, marginTop: l.gap },
          ]}
        >
          <View
            style={{
              width: l.guideWidth,
              height: l.bodyHeight,
              justifyContent: "flex-end",
              paddingBottom: l.buttonHeight * 0.2 + l.gap,
            }}
          >
            <View
              pointerEvents="none"
              style={[
                s.mascotShadow,
                {
                  bottom: l.buttonHeight * 0.2 + l.gap - (l.compact ? 3 : 5),
                  left: l.guideWidth * 0.12,
                  width: l.guideWidth * 0.72,
                  height: l.compact ? 9 : 15,
                },
              ]}
            />
            <Image
              testID="animal-guide-bear"
              source={require("../assets/little-animals/guide-bear-explorer-v2.png")}
              accessible
              accessibilityLabel="Bhalu the wildlife explorer"
              resizeMode="contain"
              style={{
                width: l.guideWidth * 1.24,
                marginLeft: -l.guideWidth * 0.12,
                height: Math.min(l.bodyHeight * 0.98, l.guideWidth * 1.75),
              }}
            />
          </View>
          <View style={{ width: l.mainWidth, gap: l.gap }}>
            <Animated.View
              testID="animal-main-card"
              style={[
                s.hero,
                {
                  height: l.cardHeight,
                  borderRadius: l.compact ? 26 : 44,
                  transform: [{ scale: pulse }],
                },
              ]}
            >
              <Image
                testID="animal-main-image"
                source={images[item.id]}
                accessible
                accessibilityLabel={item.urdu}
                resizeMode="contain"
                style={{
                  width: "88%",
                  flex: 1,
                  minHeight: 0,
                  marginTop: l.compact ? 9 : 20,
                }}
              />
              {!!audioMessage && (
                <Text
                  testID="animal-audio-status"
                  accessibilityLiveRegion="polite"
                  style={[
                    s.urdu,
                    {
                      fontSize: l.compact ? 14 : 19,
                      lineHeight: l.compact ? 24 : 30,
                      color: "#32563D",
                    },
                  ]}
                >
                  {audioMessage}
                </Text>
              )}
              <Text
                testID="animal-name"
                accessibilityLiveRegion="polite"
                style={[
                  s.urdu,
                  s.name,
                  {
                    fontSize: l.compact ? 38 : 68,
                    lineHeight: l.compact ? 60 : 106,
                  },
                ]}
              >
                {item.urdu}
              </Text>
            </Animated.View>
            <View style={[s.actions, { gap: l.gap }]}>
              <ToyButton
                testID="animal-listen"
                label={speaking ? "آواز روکیں" : `${item.urdu} کا نام سنیں`}
                icon={speaking ? "stop" : "volume-high"}
                caption={speaking ? "Stop" : "Listen"}
                onPress={listen}
                width={(l.mainWidth - l.gap) / 2}
                height={l.buttonHeight}
              />
              <ToyButton
                testID="animal-next"
                label="اگلا جانور یا پرندہ"
                icon="arrow-forward"
                caption="Next"
                color="green"
                onPress={() => select(nextAnimal(index))}
                width={(l.mainWidth - l.gap) / 2}
                height={l.buttonHeight}
              />
            </View>
          </View>
          <ScrollView
            testID="animal-menu"
            style={[
              s.menuViewport,
              { width: l.menuWidth, height: l.menuHeight },
            ]}
            contentContainerStyle={[s.menu, { gap: l.menuGap }]}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {littleAnimals.map((animal, n) => (
              <Pressable
                key={animal.id}
                testID={`animal-card-${animal.id}`}
                accessibilityRole="button"
                accessibilityLabel={animal.urdu}
                accessibilityState={{ selected: index === n }}
                onPress={() => select(n)}
                style={({ pressed }) => [
                  s.menuCard,
                  {
                    width: l.tileWidth,
                    height: l.tileHeight,
                    justifyContent: "center",
                    borderRadius: l.compact ? 17 : 25,
                    borderColor: index === n ? "#87C854" : "#FFFFFF",
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
              >
                <Image
                  source={images[animal.id]}
                  accessible={false}
                  resizeMode="contain"
                  style={{
                    width: Math.min(l.tileWidth * 0.28, l.tileHeight - 10),
                    height: "82%",
                    marginLeft: l.compact ? 5 : 10,
                  }}
                />
                <Text
                  style={[
                    s.urdu,
                    s.menuName,
                    {
                      fontSize: l.compact ? 20 : 26,
                      lineHeight: l.compact ? 32 : 42,
                    },
                  ]}
                >
                  {animal.urdu}
                </Text>
                {index === n && <View style={s.selectedDot} />}
              </Pressable>
            ))}
          </ScrollView>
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
    backgroundColor: "#F3F9E9",
    direction: "ltr",
  },
  urdu: { fontFamily: fonts.urdu, writingDirection: "rtl" },
  body: { flexDirection: "row", alignItems: "center" },
  hero: {
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    borderColor: "#FFF3D7",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#6A8650",
    shadowOpacity: 0.13,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 4,
  },
  name: { color: "#623B20", textAlign: "center" },
  actions: { flexDirection: "row" },
  mascotShadow: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "#315D2938",
    transform: [{ scaleX: 1.16 }],
  },
  menuViewport: { overflow: "hidden" },
  menu: { alignItems: "center", paddingBottom: 2 },
  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    shadowColor: "#739350",
    shadowOpacity: 0.12,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  menuName: { flex: 1, textAlign: "center", color: "#64452F", lineHeight: 48 },
  selectedDot: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#76B849",
  },
});
