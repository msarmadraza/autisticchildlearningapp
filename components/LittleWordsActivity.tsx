import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { useApp } from "../context/AppContext";
import {
  littleWords,
  nextWordCue,
  spellingFocusSequence,
  wordActivityLayout,
  wordAudioCue,
  WordAudioCue,
  WordCue,
} from "../data/little-words";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";
import CalmLearningBackground from "./CalmLearningBackground";
import LittleLetterGlyph from "./LittleLetterGlyph";
import { LessonExitButton, ToyButton } from "./LessonControls";
import Picture from "./Picture";

export type WordAudioControls = {
  /** Call this when a recorded letter starts; pass null when spelling ends. */
  focusLetter: (index: number | null) => void;
};

export default function LittleWordsActivity({
  index,
  onPrevious,
  onNext,
  onAudioCue,
}: {
  index: number;
  onPrevious: () => void;
  onNext: () => void;
  /** A recording player may return a function that stops its current cue. */
  onAudioCue?: (
    cue: WordAudioCue,
    controls: WordAudioControls,
  ) => void | (() => void);
}) {
  const { progress } = useApp();
  const { width, height } = useActivitySize();
  const item = littleWords[index];
  const layout = wordActivityLayout(width, height, item.letters.length);
  const [cue, setCue] = useState<WordCue | null>(null);
  const [focusedLetter, setFocusedLetter] = useState<number | null>(null);
  const cueRef = useRef<WordCue | null>(null);
  const stopAudio = useRef<(() => void) | null>(null);
  const spellingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spellingRun = useRef(0);
  const pop = useRef(new Animated.Value(1)).current;
  const letterPop = useRef(new Animated.Value(1)).current;
  const clearSpellingFocus = () => {
    spellingRun.current += 1;
    if (spellingTimer.current !== null) {
      clearTimeout(spellingTimer.current);
      spellingTimer.current = null;
    }
    setFocusedLetter(null);
    letterPop.stopAnimation();
    letterPop.setValue(1);
  };
  const focusLetter = (letterIndex: number | null) => {
    if (
      letterIndex === null ||
      letterIndex < 0 ||
      letterIndex >= item.letters.length
    ) {
      setFocusedLetter(null);
      return;
    }
    setFocusedLetter(Math.trunc(letterIndex));
  };
  const previewSpelling = () => {
    clearSpellingFocus();
    const sequence = spellingFocusSequence(item.letters.length);
    const run = spellingRun.current;
    const showStep = (step: number) => {
      if (run !== spellingRun.current) return;
      if (step >= sequence.length) {
        spellingTimer.current = null;
        focusLetter(null);
        return;
      }
      focusLetter(sequence[step]);
      spellingTimer.current = setTimeout(() => showStep(step + 1), 900);
    };
    showStep(0);
  };
  const playBuiltInAudio = (kind: WordCue) => {
    let cancelled = false;
    let advanceTimer: ReturnType<typeof setTimeout> | null = null;
    const cancelAdvance = () => {
      if (advanceTimer !== null) {
        clearTimeout(advanceTimer);
        advanceTimer = null;
      }
    };
    const speakLetter = (letterIndex: number) => {
      if (cancelled) return;
      if (letterIndex >= item.letters.length) {
        void Speech.stop();
        focusLetter(null);
        return;
      }
      focusLetter(letterIndex);
      // Speech completion events are inconsistent across browser and device
      // engines, so each short letter name owns one visible, audible time slot.
      void Speech.stop();
      Speech.speak(item.letters[letterIndex].name, {
        language: "en-US",
        rate: 0.72,
        pitch: 1.03,
      });
      advanceTimer = setTimeout(() => speakLetter(letterIndex + 1), 1200);
    };
    void Speech.stop();
    if (kind === "word") {
      Speech.speak(item.urdu, {
        language: "ur-PK",
        rate: 0.72,
        pitch: 1.02,
      });
    } else {
      speakLetter(0);
    }
    return () => {
      cancelled = true;
      cancelAdvance();
      focusLetter(null);
      void Speech.stop();
    };
  };
  const reset = () => {
    stopAudio.current?.();
    stopAudio.current = null;
    cueRef.current = null;
    setCue(null);
    clearSpellingFocus();
    pop.stopAnimation();
    pop.setValue(1);
  };
  useEffect(() => {
    reset();
    return () => {
      stopAudio.current?.();
      stopAudio.current = null;
      spellingRun.current += 1;
      if (spellingTimer.current !== null) {
        clearTimeout(spellingTimer.current);
        spellingTimer.current = null;
      }
      pop.stopAnimation();
      letterPop.stopAnimation();
    };
  }, [item.id, progress.sound, progress.motion]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") reset();
    });
    return () => subscription.remove();
  }, []);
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
    stopAudio.current?.();
    stopAudio.current = null;
    const next = nextWordCue(cueRef.current);
    cueRef.current = next;
    setCue(next);
    clearSpellingFocus();
    if (progress.sound) {
      if (onAudioCue) {
        const stop = onAudioCue(wordAudioCue(item, next), { focusLetter });
        if (typeof stop === "function") stopAudio.current = stop;
      } else {
        stopAudio.current = playBuiltInAudio(next);
      }
    } else if (next === "spelling") {
      previewSpelling();
    }
    pop.stopAnimation();
    pop.setValue(1);
    if (progress.motion) {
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
    }
  };
  const toolSize = layout.short ? 44 : layout.compact ? 52 : 58;
  const nextCue = nextWordCue(cue);

  return (
    <View testID="little-words-board" style={s.root}>
      <CalmLearningBackground tone="words" />
      <LessonExitButton
        size={toolSize}
        inset={layout.edge}
        onBeforeExit={reset}
        testID="words-exit"
      />
      <View
        style={[
          s.scene,
          {
            width: layout.contentWidth,
            height: layout.sceneHeight,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            s.guideColumn,
            {
              width: layout.guideWidth,
              height: layout.sceneHeight,
              left: layout.compact ? -layout.edge : 0,
            },
          ]}
        >
          {layout.guideWidth > 0 && (
            <>
              <View
                style={[
                  s.mascotShadow,
                  {
                    width: layout.guideWidth * 0.62,
                    height: layout.compact ? 9 : 14,
                  },
                ]}
              />
              <Image
                testID="word-guide-bear"
                source={require("../assets/little-words/guide-bear-classic-v3.png")}
                accessible
                accessibilityLabel="Bhalu is presenting the word"
                resizeMode="contain"
                style={{
                  width: layout.guideWidth,
                  height: Math.min(
                    layout.sceneHeight * 0.84,
                    layout.guideWidth * 1.65,
                  ),
                  zIndex: 1,
                }}
              />
            </>
          )}
        </View>
        <View
          style={{
            width: layout.boardWidth,
            height: layout.sceneHeight,
            gap: layout.gap,
            position: "absolute",
            left: layout.boardLeft,
            top: 0,
            zIndex: 2,
          }}
        >
          <View
            testID="word-learning-card"
            style={[
              s.board,
              {
                height: layout.boardHeight,
                borderRadius: layout.short ? 22 : 34,
                padding: layout.padding,
              },
            ]}
          >
            <View
              style={[
                s.wordAndPicture,
                { height: layout.topHeight, gap: layout.gap },
              ]}
            >
              <View
                accessible
                accessibilityRole="image"
                accessibilityLabel={item.english}
                testID="word-picture"
                style={{
                  width: layout.pictureWidth,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${item.accent}12`,
                  borderColor: `${item.accent}38`,
                  borderWidth: 2,
                  borderRadius: layout.short ? 16 : 26,
                  height: layout.topHeight,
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
                  width: layout.wordWidth,
                  height: layout.topHeight,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: layout.gap,
                  transform: [{ scale: cue === "word" ? pop : 1 }],
                }}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.65}
                  style={{
                    fontFamily: fonts.urdu,
                    fontSize: layout.wordSize,
                    lineHeight: Math.min(
                      layout.wordHeight,
                      layout.wordSize * 1.5,
                    ),
                    height: Math.min(layout.wordHeight, layout.wordSize * 1.5),
                    width: "100%",
                    color: item.accent,
                    textAlign: "center",
                    writingDirection: "rtl",
                    includeFontPadding: false,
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
              {
                height: layout.letterPanelHeight,
                borderRadius: layout.short ? 20 : 30,
                padding: layout.letterPadding,
              },
            ]}
          >
            <View
              testID="word-letter-boxes"
              accessibilityLabel={`Letters in ${item.roman}, from right to left`}
              style={[
                s.letterRow,
                {
                  height: layout.tileSize,
                  gap: layout.tileGap,
                },
              ]}
            >
              {item.letters.map((letter, n) => {
                const active = focusedLetter === n;
                const spellingActive = focusedLetter !== null;
                return (
                  <Animated.View
                    key={`${item.id}-${n}`}
                    testID={`word-letter-${n}`}
                    accessible
                    accessibilityLabel={`${active ? "Current spelling letter" : "Letter"} ${n + 1} of ${item.letters.length}: ${letter.name}, ${letter.letter}`}
                    style={[
                      s.letterBox,
                      {
                        width: layout.tileSize,
                        height: layout.tileSize,
                        borderRadius: layout.short ? 13 : 22,
                        backgroundColor: active ? item.accent : "#FFFEFB",
                        borderColor: active ? item.accent : `${item.accent}9C`,
                        opacity: spellingActive && !active ? 0.58 : 1,
                        transform: [{ scale: active ? letterPop : 1 }],
                      },
                    ]}
                  >
                    <LittleLetterGlyph
                      id={letter.id}
                      size={layout.tileSize * 0.72}
                      color={active ? "#FFFFFF" : item.accent}
                    />
                  </Animated.View>
                );
              })}
            </View>
          </View>
          <View
            style={[
              s.controls,
              {
                height: layout.controlHeight,
                paddingHorizontal: layout.short ? 0 : layout.padding,
                transform: [
                  {
                    translateX: layout.short ? 0 : layout.compact ? 10 : 22,
                  },
                ],
              },
            ]}
          >
            <ToyButton
              icon="arrow-back"
              label="Previous word"
              testID="word-previous"
              color="white"
              width={layout.controlHeight}
              height={layout.controlHeight}
              disabled={index === 0}
              onPress={() => {
                reset();
                onPrevious();
              }}
            />
            <ToyButton
              icon="volume-high"
              caption="Explore"
              label={`Listen to ${nextCue === "word" ? `the whole word, ${item.roman}` : `the letters in ${item.roman}`}`}
              testID="word-listen"
              width={layout.navigationButtonWidth}
              height={layout.controlHeight}
              onPress={explore}
            />
            <ToyButton
              icon={
                index === littleWords.length - 1 ? "checkmark" : "arrow-forward"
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
              height={layout.controlHeight}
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
            ? `Letter ${focusedLetter + 1} of ${item.letters.length}: ${item.letters[focusedLetter].name}`
            : cue === "spelling"
              ? `Spelling: ${item.letters.map((letter) => letter.name).join(", ")}`
              : cue === "word"
                ? `Whole word: ${item.roman}`
                : "Ready"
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
    backgroundColor: "#F1ECF6",
    ...(Platform.OS === "web" ? {} : { direction: "ltr" as const }),
  },
  scene: { position: "relative" },
  guideColumn: {
    position: "absolute",
    bottom: 0,
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "visible",
  },
  mascotShadow: {
    position: "absolute",
    bottom: 3,
    borderRadius: 999,
    backgroundColor: "#6F4D3530",
    transform: [{ scaleX: 1.2 }],
  },
  board: {
    backgroundColor: "#FFFEFBF7",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#81728E",
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 18,
    shadowOpacity: 0.08,
    elevation: 2,
    justifyContent: "center",
  },
  wordAndPicture: { flexDirection: "row", alignItems: "center" },
  letterPanel: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF9F1F2",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#81728E",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 14,
    shadowOpacity: 0.08,
    elevation: 2,
  },
  letterRow: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
  },
  letterBox: { alignItems: "center", justifyContent: "center", borderWidth: 2 },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    gap: 10,
  },
  hiddenStatus: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
  },
});
