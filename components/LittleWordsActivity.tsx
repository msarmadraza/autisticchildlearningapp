import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import { useApp } from "../context/AppContext";
import { littleWords, WordCue } from "../data/little-words";
import { wordCueAtTime, wordLetterAtTime } from "../data/learn-audio";
import { wordsAudioSources } from "../data/learn-audio-sources";
import { fonts } from "../theme";
import { getWordStageLayout } from "../theme/responsive";
import ScreenStage from "./ScreenStage";
import CalmLearningBackground from "./CalmLearningBackground";
import LittleLetterGlyph from "./LittleLetterGlyph";
import { LessonExitButton, ToyButton } from "./LessonControls";
import Picture from "./Picture";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";

export default function LittleWordsActivity({
  index,
  onPrevious,
  onNext,
}: {
  index: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const { progress } = useApp();
  const item = littleWords[index];
  const [cue, setCue] = useState<WordCue | null>(null);
  const [focusedLetter, setFocusedLetter] = useState<number | null>(null);
  const pop = useRef(new Animated.Value(1)).current;
  const letterPop = useRef(new Animated.Value(1)).current;
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(wordsAudioSources[item.id], progress.sound);
  const reset = () => {
    stop();
    setCue(null);
    setFocusedLetter(null);
    pop.stopAnimation();
    pop.setValue(1);
    letterPop.stopAnimation();
    letterPop.setValue(1);
  };
  useEffect(() => {
    setCue("word");
    setFocusedLetter(null);
    pop.stopAnimation();
    pop.setValue(1);
    letterPop.stopAnimation();
    letterPop.setValue(1);
  }, [item.id, letterPop, pop]);
  useEffect(() => {
    if (!audioStatus.playing && !audioStatus.didJustFinish) return;
    const milliseconds = audioStatus.currentTime * 1000;
    const synchronizedCue = wordCueAtTime(item.id, milliseconds);
    const synchronizedLetter = wordLetterAtTime(item.id, milliseconds);
    setCue((previous) =>
      previous === synchronizedCue ? previous : synchronizedCue,
    );
    setFocusedLetter((previous) =>
      previous === synchronizedLetter ? previous : synchronizedLetter,
    );
  }, [
    audioStatus.currentTime,
    audioStatus.didJustFinish,
    audioStatus.playing,
    item.id,
  ]);
  useEffect(() => {
    if (cue !== "word" || !progress.motion) return;
    pop.stopAnimation();
    pop.setValue(1);
    Animated.sequence([
      Animated.timing(pop, {
        toValue: 1.035,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.spring(pop, {
        toValue: 1,
        speed: 18,
        bounciness: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cue, pop, progress.motion]);
  useEffect(() => {
    letterPop.stopAnimation();
    letterPop.setValue(1);
    if (focusedLetter !== null && progress.motion) {
      Animated.sequence([
        Animated.timing(letterPop, {
          toValue: 1.09,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(letterPop, {
          toValue: 1.03,
          speed: 18,
          bounciness: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [focusedLetter, progress.motion, letterPop]);

  const explore = () => {
    appAudio.play("replay");
    if (audioStatus.playing) stop();
    else void replay();
  };
  return (
    <ScreenStage
      testID="little-words-board"
      background={<CalmLearningBackground tone="words" />}
      compose={(metrics) => getWordStageLayout(metrics, item.letters.length)}
      overlay={(layout) => (
        <LessonExitButton
          size={layout.exitSize}
          inset={layout.exitInset}
          layout={layout.exitButtonLayout}
          onBeforeExit={reset}
          testID="words-exit"
        />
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
                alignItems: layout.stacked ? "center" : "flex-end",
              },
            ]}
          >
            {layout.guideVisible && (
              <View
                pointerEvents="none"
                style={[
                  s.guideColumn,
                  {
                    width: layout.guideWidth,
                    height: layout.guideHeight,
                  },
                ]}
              >
                <View
                  style={[
                    s.mascotShadow,
                    {
                      width: "62%",
                      height: layout.shadow.height,
                      borderRadius: layout.radius.button,
                    },
                  ]}
                />
                <Image
                  testID="word-guide-bear"
                  source={require("../assets/little-words/guide-bear-classic-v3.webp")}
                  accessible
                  accessibilityLabel="Bhalu is presenting the word"
                  resizeMode="contain"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
            )}
            <View style={{ width: layout.boardWidth, gap: layout.gap }}>
              <View
                testID="word-learning-card"
                style={[
                  s.board,
                  layout.shadow.card,
                  {
                    height: layout.cardHeight,
                    borderRadius: layout.radius.card,
                    borderWidth: layout.borderWidth,
                    padding: layout.padding,
                  },
                ]}
              >
                <View style={[s.wordAndPicture, { gap: layout.sceneGap }]}>
                  <View
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={item.english}
                    testID="word-picture"
                    style={{
                      width: layout.pictureWidth,
                      aspectRatio: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: item.accent + "12",
                      borderColor: item.accent + "38",
                      borderWidth: layout.borderWidth,
                      borderRadius: layout.radius.picture,
                    }}
                  >
                    <View
                      importantForAccessibility="no-hide-descendants"
                      accessibilityElementsHidden
                    >
                      <Picture value={item.picture} size={layout.pictureSize} />
                    </View>
                  </View>
                  <Animated.View
                    testID="word-full"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      alignItems: "center",
                      justifyContent: "center",
                      transform: [{ scale: cue === "word" ? pop : 1 }],
                    }}
                  >
                    <Text
                      testID="word-full-label"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                      accessibilityLanguage="ur"
                      style={{
                        fontFamily: fonts.urdu,
                        fontSize: layout.wordSize,
                        lineHeight: layout.wordLineHeight,
                        width: "100%",
                        color: item.accent,
                        textAlign: "center",
                        writingDirection: "rtl",
                        includeFontPadding: true,
                        flexShrink: 1,
                      }}
                    >
                      {item.urdu}
                    </Text>
                  </Animated.View>
                </View>
              </View>
              <View
                testID="word-letter-panel"
                style={[
                  s.letterPanel,
                  layout.shadow.panel,
                  {
                    minHeight: layout.panelHeight,
                    borderRadius: layout.radius.card,
                    borderWidth: layout.borderWidth,
                    padding: layout.letterPadding,
                  },
                ]}
              >
                <View
                  testID="word-letter-boxes"
                  accessibilityLabel={
                    "Letters in " + item.roman + ", from right to left"
                  }
                  style={{ width: "100%", gap: layout.tile.gap }}
                >
                  {layout.tile.rowCounts.map((count, row) => (
                    <View
                      key={row}
                      style={[s.letterRow, { gap: layout.tile.gap }]}
                    >
                      {item.letters
                        .slice(
                          row * layout.tile.columns,
                          row * layout.tile.columns + count,
                        )
                        .map((letter, column) => {
                          const n = row * layout.tile.columns + column;
                          const active = focusedLetter === n;
                          const spellingActive = focusedLetter !== null;
                          return (
                            <Animated.View
                              key={item.id + "-" + n}
                              testID={"word-letter-" + n}
                              accessible
                              accessibilityLabel={
                                (active
                                  ? "Current spelling letter"
                                  : "Letter") +
                                " " +
                                (n + 1) +
                                " of " +
                                item.letters.length +
                                ": " +
                                letter.name +
                                ", " +
                                letter.letter
                              }
                              style={[
                                s.letterBox,
                                {
                                  width: layout.tile.size,
                                  aspectRatio: 1,
                                  borderWidth: layout.borderWidth,
                                  borderRadius: layout.radius.tile,
                                  backgroundColor: active
                                    ? item.accent
                                    : "#FFFEFB",
                                  borderColor: active
                                    ? item.accent
                                    : item.accent + "9C",
                                  opacity: spellingActive && !active ? 0.58 : 1,
                                  transform: [
                                    { scale: active ? letterPop : 1 },
                                  ],
                                },
                              ]}
                            >
                              <LittleLetterGlyph
                                id={letter.id}
                                size={layout.tile.size * layout.glyphRatio}
                                color={active ? "#FFFFFF" : item.accent}
                              />
                            </Animated.View>
                          );
                        })}
                    </View>
                  ))}
                </View>
              </View>
              <View style={[s.controls, { gap: layout.navGap }]}>
                <ToyButton
                  icon="arrow-back"
                  label="Previous word"
                  testID="word-previous"
                  color="white"
                  width={layout.buttonHeight}
                  height={layout.buttonHeight}
                  layout={layout.buttonLayout}
                  disabled={index === 0}
                  onPress={() => {
                    reset();
                    onPrevious();
                  }}
                />
                <ToyButton
                  icon="volume-high"
                  caption={audioStatus.playing ? "Stop" : "Listen"}
                  label={
                    audioStatus.playing
                      ? "Stop narration"
                      : "Replay " + item.roman + " and its spelling"
                  }
                  testID="word-listen"
                  width={layout.navigationButtonWidth}
                  height={layout.buttonHeight}
                  layout={layout.buttonLayout}
                  onPress={explore}
                />
                <ToyButton
                  icon={
                    index === littleWords.length - 1
                      ? "checkmark"
                      : "arrow-forward"
                  }
                  label={
                    index === littleWords.length - 1
                      ? "Play word matching game"
                      : "Next word"
                  }
                  color="green"
                  caption={index === littleWords.length - 1 ? "Play" : "Next"}
                  testID="word-next"
                  width={layout.navigationButtonWidth}
                  height={layout.buttonHeight}
                  layout={layout.buttonLayout}
                  onPress={() => {
                    reset();
                    onNext();
                  }}
                />
              </View>
            </View>
          </View>
          <View
            testID="word-cue"
            accessibilityLiveRegion="polite"
            accessibilityLabel={
              focusedLetter !== null
                ? "Letter " +
                  (focusedLetter + 1) +
                  " of " +
                  item.letters.length +
                  ": " +
                  item.letters[focusedLetter].name
                : cue === "spelling"
                  ? "Spelling: " +
                    item.letters.map((letter) => letter.name).join(", ")
                  : cue === "word"
                    ? "Whole word: " + item.roman
                    : "Ready"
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
    justifyContent: "center",
    direction: "ltr",
    backgroundColor: "transparent",
  },
  guideColumn: { alignItems: "center", justifyContent: "flex-end" },
  mascotShadow: {
    position: "absolute",
    bottom: 0,
    backgroundColor: "#6F4D3530",
  },
  board: {
    backgroundColor: "#FFFEFBF7",
    borderColor: "#FFFFFF",
    justifyContent: "center",
  },
  wordAndPicture: {
    flexDirection: "row",
    alignItems: "center",
    direction: "ltr",
  },
  letterPanel: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF9F1F2",
    borderColor: "#FFFFFF",
  },
  letterRow: {
    width: "100%",
    flexDirection: "row-reverse",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "center",
  },
  letterBox: { alignItems: "center", justifyContent: "center" },
  controls: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hiddenStatus: {
    position: "absolute",
    bottom: 0,
    overflow: "hidden",
  },
});
