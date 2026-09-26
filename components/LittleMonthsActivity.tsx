import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { useApp } from "../context/AppContext";
import { littleMonths, monthsActivityLayout } from "../data/little-months";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import { Icon } from "./ui";

const images: Record<string, number> = {
  january: require("../assets/little-months/january.png"),
  february: require("../assets/little-months/february.png"),
  march: require("../assets/little-months/march.png"),
  april: require("../assets/little-months/april.png"),
  may: require("../assets/little-months/may.png"),
  june: require("../assets/little-months/june.png"),
  july: require("../assets/little-months/july.png"),
  august: require("../assets/little-months/august.png"),
  september: require("../assets/little-months/september.png"),
  october: require("../assets/little-months/october.png"),
  november: require("../assets/little-months/november.png"),
  december: require("../assets/little-months/december.png"),
};

export default function LittleMonthsActivity() {
  const { progress, updateProgress } = useApp();
  const { width, height } = useActivitySize();
  const l = monthsActivityLayout(width, height);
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
    if (visited.current.size === littleMonths.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-months", 3));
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
      Speech.speak(littleMonths[index].urdu, {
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
    <View testID="little-months-board" style={s.root}>
      <CalmLearningBackground tone="months" />
      <LessonExitButton
        size={l.homeSize}
        inset={l.edge}
        onBeforeExit={stop}
        testID="months-exit"
      />
      <View
        style={[
          s.body,
          { width: l.contentWidth, height: l.contentHeight, gap: l.gap },
        ]}
      >
        <View
          style={[
            s.character,
            { width: l.mascotWidth, height: l.contentHeight },
          ]}
        >
          <Image
            testID="months-bhalu"
            source={require("../assets/little-letters/guide-bear.png")}
            accessibilityLabel="بھالو"
            accessible
            resizeMode="contain"
            style={{ width: l.mascotSize, height: l.mascotSize }}
          />
        </View>
        <View
          testID="months-menu"
          style={[
            s.grid,
            { width: l.menuWidth, height: l.menuHeight, gap: l.gap },
          ]}
        >
          {littleMonths.map((part, index) => (
            <Pressable
              key={part.id}
              testID={`month-card-${part.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${part.urdu} کا نام سنیں`}
              accessibilityState={{ selected: selected === index }}
              onPress={() => void select(index)}
              style={({ pressed }) => [
                s.card,
                {
                  width: l.tileWidth,
                  height: l.tileHeight,
                  padding: l.cardPadding,
                  borderRadius: l.compact ? 14 : 22,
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
                    borderRadius: l.compact ? 9 : 15,
                  },
                ]}
              >
                <Image
                  source={images[part.id]}
                  accessible={false}
                  resizeMode="contain"
                  style={{ width: "90%", height: "90%", borderRadius: 8 }}
                />
                {selected === index && !!audioMessage && (
                  <Text
                    testID="month-audio-status"
                    accessibilityLiveRegion="polite"
                    style={[s.status, { fontSize: l.compact ? 12 : 16 }]}
                  >
                    {audioMessage}
                  </Text>
                )}
              </View>
              <View style={[s.caption, { height: l.captionHeight }]}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={[
                    s.word,
                    {
                      fontSize: l.fontSize,
                      lineHeight: l.captionHeight,
                    },
                  ]}
                >
                  {part.urdu}
                </Text>
                <View
                  accessible={false}
                  style={[
                    s.speaker,
                    {
                      width: l.speakerSize,
                      height: l.speakerSize,
                      ...(l.tileWidth < 115
                        ? {
                            position: "absolute" as const,
                            right: 0,
                            bottom: l.captionHeight + 6,
                          }
                        : {}),
                      backgroundColor:
                        speaking === index ? "#5E9A55" : "#EDF6E8",
                    },
                  ]}
                >
                  <Icon
                    name={speaking === index ? "stop" : "volume-high"}
                    size={l.compact ? 14 : 19}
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
    ...(Platform.OS !== "web" ? { direction: "ltr" as const } : {}),
  },
  body: { flexDirection: "row", alignItems: "center" },
  character: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "flex-start",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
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
