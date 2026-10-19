import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  BackHandler,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "../context/AppContext";
import {
  LetterCue,
  littleLetters,
  letterWindow,
  letterLessonGlyphOffset,
} from "../data/little-letters";
import { letterCueAtTime } from "../data/learn-audio";
import { lettersAudioSources } from "../data/learn-audio-sources";
import ScreenStage from "./ScreenStage";
import {
  getFoundationsStageLayout,
  getLetterLibraryLayout,
} from "../theme/responsive-foundations";
import { TextLabel } from "./ui";
import { fonts } from "../theme";
import LittleLetterPicture from "./LittleLetterPicture";
import LittleLetterGlyph from "./LittleLetterGlyph";
import { letterArtColors } from "../data/little-letter-art";
import { LessonExitButton, ToyButton } from "./LessonControls";
import CalmLearningBackground from "./CalmLearningBackground";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";
export { ToyButton } from "./LessonControls";

export default function LittleLettersActivity({
  index,
  onSelect,
  onPrevious,
  onNext,
}: {
  index: number;
  onSelect: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const { progress } = useApp();
  const item = littleLetters[index];
  const [library, setLibrary] = useState(false);
  const [cue, setCue] = useState<LetterCue | null>(null);
  const pop = useRef(new Animated.Value(1)).current;
  const [returnFocus, setReturnFocus] = useState(false);
  const pickerRef = useRef<React.ElementRef<typeof View>>(null);
  const libraryRef = useRef<React.ElementRef<typeof View>>(null);
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(lettersAudioSources[item.id], progress.sound);
  const reset = () => {
    stop();
    setCue(null);
    pop.stopAnimation();
    pop.setValue(1);
  };
  useEffect(() => {
    setCue("letter");
    pop.stopAnimation();
    pop.setValue(1);
  }, [item.id, pop]);
  useEffect(() => {
    if (!audioStatus.playing && !audioStatus.didJustFinish) return;
    const synchronizedCue = letterCueAtTime(
      item.id,
      audioStatus.currentTime * 1000,
    );
    setCue((previous) =>
      previous === synchronizedCue ? previous : synchronizedCue,
    );
  }, [
    audioStatus.currentTime,
    audioStatus.didJustFinish,
    audioStatus.playing,
    item.id,
  ]);
  useEffect(() => {
    if (!cue || !progress.motion) return;
    pop.stopAnimation();
    pop.setValue(1);
    Animated.sequence([
      Animated.timing(pop, {
        toValue: 1.04,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.spring(pop, {
        toValue: 1,
        speed: 17,
        bounciness: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cue, pop, progress.motion]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") reset();
    });
    return () => {
      subscription.remove();
      pop.stopAnimation();
    };
  }, [pop]);
  useEffect(() => {
    if (Platform.OS === "web") {
      if (library)
        (libraryRef.current as unknown as { focus?: () => void })?.focus?.();
      else if (returnFocus)
        (pickerRef.current as unknown as { focus?: () => void })?.focus?.();
    }
  }, [library, returnFocus]);
  const closeLibrary = () => {
    appAudio.play("panel-close");
    setLibrary(false);
    setReturnFocus(true);
  };
  useEffect(() => {
    if (!library || Platform.OS !== "android") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      closeLibrary();
      return true;
    });
    return () => listener.remove();
  }, [library]);
  const explore = () => {
    appAudio.play("replay");
    if (audioStatus.playing) stop();
    else void replay();
  };
  return (
    <ScreenStage
      testID="little-letters-board"
      background={<CalmLearningBackground tone="alphabets" />}
      compose={(metrics) =>
        getFoundationsStageLayout(metrics, "letters", 0, item.urdu.length)
      }
      overlay={(layout, metrics) => {
        const pickerLayout = getLetterLibraryLayout(metrics);
        return (
          <>
            <LessonExitButton
              size={layout.exitSize}
              inset={layout.exitInset}
              layout={layout.exitButtonLayout}
              onBeforeExit={reset}
              testID="letters-exit"
            />
            {library ? (
              <View
                testID="letter-library"
                ref={libraryRef}
                accessibilityViewIsModal
                {...(Platform.OS === "web"
                  ? {
                      tabIndex: -1,
                      onKeyDown: (event: { nativeEvent: { key: string } }) => {
                        if (event.nativeEvent.key === "Escape") closeLibrary();
                      },
                    }
                  : {})}
                style={[
                  s.library,
                  {
                    width: pickerLayout.width,
                    padding: pickerLayout.padding,
                    gap: pickerLayout.gap,
                    borderRadius: pickerLayout.radius,
                    marginTop: pickerLayout.topSpace,
                    marginBottom: pickerLayout.edge,
                  },
                ]}
              >
                <View style={s.libraryHeader}>
                  <ToyButton
                    icon="close"
                    label="Close letter picker"
                    width={layout.exitSize}
                    height={layout.exitSize}
                    layout={layout.exitButtonLayout}
                    onPress={closeLibrary}
                  />
                  <TextLabel
                    urdu
                    size={pickerLayout.titleSize}
                    color="#47758A"
                    maxFontSizeMultiplier={pickerLayout.maxFontSizeMultiplier}
                    style={{
                      lineHeight: pickerLayout.wordLineHeight,
                      textAlign: "center",
                      writingDirection: "rtl",
                    }}
                  >
                    حروف
                  </TextLabel>
                  <View style={{ width: layout.exitSize }} />
                </View>
                <ScrollView
                  style={s.libraryScroll}
                  contentContainerStyle={[
                    s.letterGrid,
                    {
                      gap: pickerLayout.gap,
                      paddingBottom: pickerLayout.padding,
                    },
                  ]}
                >
                  {littleLetters.map((letter, n) => (
                    <Pressable
                      key={letter.id}
                      testID={"choose-letter-" + letter.id}
                      accessibilityRole="button"
                      accessibilityLabel={letter.name + ", " + letter.roman}
                      accessibilityState={{ selected: index === n }}
                      onPress={() => {
                        appAudio.play("card-select");
                        onSelect(n);
                        closeLibrary();
                      }}
                      style={[
                        s.libraryTile,
                        {
                          width: pickerLayout.tileSize,
                          aspectRatio: 1,
                          borderRadius: pickerLayout.tileRadius,
                          borderWidth: pickerLayout.borderWidth,
                        },
                        index === n && s.selectedTile,
                      ]}
                    >
                      <LittleLetterGlyph
                        id={letter.id}
                        size={pickerLayout.glyphSize}
                        color={letterArtColors[letter.art]}
                      />
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <View
                style={[
                  s.tools,
                  { top: layout.exitInset, right: layout.exitInset },
                ]}
              >
                <View
                  ref={pickerRef}
                  {...(Platform.OS === "web" ? { tabIndex: -1 } : {})}
                >
                  <ToyButton
                    icon="grid"
                    label={
                      "Choose a letter, " +
                      (index + 1) +
                      " of " +
                      littleLetters.length
                    }
                    color="white"
                    testID="letter-picker"
                    width={layout.exitSize}
                    height={layout.exitSize}
                    layout={layout.exitButtonLayout}
                    onPress={() => {
                      reset();
                      setLibrary(true);
                    }}
                  />
                </View>
              </View>
            )}
          </>
        );
      }}
    >
      {(layout) =>
        library ? null : (
          <>
            <View
              style={[
                s.scene,
                {
                  flexDirection: layout.stacked ? "column" : "row",
                  alignItems: layout.stacked ? "center" : "flex-end",
                  gap: layout.sceneGap,
                  paddingTop: layout.toolbarHeight,
                },
              ]}
            >
              {layout.guideVisible && (
                <View
                  pointerEvents="none"
                  style={{
                    width: layout.guideWidth,
                    height: layout.guideHeight,
                  }}
                >
                  <Image
                    testID="letter-guide"
                    source={require("../assets/little-letters/guide-bear.webp")}
                    accessible={false}
                    resizeMode="contain"
                    style={{ width: "100%", height: "100%" }}
                  />
                </View>
              )}
              <View style={{ width: layout.boardWidth, gap: layout.gap }}>
                <View
                  testID="letter-menu"
                  accessibilityLabel="Choose a letter, from right to left"
                  style={[
                    s.menu,
                    {
                      width: layout.tabsWidth,
                      height: layout.tabsHeight,
                      gap: layout.tabGap,
                    },
                  ]}
                >
                  {letterWindow(index, layout.visibleCount).map(
                    (letterIndex) => {
                      const letter = littleLetters[letterIndex];
                      const selected = letterIndex === index;
                      const glyphSize = layout.tabGlyphSize;
                      return (
                        <Pressable
                          key={letter.id}
                          testID={"letter-card-" + letter.id}
                          accessibilityRole="button"
                          accessibilityLabel={
                            (selected ? "Current letter" : "Letter") +
                            " " +
                            letter.name
                          }
                          accessibilityState={{ selected }}
                          onPress={() => {
                            reset();
                            appAudio.play("card-select");
                            onSelect(letterIndex);
                          }}
                          style={({ pressed }) => [
                            s.menuCard,
                            {
                              width: layout.tabWidth,
                              height: layout.tabsHeight,
                              borderTopLeftRadius: layout.radius.picture,
                              borderTopRightRadius: layout.radius.picture,
                              borderWidth: layout.menuBorderWidth,
                              borderBottomWidth: 0,
                              backgroundColor: selected ? "#FFE07A" : "#FFFAF3",
                              borderColor: selected ? "#FFFFFF" : "#F0DFCE",
                              opacity: pressed ? 0.84 : 1,
                            },
                          ]}
                        >
                          <LittleLetterGlyph
                            id={letter.id}
                            size={glyphSize}
                            verticalOffset={letterLessonGlyphOffset(
                              letter.id,
                              glyphSize,
                              "tab",
                              Platform.OS,
                            )}
                            color={
                              selected ? "#6B4B87" : letterArtColors[letter.art]
                            }
                          />
                        </Pressable>
                      );
                    },
                  )}
                </View>
                <Pressable
                  testID="little-letter-tap"
                  accessibilityRole="button"
                  accessibilityLabel={
                    "Listen to " + item.name + " and " + item.roman + "."
                  }
                  onPress={explore}
                  style={[
                    s.board,
                    layout.shadow,
                    {
                      height: layout.boardHeight,
                      borderRadius: layout.radius.card,
                      borderWidth: layout.borderWidth,
                      padding: layout.padding,
                    },
                  ]}
                >
                  <View
                    pointerEvents="none"
                    style={[
                      s.stitch,
                      {
                        top: layout.stitchInset,
                        left: layout.stitchInset,
                        right: layout.stitchInset,
                        bottom: layout.stitchInset,
                        borderRadius: layout.radius.picture,
                        borderWidth: layout.stitchBorderWidth,
                      },
                    ]}
                  />
                  <View pointerEvents="none" style={s.boardContents}>
                    <Animated.View
                      testID="focus-letter"
                      style={[
                        s.letterHalf,
                        {
                          width: layout.letterWidth,
                          transform: [
                            {
                              scale:
                                cue === "letter" || cue === "spelling"
                                  ? pop
                                  : 1,
                            },
                          ],
                        },
                      ]}
                    >
                      <LittleLetterGlyph
                        id={item.id}
                        size={layout.letterSize}
                        verticalOffset={letterLessonGlyphOffset(
                          item.id,
                          layout.letterSize,
                          "board",
                          Platform.OS,
                        )}
                        color={letterArtColors[item.art]}
                      />
                    </Animated.View>
                    <View style={s.pictureHalf}>
                      <Animated.View
                        style={{
                          transform: [
                            {
                              scale:
                                cue === "word" || cue === "spelling" ? pop : 1,
                            },
                          ],
                        }}
                      >
                        <LittleLetterPicture
                          index={item.art}
                          size={layout.pictureSize}
                          label={item.english}
                        />
                      </Animated.View>
                      <View testID="focus-word" style={s.word}>
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.65}
                          maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                          accessibilityLanguage="ur"
                          style={{
                            fontFamily: fonts.urdu,
                            fontSize: layout.wordSize,
                            lineHeight: layout.wordLineHeight,
                            width: "100%",
                            color: "#414C6B",
                            textAlign: "center",
                            writingDirection: "rtl",
                            includeFontPadding: true,
                            flexShrink: 1,
                          }}
                        >
                          {item.urdu}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
                <View style={[s.controls, { gap: layout.gap }]}>
                  <ToyButton
                    icon="arrow-back"
                    label="Previous letter"
                    color="white"
                    disabled={index === 0}
                    width={layout.buttonHeight}
                    height={layout.buttonHeight}
                    layout={layout.buttonLayout}
                    onPress={onPrevious}
                  />
                  <ToyButton
                    icon="volume-high"
                    label={
                      audioStatus.playing
                        ? "Stop narration"
                        : "Replay letter and word"
                    }
                    caption={audioStatus.playing ? "Stop" : "Listen"}
                    testID="letter-listen"
                    width={layout.buttonWidth}
                    height={layout.buttonHeight}
                    layout={layout.buttonLayout}
                    onPress={explore}
                  />
                  <ToyButton
                    icon={
                      index === littleLetters.length - 1
                        ? "checkmark"
                        : "arrow-forward"
                    }
                    label={
                      index === littleLetters.length - 1
                        ? "Play matching game"
                        : "Next letter"
                    }
                    color="green"
                    caption={
                      index === littleLetters.length - 1 ? "Play" : "Next"
                    }
                    testID="letter-next"
                    width={layout.buttonWidth}
                    height={layout.buttonHeight}
                    layout={layout.buttonLayout}
                    onPress={onNext}
                  />
                </View>
              </View>
            </View>
            <View
              testID="letter-cue"
              accessibilityLiveRegion="polite"
              accessibilityLabel={cue || "Ready"}
              style={[
                s.hiddenStatus,
                { width: layout.statusSize, height: layout.statusSize },
              ]}
            />
          </>
        )
      }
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
  tools: { position: "absolute", zIndex: 10 },
  board: {
    backgroundColor: "#FFFCF7",
    borderColor: "#FFFFFF",
    shadowColor: "#B58050",
  },
  menu: {
    flexDirection: "row-reverse",
    direction: "ltr",
    alignItems: "flex-end",
    alignSelf: "center",
  },
  menuCard: { alignItems: "center", justifyContent: "center" },
  stitch: {
    position: "absolute",
    borderColor: "#F7DFC6",
    borderStyle: "dashed",
  },
  boardContents: {
    flex: 1,
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
  },
  letterHalf: { alignItems: "center", justifyContent: "center" },
  pictureHalf: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  word: { width: "100%", justifyContent: "center" },
  controls: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "center",
  },
  hiddenStatus: { position: "absolute", overflow: "hidden" },
  library: {
    flex: 1,
    minHeight: 0,
    alignSelf: "center",
    backgroundColor: "#FFF9EFF5",
    direction: "ltr",
  },
  libraryHeader: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "space-between",
  },
  libraryScroll: { flex: 1, minHeight: 0 },
  letterGrid: {
    flexDirection: "row-reverse",
    direction: "ltr",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  libraryTile: {
    borderColor: "#EDDCC7",
    backgroundColor: "#FFFEFB",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedTile: { borderColor: "#51AE87", backgroundColor: "#F0FFF5" },
});
