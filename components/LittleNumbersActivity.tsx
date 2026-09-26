import React, { useEffect, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "../context/AppContext";
import {
  littleNumbers,
  numberActivityLayout,
  numberWindow,
} from "../data/little-numbers";
import { useActivitySize } from "./ActivityStage";
import { LessonExitButton, ToyButton } from "./LessonControls";
import { fonts } from "../theme";
import LittleNumberGlyph from "./LittleNumberGlyph";
import CountingObjects from "./CountingObjects";
import CalmLearningBackground from "./CalmLearningBackground";

export default function LittleNumbersActivity({
  index,
  onSelect,
  onNext,
}: {
  index: number;
  onSelect: (index: number) => void;
  onNext: () => void;
}) {
  const { width, height } = useActivitySize();
  const layout = numberActivityLayout(width, height);
  const item = littleNumbers[index];
  const objectLabel =
    item.value === 1 ? item.objectSingular : item.objectPlural;
  const [counted, setCounted] = useState(0);
  useEffect(() => setCounted(0), [index]);
  const toolSize = layout.short ? 50 : layout.compact ? 64 : 86;
  const numeralSize = Math.min(
    layout.numeralWidth * 0.82,
    layout.numeralHeight * 0.82,
  );
  const buttonWidth = Math.min(layout.boardWidth * 0.31, 360);
  const buttonCaptionSize = layout.short ? 13 : layout.compact ? 19 : 30;
  const buttonIconSize = layout.short ? 25 : layout.compact ? 31 : 43;
  const countNext = () =>
    setCounted((previous) => (previous >= item.value ? 1 : previous + 1));
  return (
    <View testID="little-numbers-board" style={s.root}>
      <CalmLearningBackground tone="numbers" />
      <LessonExitButton
        size={toolSize}
        inset={layout.short ? 10 : layout.compact ? 16 : 28}
        testID="numbers-exit"
      />
      <Image
        source={require("../assets/little-letters/guide-bear.png")}
        accessible={false}
        resizeMode="contain"
        style={[
          s.guide,
          {
            left: layout.edge,
            bottom: layout.edge + layout.controlHeight * 0.42,
            width: layout.guideWidth,
            height: layout.guideWidth * 1.5,
          },
        ]}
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
        <View style={[s.lessonColumn, { width: layout.boardWidth }]}>
          <View
            testID="number-menu"
            accessibilityLabel="Choose a number"
            style={[
              s.menu,
              {
                width: layout.tabsWidth,
                height: layout.tabsHeight,
                gap: layout.tabGap,
                marginBottom: layout.tabsBoardGap,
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
                  onPress={() => onSelect(numberIndex)}
                  style={({ pressed }) => [
                    s.menuCard,
                    {
                      width: layout.tabWidth,
                      height: Math.max(
                        44,
                        layout.tabsHeight - (selected ? 0 : 6),
                      ),
                      backgroundColor: numberTabPalette[numberIndex].background,
                      borderColor: selected ? "#FFD65B" : "#FFFFFFCC",
                      borderRadius: layout.short ? 15 : 24,
                      opacity: pressed ? 0.84 : 1,
                      transform: [{ scale: selected ? 1.035 : 1 }],
                    },
                    selected && s.selectedMenuCard,
                  ]}
                >
                  <LittleNumberGlyph
                    value={number.value}
                    size={Math.min(
                      layout.tabsHeight * 0.7,
                      layout.tabWidth * 0.67,
                    )}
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
              {
                width: layout.boardWidth,
                height: layout.boardHeight,
                borderRadius: layout.short ? 25 : 40,
              },
            ]}
          >
            <View style={[s.boardContents, { padding: layout.boardPadding }]}>
              <Pressable
                testID="focus-number"
                accessibilityRole="button"
                accessibilityLabel={`${item.value}, ${item.roman}. Count the ${objectLabel}`}
                onPress={countNext}
                style={{
                  width: layout.numeralWidth,
                  height: layout.numeralHeight,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <LittleNumberGlyph
                  value={item.value}
                  size={numeralSize}
                  color={item.accent}
                />
              </Pressable>
              <View
                pointerEvents="none"
                style={[
                  s.divider,
                  { height: Math.max(0, layout.boardHeight * 0.68) },
                ]}
              />
              <View
                style={{
                  width: layout.countWidth,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CountingObjects
                  value={item.value}
                  width={layout.countWidth}
                  height={layout.countHeight}
                  counted={counted}
                  onCount={setCounted}
                />
                <View
                  testID="number-word"
                  style={{
                    height: layout.wordHeight,
                    width: "100%",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{
                      fontFamily: fonts.urdu,
                      fontSize: layout.wordSize,
                      lineHeight: layout.wordHeight,
                      textAlign: "center",
                      writingDirection: "rtl",
                      color: "#4D5472",
                      includeFontPadding: false,
                    }}
                  >
                    {item.urdu}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View
            style={[
              s.controls,
              { height: layout.controlHeight, marginTop: layout.gap },
            ]}
          >
            <ToyButton
              icon="hand-left"
              label={`Count the ${objectLabel} one by one`}
              caption="Count"
              testID="number-count"
              width={buttonWidth}
              height={layout.controlHeight}
              iconSize={buttonIconSize}
              captionSize={buttonCaptionSize}
              onPress={countNext}
            />
            <ToyButton
              icon={index === 9 ? "checkmark" : "arrow-forward"}
              label={index === 9 ? "Play number matching game" : "Next number"}
              caption={index === 9 ? "Play" : "Next"}
              color="green"
              testID="number-next"
              width={buttonWidth}
              height={layout.controlHeight}
              iconSize={buttonIconSize}
              captionSize={buttonCaptionSize}
              onPress={onNext}
            />
          </View>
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
        style={s.hiddenStatus}
      />
    </View>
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
  root: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EDF3E9",
    ...(Platform.OS === "web" ? {} : { direction: "ltr" as const }),
  },
  scene: { alignItems: "center", justifyContent: "center" },
  lessonColumn: { alignItems: "center" },
  guide: { position: "absolute", zIndex: 3 },
  menu: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    zIndex: 1,
  },
  menuCard: {
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#477C98",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    shadowOpacity: 0.14,
    elevation: 3,
  },
  selectedMenuCard: {
    borderWidth: 4,
    shadowColor: "#D8A832",
    shadowOpacity: 0.22,
    elevation: 5,
  },
  board: {
    backgroundColor: "#FFFCF6",
    borderWidth: 5,
    borderColor: "#FFD76B",
    zIndex: 2,
    shadowColor: "#547A66",
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    shadowOpacity: 0.17,
    elevation: 5,
  },
  boardContents: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    width: 1.5,
    marginHorizontal: 0,
    backgroundColor: "#EDE3D7",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    gap: 10,
  },
  hiddenStatus: {
    position: "absolute",
    height: 1,
    width: 1,
    overflow: "hidden",
  },
});
