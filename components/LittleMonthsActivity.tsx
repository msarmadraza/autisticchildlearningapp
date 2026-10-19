import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "../context/AppContext";
import { littleMonths } from "../data/little-months";
import { monthsAudioSources } from "../data/learn-audio-sources";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import {
  getCalendarRows,
  getCalendarStageLayout,
} from "../theme/responsive-calendar";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import ScreenStage from "./ScreenStage";
import { Icon } from "./ui";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";
import LessonCompletionCue, {
  useLessonCompletionCue,
} from "./LessonCompletionCue";

const images: Record<string, number> = {
  january: require("../assets/little-months/january.webp"),
  february: require("../assets/little-months/february.webp"),
  march: require("../assets/little-months/march.webp"),
  april: require("../assets/little-months/april.webp"),
  may: require("../assets/little-months/may.webp"),
  june: require("../assets/little-months/june.webp"),
  july: require("../assets/little-months/july.webp"),
  august: require("../assets/little-months/august.webp"),
  september: require("../assets/little-months/september.webp"),
  october: require("../assets/little-months/october.webp"),
  november: require("../assets/little-months/november.webp"),
  december: require("../assets/little-months/december.webp"),
};

export default function LittleMonthsActivity() {
  const { progress, updateProgress } = useApp();
  const [selected, setSelected] = useState<number | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const visited = useRef(new Set<number>());
  const saved = useRef(false);
  const completion = useLessonCompletionCue();
  const selectedItem = selected === null ? null : littleMonths[selected];
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(
    selectedItem === null ? null : monthsAudioSources[selectedItem.id],
    progress.sound,
  );
  const speaking = audioStatus.playing ? selected : null;
  useEffect(() => {
    setAudioMessage("");
  }, [progress.sound]);

  const select = (index: number) => {
    appAudio.play("card-select");
    completion.dismiss();
    const wasSpeaking = speaking === index;
    stop();
    setSelected(index);
    setAudioMessage("");
    visited.current.add(index);
    if (visited.current.size === littleMonths.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-months", 3));
      completion.show(progress.completed.includes("lesson-months") ? 0 : 3);
    }
    if (wasSpeaking) return;
    if (!progress.sound) {
      setAudioMessage("آواز بند ہے");
      return;
    }
    if (selected === index) void replay();
  };

  return (
    <ScreenStage
      testID="little-months-board"
      background={<CalmLearningBackground tone="months" />}
      compose={(metrics) => getCalendarStageLayout(metrics, "months")}
      overlay={(layout, metrics) => (
        <>
          <LessonExitButton
            size={layout.exitSize}
            inset={layout.exitInset}
            layout={layout.exitButtonLayout}
            onBeforeExit={stop}
            testID="months-exit"
          />
          <LessonCompletionCue
            label="Months"
            starsAwarded={completion.starsAwarded}
            safeWidth={metrics.safeWidth}
            inset={layout.exitInset}
            exitSize={layout.exitSize}
          />
        </>
      )}
    >
      {(layout) => (
        <View
          style={[
            s.body,
            {
              flexDirection: layout.stacked ? "column" : "row",
              gap: layout.sceneGap,
            },
          ]}
        >
          {layout.guideVisible && (
            <View
              pointerEvents="none"
              style={[
                s.character,
                { width: layout.guideWidth, height: layout.guideHeight },
              ]}
            >
              <Image
                testID="months-bhalu"
                source={require("../assets/little-letters/guide-bear.webp")}
                accessibilityLabel="بھالو"
                accessible
                resizeMode="contain"
                style={{ width: "100%", height: "100%" }}
              />
            </View>
          )}
          <View
            testID="months-menu"
            accessibilityLabel="Months in calendar order, from right to left"
            style={{ width: layout.boardWidth, gap: layout.gap }}
          >
            {getCalendarRows(littleMonths.length, layout.columns).map(
              (row, rowIndex) => (
                <View key={rowIndex} style={[s.row, { gap: layout.gap }]}>
                  {row.map((index) => {
                    const part = littleMonths[index];
                    return (
                      <Pressable
                        key={part.id}
                        testID={`month-card-${part.id}`}
                        accessibilityRole="button"
                        accessibilityLabel={`${part.urdu} کا نام سنیں`}
                        accessibilityState={{ selected: selected === index }}
                        onPress={() => void select(index)}
                        style={({ pressed }) => [
                          s.card,
                          layout.shadow,
                          {
                            width: layout.tileWidth,
                            height: layout.tileHeight,
                            padding: layout.padding,
                            borderWidth: layout.borderWidth,
                            borderRadius: layout.radius.picture,
                            borderColor:
                              selected === index ? "#72AC63" : "#FFFFFF",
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
                              borderRadius: layout.radius.tile,
                            },
                          ]}
                        >
                          <Image
                            source={images[part.id]}
                            accessible={false}
                            resizeMode="contain"
                            style={{ width: "90%", height: "90%" }}
                          />
                          <View
                            accessible={false}
                            pointerEvents="none"
                            style={[
                              s.speaker,
                              {
                                width: layout.speakerSize,
                                height: layout.speakerSize,
                                borderRadius: layout.radius.button,
                                backgroundColor:
                                  speaking === index ? "#5E9A55" : "#EDF6E8",
                              },
                            ]}
                          >
                            <Icon
                              name={speaking === index ? "stop" : "volume-high"}
                              size={layout.speakerIconSize}
                              color={speaking === index ? "#FFFFFF" : "#588159"}
                            />
                          </View>
                        </View>
                        {selected === index && !!audioMessage && (
                          <Text
                            testID="month-audio-status"
                            accessibilityLiveRegion="polite"
                            maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            style={[
                              s.status,
                              {
                                fontSize: layout.statusFontSize,
                                lineHeight:
                                  layout.statusFontSize * layout.urduLineHeight,
                              },
                            ]}
                          >
                            {audioMessage}
                          </Text>
                        )}
                        <Text
                          testID={`month-label-${part.id}`}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                          accessibilityLanguage="ur"
                          style={[
                            s.word,
                            {
                              fontSize: layout.compactFontSize,
                              lineHeight:
                                layout.compactFontSize * layout.urduLineHeight,
                            },
                          ]}
                        >
                          {part.urdu}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ),
            )}
          </View>
        </View>
      )}
    </ScreenStage>
  );
}

const s = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    direction: "ltr",
    backgroundColor: "transparent",
  },
  character: { alignItems: "center", justifyContent: "center" },
  row: {
    flexDirection: "row-reverse",
    direction: "ltr",
    justifyContent: "center",
  },
  card: { backgroundColor: "#FFFFFF", shadowOpacity: 0.18 },
  art: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  word: {
    fontFamily: fonts.urdu,
    includeFontPadding: true,
    writingDirection: "rtl",
    textAlign: "center",
    color: "#28443B",
    flexShrink: 1,
  },
  speaker: {
    position: "absolute",
    end: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  status: {
    backgroundColor: "#FFFFFFF2",
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    color: "#32563D",
    textAlign: "center",
    includeFontPadding: true,
  },
});
