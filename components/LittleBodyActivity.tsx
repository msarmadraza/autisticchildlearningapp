import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "../context/AppContext";
import { littleBody } from "../data/little-body";
import { bodyAudioSources } from "../data/learn-audio-sources";
import { finishActivity } from "../data/progress";
import { fonts } from "../theme";
import { getVocabularyGridLayout } from "../theme/responsive-vocabulary";
import { responsiveConfig } from "../theme/responsive";
import ScreenStage from "./ScreenStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import { Icon } from "./ui";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";
import LessonCompletionCue, {
  useLessonCompletionCue,
} from "./LessonCompletionCue";

const images: Record<string, number> = {
  head: require("../assets/little-body/head.webp"),
  eye: require("../assets/little-body/eye.webp"),
  ear: require("../assets/little-body/ear.webp"),
  nose: require("../assets/little-body/nose.webp"),
  mouth: require("../assets/little-body/mouth.webp"),
  hand: require("../assets/little-body/hand.webp"),
  leg: require("../assets/little-body/leg.webp"),
  foot: require("../assets/little-body/foot.webp"),
};

export default function LittleBodyActivity() {
  const { progress, updateProgress } = useApp();
  const [selected, setSelected] = useState<number | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const visited = useRef(new Set<number>());
  const saved = useRef(false);
  const completion = useLessonCompletionCue();
  const selectedItem = selected === null ? null : littleBody[selected];
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(
    selectedItem === null ? null : bodyAudioSources[selectedItem.id],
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
    if (visited.current.size === littleBody.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-body", 3));
      completion.show(progress.completed.includes("lesson-body") ? 0 : 3);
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
      testID="little-body-board"
      background={<CalmLearningBackground tone="body" />}
      compose={(metrics) => getVocabularyGridLayout(metrics, littleBody.length)}
      overlay={(l, metrics) => (
        <>
          <LessonExitButton
            size={l.exitSize}
            inset={l.exitInset}
            layout={l.exitButtonLayout}
            onBeforeExit={stop}
            testID="body-exit"
          />
          <LessonCompletionCue
            label="Body parts"
            starsAwarded={completion.starsAwarded}
            safeWidth={metrics.safeWidth}
            inset={l.exitInset}
            exitSize={l.exitSize}
          />
        </>
      )}
    >
      {(l) => (
        <View
          style={[
            s.body,
            { flexDirection: l.stacked ? "column" : "row", gap: l.sceneGap },
          ]}
        >
          {l.guideVisible && (
            <View
              style={[
                s.character,
                { width: l.guideWidth, height: l.guideHeight },
              ]}
            >
              <Image
                testID="body-boy"
                source={require("../assets/little-body/boy.webp")}
                accessibilityLabel="لڑکا"
                accessible
                resizeMode="contain"
                style={{ width: "100%", height: "100%" }}
              />
            </View>
          )}
          <ScrollView
            testID="body-menu"
            style={{ width: l.gridWidth, height: l.gridHeight, flexShrink: 0 }}
            contentContainerStyle={{ gap: l.gap, paddingBottom: l.gap }}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {Array.from({ length: l.rows }, (_, rowIndex) => (
              <View key={rowIndex} style={[s.grid, { gap: l.gap }]}>
                {littleBody
                  .slice(rowIndex * l.columns, (rowIndex + 1) * l.columns)
                  .map((part, column) => {
                    const index = rowIndex * l.columns + column;
                    return (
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
                            padding: l.padding,
                            borderWidth: l.borderWidth,
                            borderRadius: l.cardRadius,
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
                              borderRadius: l.artRadius,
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
                              accessibilityLanguage="ur"
                              maxFontSizeMultiplier={l.maxFontSizeMultiplier}
                              style={[
                                s.status,
                                {
                                  fontSize: l.statusFontSize,
                                  lineHeight: l.statusLineHeight,
                                },
                              ]}
                            >
                              {audioMessage}
                            </Text>
                          )}
                        </View>
                        <View style={[s.caption, { gap: l.gap / 2 }]}>
                          <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            accessibilityLanguage="ur"
                            maxFontSizeMultiplier={l.maxFontSizeMultiplier}
                            style={[
                              s.word,
                              {
                                fontSize: l.fontSize,
                                lineHeight: l.lineHeight,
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
                                borderRadius: l.speakerSize / 2,
                                backgroundColor:
                                  speaking === index ? "#5E9A55" : "#EDF6E8",
                              },
                            ]}
                          >
                            <Icon
                              name={speaking === index ? "stop" : "volume-high"}
                              size={l.iconSize}
                              color={speaking === index ? "#FFFFFF" : "#588159"}
                            />
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </ScreenStage>
  );
}

const s = StyleSheet.create({
  body: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    direction: "ltr",
  },
  character: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  grid: { flexDirection: "row", direction: "ltr", alignItems: "center" },
  card: {
    backgroundColor: "#FFFFFF",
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
    color: "#28443B",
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
});
