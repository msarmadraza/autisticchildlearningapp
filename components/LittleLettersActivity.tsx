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
  LetterAudioCue,
  LetterCue,
  littleLetterLayout,
  littleLetters,
  letterWindow,
  nextLetterCue,
} from "../data/little-letters";
import { useActivitySize } from "./ActivityStage";
import { TextLabel } from "./ui";
import { fonts } from "../theme";
import LittleLetterPicture from "./LittleLetterPicture";
import LittleLetterGlyph from "./LittleLetterGlyph";
import { letterArtColors } from "../data/little-letter-art";
import { LessonExitButton, ToyButton } from "./LessonControls";
import CalmLearningBackground from "./CalmLearningBackground";
export { ToyButton } from "./LessonControls";

export default function LittleLettersActivity({
  index,
  onSelect,
  onPrevious,
  onNext,
  onAudioCue,
}: {
  index: number;
  onSelect: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onAudioCue?: (cue: LetterAudioCue) => void;
}) {
  const { progress } = useApp();
  const { width, height } = useActivitySize();
  const layout = littleLetterLayout(width, height);
  const item = littleLetters[index];
  const [library, setLibrary] = useState(false);
  const [cue, setCue] = useState<LetterCue | null>(null);
  const cueRef = useRef<LetterCue | null>(null);
  const pop = useRef(new Animated.Value(1)).current;
  const [returnFocus, setReturnFocus] = useState(false);
  const pickerRef = useRef<React.ElementRef<typeof View>>(null);
  const libraryRef = useRef<React.ElementRef<typeof View>>(null);
  const reset = () => {
    cueRef.current = null;
    setCue(null);
    pop.stopAnimation();
    pop.setValue(1);
  };
  useEffect(() => {
    reset();
  }, [item.id, progress.motion]);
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
    const next = nextLetterCue(cueRef.current);
    cueRef.current = next;
    setCue(next);
    if (progress.sound) onAudioCue?.({ lessonId: item.id, kind: next });
    pop.stopAnimation();
    pop.setValue(1);
    if (progress.motion)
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
  };
  const toolSize = layout.short ? 46 : 58;
  const buttonWidth = Math.min(layout.boardWidth * 0.31, 214);
  const tileSize = layout.short ? 66 : layout.compact ? 78 : 96;
  return (
    <View testID="little-letters-board" style={s.root}>
      <CalmLearningBackground tone="alphabets" />
      <LessonExitButton
        size={toolSize}
        onBeforeExit={reset}
        testID="letters-exit"
      />
      {!library ? (
        <>
          <View
            style={[
              s.scene,
              {
                width: layout.contentWidth,
                height: layout.sceneHeight,
                gap: layout.gap,
              },
            ]}
          >
            <View
              style={{
                width: layout.guideWidth,
                height: "100%",
                justifyContent: "flex-end",
              }}
            >
              <Image
                testID="letter-guide"
                source={require("../assets/little-letters/guide-bear.png")}
                accessible={false}
                resizeMode="contain"
                style={{
                  width: "100%",
                  height: Math.min(
                    layout.sceneHeight - toolSize - 12,
                    layout.guideWidth * 1.65,
                  ),
                  marginBottom: layout.short ? 5 : 18,
                }}
              />
            </View>
            <View style={{ width: layout.boardWidth, gap: layout.gap }}>
              <View>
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
                      return (
                        <Pressable
                          key={letter.id}
                          testID={`letter-card-${letter.id}`}
                          accessibilityRole="button"
                          accessibilityLabel={`${selected ? "Current letter" : "Letter"} ${letter.name}`}
                          accessibilityState={{ selected }}
                          onPress={() => {
                            reset();
                            onSelect(letterIndex);
                          }}
                          style={({ pressed }) => [
                            s.menuCard,
                            {
                              width: layout.tabWidth,
                              height: Math.max(
                                44,
                                layout.tabsHeight -
                                  (selected ? 0 : layout.short ? 5 : 10),
                              ),
                              borderTopLeftRadius: layout.short ? 16 : 25,
                              borderTopRightRadius: layout.short ? 16 : 25,
                              backgroundColor: selected ? "#FFE07A" : "#FFFAF3",
                              borderColor: selected ? "#FFFFFF" : "#F0DFCE",
                              opacity: pressed ? 0.84 : 1,
                            },
                          ]}
                        >
                          <LittleLetterGlyph
                            id={letter.id}
                            size={Math.min(
                              layout.tabsHeight * 0.7,
                              layout.tabWidth * 0.67,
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
                  accessibilityLabel={`Explore ${item.name}, ${item.roman}. Next: ${nextLetterCue(cue)}.`}
                  onPress={explore}
                  style={[
                    s.board,
                    {
                      height: layout.boardHeight,
                      borderRadius: layout.short ? 26 : 40,
                    },
                  ]}
                >
                  <View
                    pointerEvents="none"
                    style={[s.stitch, { borderRadius: layout.short ? 20 : 32 }]}
                  />
                  <View pointerEvents="none" style={s.boardContents}>
                    <Animated.View
                      testID="focus-letter"
                      style={[
                        s.letterHalf,
                        {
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
                      <View
                        testID="focus-word"
                        style={{
                          height: layout.wordHeight,
                          width: "100%",
                          justifyContent: "center",
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.65}
                          style={{
                            fontFamily: fonts.urdu,
                            fontSize: layout.wordSize,
                            lineHeight: layout.wordHeight,
                            color: "#414C6B",
                            textAlign: "center",
                            writingDirection: "rtl",
                            includeFontPadding: false,
                          }}
                        >
                          {item.urdu}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              </View>
              <View style={[s.controls, { height: layout.controlHeight }]}>
                <ToyButton
                  icon="arrow-back"
                  label="Previous letter"
                  color="white"
                  disabled={index === 0}
                  width={layout.controlHeight}
                  height={layout.controlHeight}
                  onPress={onPrevious}
                />
                <ToyButton
                  icon="volume-high"
                  label={onAudioCue ? "Listen" : "Explore letter and word"}
                  caption={onAudioCue ? "Listen" : "Explore"}
                  testID="letter-listen"
                  width={buttonWidth}
                  height={layout.controlHeight}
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
                  caption={index === littleLetters.length - 1 ? "Play" : "Next"}
                  testID="letter-next"
                  width={buttonWidth}
                  height={layout.controlHeight}
                  onPress={onNext}
                />
              </View>
            </View>
            <View style={[s.tools, { gap: 8 }]}>
              <View
                ref={pickerRef}
                {...(Platform.OS === "web" ? { tabIndex: -1 } : {})}
              >
                <ToyButton
                  icon="grid"
                  label={`Choose a letter, ${index + 1} of ${littleLetters.length}`}
                  color="white"
                  testID="letter-picker"
                  width={toolSize}
                  height={toolSize}
                  onPress={() => {
                    reset();
                    setLibrary(true);
                  }}
                />
              </View>
            </View>
          </View>
          <View
            testID="letter-cue"
            accessibilityLiveRegion="polite"
            accessibilityLabel={cue || "Ready"}
            style={s.hiddenStatus}
          />
        </>
      ) : (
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
          style={[s.library, { padding: layout.edge }]}
        >
          <View style={s.libraryHeader}>
            <ToyButton
              icon="close"
              label="Close letter picker"
              width={toolSize}
              height={toolSize}
              onPress={closeLibrary}
            />
            <TextLabel urdu size={layout.short ? 26 : 34} color="#47758A">
              حروف
            </TextLabel>
            <View style={{ width: toolSize }} />
          </View>
          <ScrollView contentContainerStyle={s.letterGrid}>
            {littleLetters.map((letter, n) => (
              <Pressable
                key={letter.id}
                testID={`choose-letter-${letter.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${letter.name}, ${letter.roman}`}
                accessibilityState={{ selected: index === n }}
                onPress={() => {
                  onSelect(n);
                  closeLibrary();
                }}
                style={[
                  s.libraryTile,
                  { width: tileSize, height: tileSize },
                  index === n && s.selectedTile,
                ]}
              >
                <LittleLetterGlyph
                  id={letter.id}
                  size={tileSize - 22}
                  color={letterArtColors[letter.art]}
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8DDB5",
    ...(Platform.OS === "web" ? {} : { direction: "ltr" as const }),
  },
  scene: { flexDirection: "row", alignItems: "center" },
  tools: {
    position: "absolute",
    right: 0,
    top: 0,
    flexDirection: "row",
    zIndex: 10,
  },
  board: {
    backgroundColor: "#FFFCF7",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#B58050",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 3,
  },
  menu: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    alignSelf: "center",
  },
  menuCard: {
    borderWidth: 2,
    borderBottomWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 4,
  },
  stitch: {
    position: "absolute",
    top: 8,
    left: 8,
    right: 8,
    bottom: 8,
    borderWidth: 2,
    borderColor: "#F7DFC6",
    borderStyle: "dashed",
  },
  boardContents: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  letterHalf: { width: "48%", alignItems: "center", justifyContent: "center" },
  pictureHalf: { width: "52%", alignItems: "center", justifyContent: "center" },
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
  library: {
    flex: 1,
    width: "100%",
    maxWidth: 1100,
    gap: 14,
    backgroundColor: "#FFF9EFF5",
    borderRadius: 28,
    marginVertical: 12,
  },
  libraryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  letterGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    paddingBottom: 18,
  },
  libraryTile: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#EDDCC7",
    backgroundColor: "#FFFEFB",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedTile: { borderColor: "#51AE87", backgroundColor: "#F0FFF5" },
});
