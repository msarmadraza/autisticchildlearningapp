import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useApp } from "../context/AppContext";
import { littleColors, LittleColor } from "../data/little-colors";
import { finishActivity } from "../data/progress";
import { colorsAudioSources } from "../data/learn-audio-sources";
import { fonts } from "../theme";
import {
  getVocabularyGridLayout,
  VocabularyGridLayout,
} from "../theme/responsive-vocabulary";
import { responsiveConfig } from "../theme/responsive";
import ScreenStage from "./ScreenStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import { Icon } from "./ui";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";
import LessonCompletionCue, {
  useLessonCompletionCue,
} from "./LessonCompletionCue";

const objectImages: Record<LittleColor["id"], number> = {
  red: require("../assets/little-colors/object-red-v2.webp"),
  yellow: require("../assets/little-colors/object-yellow-v2.webp"),
  purple: require("../assets/little-colors/object-purple-v2.webp"),
  pink: require("../assets/little-colors/object-pink-v2.webp"),
  orange: require("../assets/little-colors/object-orange-v2.webp"),
  green: require("../assets/little-colors/object-green-v2.webp"),
  blue: require("../assets/little-colors/object-blue-v2.webp"),
  brown: require("../assets/little-colors/object-brown-v2.webp"),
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
  layout,
  selected,
  speaking,
  audioMessage,
  motion,
  onSelect,
}: {
  item: LittleColor;
  layout: VocabularyGridLayout;
  selected: boolean;
  speaking: boolean;
  audioMessage: string;
  motion: boolean;
  onSelect: () => void;
}) {
  const response = useRef(new Animated.Value(1)).current;
  const { tileWidth: width, tileHeight: height } = layout;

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
            padding: layout.padding,
            borderRadius: layout.cardRadius,
            backgroundColor: item.accent,
            borderColor: item.accent,
            borderWidth: layout.borderWidth + (selected ? 1 : 0),
            opacity: pressed ? 0.86 : 1,
            transform: [{ translateY: selected ? -2 : 0 }],
          },
        ]}
      >
        <View
          style={[
            s.art,
            {
              borderRadius: layout.artRadius,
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
              accessibilityLanguage="ur"
              maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
              style={[
                s.status,
                {
                  fontSize: layout.statusFontSize,
                  lineHeight: layout.statusLineHeight,
                },
              ]}
            >
              {audioMessage}
            </Text>
          )}
        </View>
        <View style={[s.caption, { gap: layout.gap / 2 }]}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLanguage="ur"
            maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
            style={[
              s.word,
              {
                fontSize: layout.fontSize,
                lineHeight: layout.lineHeight,
                color: "#FFFFFF",
              },
            ]}
          >
            {item.urdu}
          </Text>
          <View
            accessible={false}
            style={[
              s.speaker,
              {
                width: layout.speakerSize,
                height: layout.speakerSize,
                borderRadius: layout.speakerSize / 2,
                backgroundColor: speaking ? "#FFFFFF52" : "#FFFFFF2E",
              },
            ]}
          >
            <Icon
              name={speaking ? "stop" : "volume-high"}
              size={layout.iconSize}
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
  const [selected, setSelected] = useState<LittleColor["id"] | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const visited = useRef(new Set<LittleColor["id"]>());
  const saved = useRef(false);
  const completion = useLessonCompletionCue();
  const selectedItem = littleColors.find((item) => item.id === selected);
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(
    selected === null ? null : colorsAudioSources[selected],
    progress.sound,
  );
  const speaking = audioStatus.playing ? selected : null;
  useEffect(() => {
    setAudioMessage("");
  }, [progress.sound]);

  const select = (item: LittleColor) => {
    appAudio.play("card-select");
    completion.dismiss();
    const wasSpeaking = speaking === item.id;
    stop();
    setSelected(item.id);
    setAudioMessage("");
    visited.current.add(item.id);
    if (visited.current.size === littleColors.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-colors", 3));
      completion.show(progress.completed.includes("lesson-colors") ? 0 : 3);
    }
    if (wasSpeaking) return;
    if (!progress.sound) {
      setAudioMessage("آواز بند ہے");
      return;
    }
    if (selected === item.id) void replay();
  };

  return (
    <ScreenStage
      testID="little-colors-board"
      background={<CalmLearningBackground tone="colors" />}
      compose={(metrics) =>
        getVocabularyGridLayout(metrics, littleColors.length)
      }
      overlay={(layout, metrics) => (
        <>
          <LessonExitButton
            size={layout.exitSize}
            inset={layout.exitInset}
            layout={layout.exitButtonLayout}
            onBeforeExit={stop}
            testID="colors-exit"
          />
          <LessonCompletionCue
            label="Colours"
            starsAwarded={completion.starsAwarded}
            safeWidth={metrics.safeWidth}
            inset={layout.exitInset}
            exitSize={layout.exitSize}
          />
        </>
      )}
    >
      {(layout) => (
        <>
          <View
            style={[
              s.scene,
              {
                flexDirection: layout.stacked ? "column" : "row",
                gap: layout.sceneGap,
              },
            ]}
          >
            {layout.guideVisible && (
              <View
                testID="color-guide"
                style={[
                  s.guide,
                  { width: layout.guideWidth, height: layout.guideHeight },
                ]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    s.mascotShadow,
                    {
                      width: "58%",
                      height: responsiveConfig.shadow.mascotHeight,
                    },
                  ]}
                />
                <Image
                  testID="color-guide-bear"
                  source={require("../assets/little-colors/guide-bear-artist-v2.webp")}
                  accessible
                  accessibilityLabel="Bhalu the little artist is presenting the colours"
                  resizeMode="contain"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
            )}
            <ScrollView
              testID="color-card-grid"
              accessibilityLabel={`Eight colour cards in ${layout.columns} columns and ${layout.rows} rows`}
              style={{
                width: layout.gridWidth,
                height: layout.gridHeight,
                flexShrink: 0,
              }}
              contentContainerStyle={{
                gap: layout.gap,
                paddingBottom: layout.gap,
              }}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {Array.from({ length: layout.rows }, (_, rowIndex) => (
                <View key={rowIndex} style={[s.row, { gap: layout.gap }]}>
                  {littleColors
                    .slice(
                      rowIndex * layout.columns,
                      (rowIndex + 1) * layout.columns,
                    )
                    .map((item) => (
                      <ColourCard
                        key={item.id}
                        item={item}
                        layout={layout}
                        selected={selected === item.id}
                        speaking={speaking === item.id}
                        audioMessage={selected === item.id ? audioMessage : ""}
                        motion={progress.motion}
                        onSelect={() => void select(item)}
                      />
                    ))}
                </View>
              ))}
            </ScrollView>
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
            style={[
              s.hiddenStatus,
              { width: layout.statusSize, height: layout.statusSize },
            ]}
          />
        </>
      )}
    </ScreenStage>
  );
}

const s = StyleSheet.create({
  scene: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    direction: "ltr",
  },
  guide: {
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "visible",
  },
  mascotShadow: {
    position: "absolute",
    bottom: 0,
    borderRadius: responsiveConfig.radii.button,
    backgroundColor: "#79593A30",
  },
  row: { flexDirection: "row", alignItems: "center", direction: "ltr" },
  card: {
    shadowColor: "#80613E",
    shadowOpacity: 0.18,
    shadowRadius: responsiveConfig.shadow.cardRadius,
    shadowOffset: { width: 0, height: responsiveConfig.shadow.cardOffset },
    elevation: responsiveConfig.shadow.elevation,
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
    direction: "ltr",
    alignItems: "center",
    marginTop: responsiveConfig.spacing.xs,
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
  speaker: { alignItems: "center", justifyContent: "center" },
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
    padding: responsiveConfig.spacing.xs,
  },
  hiddenStatus: {
    position: "absolute",
    overflow: "hidden",
  },
});
