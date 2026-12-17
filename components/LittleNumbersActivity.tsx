import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppState, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { appAudio, playAudioSafely } from "../audio/app-audio";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { useApp } from "../context/AppContext";
import {
  countedNumberAtTime,
  littleNumbers,
  numberWindow,
} from "../data/little-numbers";
import { LessonExitButton, ToyButton } from "./LessonControls";
import { fonts } from "../theme";
import LittleNumberGlyph from "./LittleNumberGlyph";
import CountingObjects from "./CountingObjects";
import CalmLearningBackground from "./CalmLearningBackground";
import ScreenStage from "./ScreenStage";
import { getFoundationsStageLayout } from "../theme/responsive-foundations";
import { numberAudioSources } from "../data/little-number-audio-sources";

export default function LittleNumbersActivity({
  index,
  onSelect,
  onNext,
}: {
  index: number;
  onSelect: (index: number) => void;
  onNext: () => void;
}) {
  const { progress } = useApp();
  const item = littleNumbers[index];
  const objectLabel =
    item.value === 1 ? item.objectSingular : item.objectPlural;
  const [counted, setCounted] = useState(0);
  const player = useAudioPlayer(null, { updateInterval: 40 });
  const audioStatus = useAudioPlayerStatus(player);
  const active = useRef(true);
  const request = useRef(0);
  const voiceOwner = useRef(Symbol("counting-voice"));
  useLayoutEffect(() => {
    active.current = true;
    return () => { active.current = false; request.current++; };
  }, []);
  useEffect(() => {
    appAudio.narration(voiceOwner.current, audioStatus.playing);
    return () => appAudio.narration(voiceOwner.current, false);
  }, [audioStatus.playing]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (active.current && state !== "active") { request.current++; player.pause(); }
    });
    return () => subscription.remove();
  }, [player]);
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "duckOthers",
      allowsRecording: false,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => {});
  }, []);
  useEffect(() => {
    request.current++;
    player.pause();
    setCounted(0);
    player.replace(numberAudioSources[index]);
    if (progress.sound && numberAudioSources[index] != null) playAudioSafely(player);
  }, [index, player, progress.sound]);
  const lastCount = useRef(0);
  useEffect(() => {
    if (counted > lastCount.current) appAudio.play("count-tick");
    lastCount.current = counted;
  }, [counted]);
  useEffect(() => {
    if (!audioStatus.playing && !audioStatus.didJustFinish) return;
    const synchronizedCount = countedNumberAtTime(
      index,
      audioStatus.currentTime * 1000,
    );
    setCounted((previous) =>
      previous === synchronizedCount ? previous : synchronizedCount,
    );
  }, [
    audioStatus.currentTime,
    audioStatus.didJustFinish,
    audioStatus.playing,
    index,
  ]);
  const countNext = () =>
    setCounted((previous) => (previous >= item.value ? 1 : previous + 1));
  const playNarration = async () => {
    appAudio.play("replay");
    if (!progress.sound || numberAudioSources[index] == null) {
      countNext();
      return;
    }
    setCounted(0);
    const currentRequest = ++request.current;
    try {
      player.pause();
      await player.seekTo(0);
      if (active.current && currentRequest === request.current && progress.sound) playAudioSafely(player);
    } catch {}
  };
  return (
    <ScreenStage
      testID="little-numbers-board"
      background={<CalmLearningBackground tone="numbers" />}
      compose={(metrics) =>
        getFoundationsStageLayout(
          metrics,
          "numbers",
          item.value,
          item.urdu.length,
        )
      }
      overlay={(layout) => (
        <LessonExitButton
          size={layout.exitSize}
          inset={layout.exitInset}
          layout={layout.exitButtonLayout}
          testID="numbers-exit"
          onBeforeExit={() => player.pause()}
        />
      )}
    >
      {(layout) => (
        <View
          style={[
            s.scene,
            {
              flexDirection: layout.stacked ? "column" : "row",
              alignItems: layout.stacked ? "center" : "flex-end",
              gap: layout.sceneGap,
            },
          ]}
        >
          {layout.guideVisible && (
            <View
              pointerEvents="none"
              style={{ width: layout.guideWidth, height: layout.guideHeight }}
            >
              <Image
                source={require("../assets/little-letters/guide-bear.webp")}
                accessible={false}
                resizeMode="contain"
                style={{ width: "100%", height: "100%" }}
              />
            </View>
          )}
          <View style={{ width: layout.boardWidth, gap: layout.gap }}>
            <View
              testID="number-menu"
              accessibilityLabel="Choose a number, from right to left"
              style={[
                s.menu,
                {
                  width: layout.tabsWidth,
                  height: layout.tabsHeight,
                  gap: layout.tabGap,
                },
              ]}
            >
              {numberWindow(index, layout.visibleCount).map((numberIndex) => {
                const number = littleNumbers[numberIndex];
                const selected = numberIndex === index;
                return (
                  <Pressable
                    key={number.id}
                    testID={`number-card-${number.value}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${selected ? "Current number" : "Number"} ${number.value}, ${number.roman}`}
                    accessibilityState={{ selected }}
                    onPress={() => { appAudio.play("card-select"); onSelect(numberIndex); }}
                    style={({ pressed }) => [
                      s.menuCard,
                      {
                        width: layout.tabWidth,
                        height: layout.tabsHeight,
                        backgroundColor:
                          numberTabPalette[numberIndex].background,
                        borderColor: selected ? "#FFD65B" : "#FFFFFFCC",
                        borderRadius: layout.radius.picture,
                        borderWidth: selected
                          ? layout.selectedMenuBorderWidth
                          : layout.menuBorderWidth,
                        opacity: pressed ? 0.84 : 1,
                      },
                      selected && s.selectedMenuCard,
                    ]}
                  >
                    <LittleNumberGlyph
                      value={number.value}
                      size={layout.tabGlyphSize}
                      color={numberTabPalette[numberIndex].foreground}
                    />
                  </Pressable>
                );
              })}
            </View>
            <View
              testID="number-learning-card"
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
                style={[
                  s.boardContents,
                  {
                    flexDirection: layout.numberStacked ? "column" : "row",
                    gap: layout.numberStacked ? layout.gap : 0,
                  },
                ]}
              >
                <Pressable
                  testID="focus-number"
                  accessibilityRole="button"
                  accessibilityLabel={`${item.value}, ${item.roman}. Listen and count the ${objectLabel}`}
                  onPress={() => void playNarration()}
                  style={{
                    width: layout.numberStacked
                      ? layout.innerWidth
                      : layout.numeralWidth,
                    height: layout.numeralHeight,
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    gap: layout.gap,
                    flexShrink: 0,
                  }}
                >
                  <LittleNumberGlyph
                    value={item.value}
                    size={layout.numeralSize}
                    color={item.accent}
                  />
                  {layout.numberStacked && (
                    <Text
                      testID="number-word"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      accessibilityLanguage="ur"
                      maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                      style={{
                        fontFamily: fonts.urdu,
                        fontSize: layout.wordSize,
                        lineHeight: layout.wordLineHeight,
                        flexShrink: 1,
                        textAlign: "center",
                        writingDirection: "rtl",
                        color: "#4D5472",
                        includeFontPadding: true,
                      }}
                    >
                      {item.urdu}
                    </Text>
                  )}
                </Pressable>
                {!layout.numberStacked && (
                  <View
                    pointerEvents="none"
                    style={{
                      width: layout.dividerWidth,
                      height: "68%",
                      backgroundColor: "#EDE3D7",
                    }}
                  />
                )}
                <View
                  style={{
                    width: layout.countWidth,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: layout.gap,
                  }}
                >
                  <CountingObjects
                    value={item.value}
                    width={layout.countWidth}
                    height={layout.countHeight}
                    counted={counted}
                    onCount={setCounted}
                    animate={progress.motion}
                    layout={layout.countLayout}
                    decoration={layout.countDecoration}
                  />
                  {!layout.numberStacked && (
                    <Text
                      testID="number-word"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      accessibilityLanguage="ur"
                      maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                      style={{
                        fontFamily: fonts.urdu,
                        fontSize: layout.wordSize,
                        lineHeight: layout.wordLineHeight,
                        width: "100%",
                        textAlign: "center",
                        writingDirection: "rtl",
                        color: "#4D5472",
                        includeFontPadding: true,
                      }}
                    >
                      {item.urdu}
                    </Text>
                  )}
                </View>
              </View>
            </View>
            <View style={[s.controls, { gap: layout.gap }]}>
              <ToyButton
                icon="hand-left"
                label={`Listen and count the ${objectLabel} one by one`}
                caption="Count"
                testID="number-count"
                width={layout.buttonWidth}
                height={layout.buttonHeight}
                layout={layout.buttonLayout}
                onPress={() => void playNarration()}
              />
              <ToyButton
                icon={index === 9 ? "checkmark" : "arrow-forward"}
                label={
                  index === 9 ? "Play number matching game" : "Next number"
                }
                caption={index === 9 ? "Play" : "Next"}
                color="green"
                testID="number-next"
                width={layout.buttonWidth}
                height={layout.buttonHeight}
                layout={layout.buttonLayout}
                onPress={onNext}
              />
            </View>
          </View>
          <View
            testID="number-count-status"
            accessibilityLiveRegion="polite"
            accessibilityLabel={
              counted
                ? `Counted ${counted} of ${item.value} ${objectLabel}`
                : `${item.value} ${objectLabel}. Ready to count`
            }
            style={{
              position: "absolute",
              bottom: 0,
              width: layout.statusSize,
              height: layout.statusSize,
              overflow: "hidden",
            }}
          />
        </View>
      )}
    </ScreenStage>
  );
}

const numberTabPalette = [
  { background: "#FFE490", foreground: "#5D4AB7" },
  { background: "#FFC7D4", foreground: "#D83F5D" },
  { background: "#CFAAF5", foreground: "#6C43BE" },
  { background: "#A9DCF8", foreground: "#237EBA" },
  { background: "#ACEDC8", foreground: "#16876E" },
  { background: "#FFC295", foreground: "#CF5E12" },
  { background: "#FFB6C5", foreground: "#DC405A" },
  { background: "#A9DDF8", foreground: "#267DB7" },
  { background: "#D2B5F5", foreground: "#6747B8" },
  { background: "#B6E9A4", foreground: "#218E48" },
] as const;
const s = StyleSheet.create({
  scene: {
    flex: 1,
    minHeight: 0,
    justifyContent: "center",
    direction: "ltr",
    backgroundColor: "transparent",
  },
  menu: {
    flexDirection: "row-reverse",
    direction: "ltr",
    alignItems: "center",
  },
  menuCard: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#477C98",
    shadowOpacity: 0.14,
  },
  selectedMenuCard: { shadowColor: "#D8A832", shadowOpacity: 0.22 },
  board: {
    backgroundColor: "#FFFCF6",
    borderColor: "#FFD76B",
    shadowColor: "#547A66",
  },
  boardContents: {
    flex: 1,
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "center",
  },
  controls: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
});
