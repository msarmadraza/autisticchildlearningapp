import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "../context/AppContext";
import { littleDays } from "../data/little-days";
import { finishActivity } from "../data/progress";
import { daysAudioSources } from "../data/learn-audio-sources";
import { fonts } from "../theme";
import {
  CalendarStageLayout,
  getCalendarRows,
  getCalendarStageLayout,
} from "../theme/responsive-calendar";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton } from "./LessonControls";
import Mascot from "./Mascot";
import ScreenStage from "./ScreenStage";
import { Icon } from "./ui";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";
import LessonCompletionCue, {
  useLessonCompletionCue,
} from "./LessonCompletionCue";

const images: Record<string, number> = {
  monday: require("../assets/little-days/monday.webp"),
  tuesday: require("../assets/little-days/tuesday.webp"),
  wednesday: require("../assets/little-days/wednesday.webp"),
  thursday: require("../assets/little-days/thursday.webp"),
  friday: require("../assets/little-days/friday.webp"),
  saturday: require("../assets/little-days/saturday.webp"),
  sunday: require("../assets/little-days/sunday.webp"),
};

export default function LittleDaysActivity() {
  const { progress, updateProgress } = useApp();
  const [selected, setSelected] = useState(0);
  const [audioMessage, setAudioMessage] = useState("");
  const visited = useRef(new Set<number>([0]));
  const saved = useRef(false);
  const completion = useLessonCompletionCue();
  const cardFocus = useRef(
    littleDays.map((_, index) => new Animated.Value(index === 0 ? 1 : 0)),
  ).current;
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(
    daysAudioSources[littleDays[selected].id],
    progress.sound,
  );
  const speaking = audioStatus.playing ? selected : null;
  useEffect(() => {
    setAudioMessage("");
  }, [progress.sound]);
  useEffect(() => {
    if (!progress.motion) {
      cardFocus.forEach((focus, index) =>
        focus.setValue(index === selected ? 1 : 0),
      );
      return;
    }
    const animation = Animated.parallel(
      cardFocus.map((focus, index) =>
        Animated.timing(focus, {
          toValue: index === selected ? 1 : 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ),
    );
    animation.start();
    return () => animation.stop();
  }, [cardFocus, progress.motion, selected]);

  const select = (index: number) => {
    appAudio.play("card-select");
    completion.dismiss();
    const wasSpeaking = speaking === index;
    stop();
    setSelected(index);
    setAudioMessage("");
    visited.current.add(index);
    if (visited.current.size === littleDays.length && !saved.current) {
      saved.current = true;
      updateProgress(finishActivity(progress, "lesson-days", 3));
      completion.show(progress.completed.includes("lesson-days") ? 0 : 3);
    }
    if (wasSpeaking) return;
    if (!progress.sound) {
      setAudioMessage("آواز بند ہے");
      return;
    }
    if (selected === index) void replay();
  };

  const renderCard = (
    index: number,
    layout: CalendarStageLayout,
    hero = false,
  ) => {
    const part = littleDays[index];
    const fontSize = cardFocus[index].interpolate({
      inputRange: [0, 1],
      outputRange: [layout.compactFontSize, layout.heroFontSize],
    });
    const lineHeight = cardFocus[index].interpolate({
      inputRange: [0, 1],
      outputRange: [
        layout.compactFontSize * layout.urduLineHeight,
        layout.heroFontSize * layout.urduLineHeight,
      ],
    });
    return (
      <Animated.View
        key={part.id}
        style={[
          s.cardSlot,
          layout.shadow,
          {
            width: hero ? layout.heroWidth : layout.tileWidth,
            height: hero ? layout.heroHeight : layout.tileHeight,
            borderWidth: layout.borderWidth,
            borderRadius: layout.radius.card,
            borderColor: cardFocus[index].interpolate({
              inputRange: [0, 1],
              outputRange: ["#FFFFFF", "#7FC8F4"],
            }),
            shadowOpacity: cardFocus[index].interpolate({
              inputRange: [0, 1],
              outputRange: [0.14, 0.24],
            }),
          },
        ]}
      >
        <Pressable
          testID={`day-card-${part.id}`}
          accessibilityRole="button"
          accessibilityLabel={`${part.urdu} کا نام سنیں`}
          accessibilityState={{ selected: selected === index }}
          onPress={() => void select(index)}
          style={({ pressed }) => [
            s.card,
            {
              padding: layout.padding,
              borderRadius: layout.radius.picture,
              opacity: pressed ? 0.86 : 1,
              transform: [{ scale: pressed && progress.motion ? 0.96 : 1 }],
            },
          ]}
        >
          <View
            style={[
              s.art,
              {
                backgroundColor: part.tint,
                borderRadius: layout.radius.picture,
              },
            ]}
          >
            <Image
              source={images[part.id]}
              accessible={false}
              resizeMode="contain"
              style={{ width: "82%", height: "82%" }}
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
                  backgroundColor: speaking === index ? "#368DCF" : "#EAF6FF",
                },
              ]}
            >
              <Icon
                name={speaking === index ? "stop" : "volume-high"}
                size={layout.speakerIconSize}
                color={speaking === index ? "#FFFFFF" : "#347FB8"}
              />
            </View>
            {selected === index && !!audioMessage && (
              <Text
                testID="day-audio-status"
                accessibilityLiveRegion="polite"
                maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  s.status,
                  {
                    fontSize: layout.statusFontSize,
                    lineHeight: layout.statusFontSize * layout.urduLineHeight,
                  },
                ]}
              >
                {audioMessage}
              </Text>
            )}
          </View>
          <Animated.Text
            testID={`day-label-${part.id}`}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
            accessibilityLanguage="ur"
            style={[s.word, { fontSize, lineHeight }]}
          >
            {part.urdu}
          </Animated.Text>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <ScreenStage
      testID="little-days-board"
      background={<CalmLearningBackground tone="days" />}
      compose={(metrics) => getCalendarStageLayout(metrics, "days")}
      overlay={(layout, metrics) => (
        <>
          <LessonExitButton
            size={layout.exitSize}
            inset={layout.exitInset}
            layout={layout.exitButtonLayout}
            onBeforeExit={stop}
            testID="days-exit"
          />
          <LessonCompletionCue
            label="Days"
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
            s.composition,
            {
              flexDirection: layout.stacked ? "column" : "row",
              gap: layout.sceneGap,
            },
          ]}
        >
          {layout.guideVisible && (
            <View
              testID="days-bhalu"
              pointerEvents="none"
              style={[
                s.guide,
                { width: layout.guideWidth, height: layout.guideHeight },
              ]}
            >
              <Mascot mood="curious" size={layout.guideSize} />
            </View>
          )}
          <View
            testID="days-menu"
            style={[
              s.board,
              {
                width: layout.boardWidth,
                flexDirection: layout.stacked ? "column" : "row",
                gap: layout.gap,
              },
            ]}
          >
            {renderCard(selected, layout, true)}
            <View
              accessibilityLabel="Other days in week order, from right to left"
              style={{ gap: layout.gap }}
            >
              {getCalendarRows(littleDays.length, layout.columns, selected).map(
                (row, rowIndex) => (
                  <View key={rowIndex} style={[s.row, { gap: layout.gap }]}>
                    {row.map((index) => renderCard(index, layout))}
                  </View>
                ),
              )}
            </View>
          </View>
        </View>
      )}
    </ScreenStage>
  );
}

const s = StyleSheet.create({
  composition: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    direction: "ltr",
    backgroundColor: "transparent",
  },
  board: { alignItems: "center", justifyContent: "center", direction: "ltr" },
  guide: { alignItems: "center", justifyContent: "flex-end" },
  row: {
    flexDirection: "row-reverse",
    direction: "ltr",
    justifyContent: "center",
  },
  cardSlot: { backgroundColor: "#FFFFFF" },
  card: { flex: 1, minHeight: 0 },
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
    color: "#163D67",
    flexShrink: 1,
  },
  speaker: {
    position: "absolute",
    end: 0,
    top: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  status: {
    position: "absolute",
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: "#FFFFFFF2",
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    color: "#32563D",
    textAlign: "center",
    includeFontPadding: true,
  },
});
