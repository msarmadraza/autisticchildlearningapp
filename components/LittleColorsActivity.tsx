import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { useApp } from "../context/AppContext";
import {
  colorActivityLayout,
  littleColors,
  LittleColor,
} from "../data/little-colors";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import { Icon } from "./ui";

const objectImages: Record<LittleColor["id"], number> = {
  red: require("../assets/little-colors/object-red-v2.png"),
  yellow: require("../assets/little-colors/object-yellow-v2.png"),
  purple: require("../assets/little-colors/object-purple-v2.png"),
  pink: require("../assets/little-colors/object-pink-v2.png"),
  orange: require("../assets/little-colors/object-orange-v2.png"),
  green: require("../assets/little-colors/object-green-v2.png"),
  blue: require("../assets/little-colors/object-blue-v2.png"),
  brown: require("../assets/little-colors/object-brown-v2.png"),
};

const artTints: Record<LittleColor["id"], string> = {
  red: "#FFF0F1",
  yellow: "#FFF8DD",
  purple: "#F5EDFF",
  pink: "#FFF0F7",
  orange: "#FFF3E2",
  green: "#EDF8E8",
  blue: "#EAF3FF",
  brown: "#F7EEE8",
};

function ColourCard({
  item,
  width,
  height,
  compact,
  radius,
  artRadius,
  padding,
  fontSize,
  speakerSize,
  selected,
  speaking,
  audioMessage,
  motion,
  onSelect,
}: {
  item: LittleColor;
  width: number;
  height: number;
  compact: boolean;
  radius: number;
  artRadius: number;
  padding: number;
  fontSize: number;
  speakerSize: number;
  selected: boolean;
  speaking: boolean;
  audioMessage: string;
  motion: boolean;
  onSelect: () => void;
}) {
  const response = useRef(new Animated.Value(1)).current;

  useEffect(() => () => response.stopAnimation(), [response]);

  const activate = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    onSelect();
    response.stopAnimation();
    response.setValue(1);
    if (motion) {
      Animated.sequence([
        Animated.timing(response, {
          toValue: 1.04,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(response, {
          toValue: 1,
          speed: 20,
          bounciness: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  return (
    <Animated.View
      style={{
        width,
        height,
        zIndex: selected ? 2 : 1,
        transform: [{ scale: response }],
      }}
    >
      <Pressable
        testID={`color-card-${item.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${item.urdu}, ${item.roman}, ${item.english}. Tap to hear the colour.`}
        accessibilityState={{ selected }}
        onPress={activate}
        style={({ pressed }) => [
          s.card,
          {
            width,
            height,
            padding,
            borderRadius: radius,
            backgroundColor: item.accent,
            borderColor: item.accent,
            borderWidth: selected ? 4 : 3,
            opacity: pressed ? 0.86 : 1,
            transform: [{ translateY: selected ? -2 : 0 }],
          },
        ]}
      >
        <View
          style={[
            s.art,
            {
              borderRadius: artRadius,
              backgroundColor: artTints[item.id],
            },
          ]}
        >
          <Image
            source={objectImages[item.id]}
            accessible={false}
            resizeMode="contain"
            style={s.objectImage}
          />
          {selected && !!audioMessage && (
            <Text
              testID="color-audio-status"
              accessibilityLiveRegion="polite"
              style={[s.status, { fontSize: compact ? 11 : 15 }]}
            >
              {audioMessage}
            </Text>
          )}
        </View>
        <View style={[s.caption, { height: fontSize * 1.62 }]}>
          <Text
            style={[
              s.word,
              { fontSize, lineHeight: fontSize * 1.62, color: "#FFFFFF" },
            ]}
          >
            {item.urdu}
          </Text>
          <View
            accessible={false}
            style={[
              s.speaker,
              {
                width: speakerSize,
                height: speakerSize,
                backgroundColor: speaking ? "#FFFFFF52" : "#FFFFFF2E",
              },
            ]}
          >
            <Icon
              name={speaking ? "stop" : "volume-high"}
              size={speakerSize * 0.6}
              color="#FFFFFF"
            />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function LittleColorsActivity() {
  const { progress, updateProgress } = useApp();
  const { width, height } = useActivitySize();
  const layout = colorActivityLayout(width, height);
  const [selected, setSelected] = useState<LittleColor["id"] | null>(null);
  const [speaking, setSpeaking] = useState<LittleColor["id"] | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const audioRun = useRef(0);
  const visited = useRef(new Set<LittleColor["id"]>());
  const saved = useRef(false);
  const selectedItem = littleColors.find((item) => item.id === selected);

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

  const select = async (item: LittleColor) => {
    const wasSpeaking = speaking === item.id;
    stop();
    setSelected(item.id);
    setAudioMessage("");
    visited.current.add(item.id);
    if (visited.current.size === littleColors.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-colors", 3));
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
      const voice = voices.find((candidate) =>
        /^ur([-_]|$)/i.test(candidate.language),
      );
      if (!voice) {
        setAudioMessage("اردو آواز دستیاب نہیں");
        return;
      }
      setSpeaking(item.id);
      const done = () => {
        if (run === audioRun.current) setSpeaking(null);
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
    <View testID="little-colors-board" style={s.root}>
      <CalmLearningBackground tone="colors" />
      <LessonExitButton
        size={layout.homeSize}
        inset={layout.edge}
        onBeforeExit={stop}
        testID="colors-exit"
      />
      <View
        style={[
          s.scene,
          {
            width: layout.sceneWidth,
            height: layout.sceneHeight,
            gap: layout.gap,
            transform: [
              { translateX: -layout.sceneShift },
              { translateY: -layout.sceneLift },
            ],
          },
        ]}
      >
        <View
          testID="color-guide"
          style={[
            s.guide,
            { width: layout.guideWidth, height: layout.sceneHeight },
          ]}
        >
          <View
            pointerEvents="none"
            style={[
              s.mascotShadow,
              {
                width: layout.guideWidth * 0.58,
                height: layout.short ? 9 : 15,
                bottom: layout.short ? 2 : 5,
              },
            ]}
          />
          <Image
            testID="color-guide-bear"
            source={require("../assets/little-colors/guide-bear-artist-v2.png")}
            accessible
            accessibilityLabel="Bhalu the little artist is presenting the colours"
            resizeMode="contain"
            style={{
              width: layout.guideWidth * 1.175,
              height: layout.mascotHeight,
              zIndex: 1,
              transform: [
                { translateX: -layout.mascotShift },
                { translateY: -layout.mascotLift },
              ],
            }}
          />
        </View>
        <View
          testID="color-card-grid"
          accessibilityLabel="Eight colour cards in four columns and two rows"
          style={{
            width: layout.gridWidth,
            height: layout.gridHeight,
            gap: layout.gap,
          }}
        >
          {[littleColors.slice(0, 4), littleColors.slice(4, 8)].map(
            (row, rowIndex) => (
              <View key={rowIndex} style={[s.row, { gap: layout.gap }]}>
                {row.map((item) => (
                  <ColourCard
                    key={item.id}
                    item={item}
                    width={layout.tileWidth}
                    height={layout.tileHeight}
                    compact={layout.short}
                    radius={layout.cardRadius}
                    artRadius={layout.artRadius}
                    padding={layout.cardPadding}
                    fontSize={layout.fontSize}
                    speakerSize={layout.speakerSize}
                    selected={selected === item.id}
                    speaking={speaking === item.id}
                    audioMessage={selected === item.id ? audioMessage : ""}
                    motion={progress.motion}
                    onSelect={() => void select(item)}
                  />
                ))}
              </View>
            ),
          )}
        </View>
      </View>
      <View
        testID="color-response"
        accessibilityLiveRegion="polite"
        accessibilityLabel={
          audioMessage ||
          (selectedItem
            ? `${selectedItem.urdu}, ${selectedItem.roman}, ${selectedItem.english}`
            : "Choose a colour")
        }
        style={s.hiddenStatus}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7E3C8",
  },
  scene: { flexDirection: "row", alignItems: "center" },
  guide: {
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "visible",
  },
  mascotShadow: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "#79593A30",
    transform: [{ scaleX: 1.18 }],
  },
  row: { flexDirection: "row", alignItems: "center" },
  card: {
    shadowColor: "#80613E",
    shadowOpacity: 0.18,
    shadowRadius: 6,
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
  objectImage: { width: "88%", height: "88%" },
  caption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 3,
  },
  word: {
    flex: 1,
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    textAlign: "center",
    textShadowColor: "#00000024",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
  hiddenStatus: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
  },
});
