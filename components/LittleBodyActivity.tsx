import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { useApp } from "../context/AppContext";
import { littleBody, bodyActivityLayout } from "../data/little-body";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import { Icon } from "./ui";

const images: Record<string, number> = {
  head: require("../assets/little-body/head.png"),
  eye: require("../assets/little-body/eye.png"),
  ear: require("../assets/little-body/ear.png"),
  nose: require("../assets/little-body/nose.png"),
  mouth: require("../assets/little-body/mouth.png"),
  hand: require("../assets/little-body/hand.png"),
  leg: require("../assets/little-body/leg.png"),
  foot: require("../assets/little-body/foot.png"),
};

export default function LittleBodyActivity() {
  const { progress, updateProgress } = useApp();
  const { width, height } = useActivitySize();
  const l = bodyActivityLayout(width, height);
  const [selected, setSelected] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const audioRun = useRef(0);
  const visited = useRef(new Set<number>());
  const saved = useRef(false);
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

  const select = async (index: number) => {
    const wasSpeaking = speaking === index;
    stop();
    setSelected(index);
    setAudioMessage("");
    visited.current.add(index);
    if (visited.current.size === littleBody.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-body", 3));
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
      Speech.speak(littleBody[index].urdu, {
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
    <View testID="little-body-board" style={s.root}>
      <CalmLearningBackground tone="body" />
      <LessonExitButton
        size={l.homeSize}
        inset={l.edge}
        onBeforeExit={stop}
        testID="body-exit"
      />
      <View
        style={[
          s.body,
          { width: l.contentWidth, height: l.contentHeight, gap: l.gap },
        ]}
      >
        <View
          style={[s.character, { width: l.boyWidth, height: l.contentHeight }]}
        >
          <Image
            testID="body-boy"
            source={require("../assets/little-body/boy.png")}
            accessibilityLabel="لڑکا"
            accessible
            resizeMode="contain"
            style={{ width: l.boySize, height: l.boySize }}
          />
        </View>
        <View
          testID="body-menu"
          style={[
            s.grid,
            { width: l.menuWidth, height: l.menuHeight, gap: l.gap },
          ]}
        >
          {littleBody.map((part, index) => (
            <Pressable
              key={part.id}
              testID={`body-card-${part.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${part.urdu} کا نام سنیں`}
              accessibilityState={{ selected: selected === index }}
              onPress={() => void select(index)}
              style={({ pressed }) => [
                s.card,
                {
                  width: l.tileWidth,
                  height: l.tileHeight,
                  padding: l.compact ? 6 : 10,
                  borderRadius: l.compact ? 18 : 26,
                  borderColor: selected === index ? "#72AC63" : "#FFFFFF",
                  opacity: pressed ? 0.86 : 1,
                  transform: [{ scale: pressed && progress.motion ? 0.96 : 1 }],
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
                  style={{ width: "94%", height: "94%" }}
                />
                {selected === index && !!audioMessage && (
                  <Text
                    testID="body-audio-status"
                    accessibilityLiveRegion="polite"
                    style={[s.status, { fontSize: l.compact ? 12 : 16 }]}
                  >
                    {audioMessage}
                  </Text>
                )}
              </View>
              <View style={[s.caption, { height: l.fontSize * 1.6 }]}>
                <Text
                  style={[
                    s.word,
                    { fontSize: l.fontSize, lineHeight: l.fontSize * 1.6 },
                  ]}
                >
                  {part.urdu}
                </Text>
                <View
                  accessible={false}
                  style={[
                    s.speaker,
                    {
                      width: l.compact ? 26 : 36,
                      height: l.compact ? 26 : 36,
                      backgroundColor:
                        speaking === index ? "#5E9A55" : "#EDF6E8",
                    },
                  ]}
                >
                  <Icon
                    name={speaking === index ? "stop" : "volume-high"}
                    size={l.compact ? 17 : 23}
                    color={speaking === index ? "#FFFFFF" : "#588159"}
                  />
                </View>
              </View>
            </Pressable>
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
    direction: "ltr",
  },
  body: { flexDirection: "row", alignItems: "center" },
  character: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    shadowColor: "#80613E",
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  art: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  caption: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 3 },
  word: {
    flex: 1,
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    textAlign: "center",
    color: "#28443B",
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
