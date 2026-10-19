import { appAudio } from "../audio/app-audio";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "../context/AppContext";
import { littleAnimals, nextAnimal } from "../data/little-animals";
import { finishActivity } from "../data/progress";
import { animalsAudioSources } from "../data/learn-audio-sources";
import { fonts } from "../theme";
import { getAnimalStageLayout } from "../theme/responsive-vocabulary";
import { responsiveConfig } from "../theme/responsive";
import ScreenStage from "./ScreenStage";
import CalmLearningBackground from "./CalmLearningBackground";
import { LessonExitButton, ToyButton } from "./LessonControls";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";
import LessonCompletionCue, {
  useLessonCompletionCue,
} from "./LessonCompletionCue";

const images: Record<string, number> = {
  parrot: require("../assets/little-animals/parrot.webp"),
  peacock: require("../assets/little-animals/peacock.webp"),
  duck: require("../assets/little-animals/duck.webp"),
  sparrow: require("../assets/little-animals/sparrow.webp"),
  elephant: require("../assets/little-animals/elephant.webp"),
  rabbit: require("../assets/little-animals/rabbit.webp"),
  cat: require("../assets/little-animals/cat.webp"),
  lion: require("../assets/little-animals/lion.webp"),
  goat: require("../assets/little-animals/goat.webp"),
};

export default function LittleAnimalsActivity() {
  const { progress, updateProgress } = useApp();
  const [index, setIndex] = useState(0);
  const [audioMessage, setAudioMessage] = useState("");
  const visited = useRef(new Set([0]));
  const rewardSaved = useRef(false);
  const completion = useLessonCompletionCue();
  const pulse = useRef(new Animated.Value(1)).current;
  const item = littleAnimals[index];
  const {
    status: audioStatus,
    stop,
    replay,
  } = useRecordedLessonAudio(animalsAudioSources[item.id], progress.sound);
  const speaking = audioStatus.playing;
  useEffect(() => {
    setAudioMessage("");
  }, [index, progress.sound]);
  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(1);
    if (progress.motion) {
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.96,
          duration: 70,
          useNativeDriver: true,
        }),
        Animated.spring(pulse, {
          toValue: 1,
          speed: 18,
          bounciness: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
    return () => pulse.stopAnimation();
  }, [index, progress.motion, pulse]);

  const select = (next: number) => {
    appAudio.play("card-select");
    completion.dismiss();
    stop();
    setAudioMessage("");
    setIndex(next);
    visited.current.add(next);
    if (visited.current.size === littleAnimals.length && !rewardSaved.current) {
      rewardSaved.current = true;
      updateProgress(finishActivity(progress, "lesson-animals", 3));
      completion.show(progress.completed.includes("lesson-animals") ? 0 : 3);
    }
  };
  const listen = () => {
    appAudio.play("replay");
    if (speaking) {
      stop();
      return;
    }
    if (!progress.sound) {
      setAudioMessage("آواز بند ہے");
      return;
    }
    setAudioMessage("");
    void replay();
  };

  return (
    <ScreenStage
      testID="little-animals-board"
      background={<CalmLearningBackground tone="animals" />}
      compose={(metrics) => getAnimalStageLayout(metrics, littleAnimals.length)}
      overlay={(l, metrics) => (
        <>
          <LessonExitButton
            size={l.exitSize}
            inset={l.exitInset}
            layout={l.exitButtonLayout}
            onBeforeExit={stop}
            testID="animals-exit"
          />
          <LessonCompletionCue
            label="Animals"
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
              style={{
                width: l.guideWidth,
                height: l.guideHeight,
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              <View
                pointerEvents="none"
                style={[
                  s.mascotShadow,
                  {
                    bottom: 0,
                    width: "72%",
                    height: responsiveConfig.shadow.mascotHeight,
                  },
                ]}
              />
              <Image
                testID="animal-guide-bear"
                source={require("../assets/little-animals/guide-bear-explorer-v2.webp")}
                accessible
                accessibilityLabel="Bhalu the wildlife explorer"
                resizeMode="contain"
                style={{
                  width: "100%",
                  height: "100%",
                }}
              />
            </View>
          )}
          <View style={{ width: l.mainWidth, gap: l.gap }}>
            <Animated.View
              testID="animal-main-card"
              style={[
                s.hero,
                {
                  height: l.cardHeight,
                  borderRadius: l.cardRadius,
                  borderWidth: l.borderWidth,
                  padding: l.padding,
                  transform: [{ scale: pulse }],
                },
              ]}
            >
              <Image
                testID="animal-main-image"
                source={images[item.id]}
                accessible
                accessibilityLabel={item.urdu}
                resizeMode="contain"
                style={{
                  width: "88%",
                  flex: 1,
                  minHeight: 0,
                }}
              />
              {!!audioMessage && (
                <Text
                  testID="animal-audio-status"
                  accessibilityLiveRegion="polite"
                  accessibilityLanguage="ur"
                  maxFontSizeMultiplier={l.maxFontSizeMultiplier}
                  style={[
                    s.urdu,
                    {
                      fontSize: l.statusFontSize,
                      lineHeight: l.statusLineHeight,
                      color: "#32563D",
                    },
                  ]}
                >
                  {audioMessage}
                </Text>
              )}
              <Text
                testID="animal-name"
                accessibilityLiveRegion="polite"
                accessibilityLanguage="ur"
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={l.maxFontSizeMultiplier}
                style={[
                  s.urdu,
                  s.name,
                  {
                    width: "100%",
                    fontSize: l.heroFontSize,
                    lineHeight: l.heroLineHeight,
                  },
                ]}
              >
                {item.urdu}
              </Text>
            </Animated.View>
            <View style={[s.actions, { gap: l.gap }]}>
              <ToyButton
                testID="animal-listen"
                label={speaking ? "آواز روکیں" : `${item.urdu} کا نام سنیں`}
                icon={speaking ? "stop" : "volume-high"}
                caption={speaking ? "Stop" : "Listen"}
                onPress={listen}
                width={l.buttonWidth}
                height={l.buttonHeight}
                layout={l.buttonLayout}
              />
              <ToyButton
                testID="animal-next"
                label="اگلا جانور یا پرندہ"
                icon="arrow-forward"
                caption="Next"
                color="green"
                onPress={() => select(nextAnimal(index))}
                width={l.buttonWidth}
                height={l.buttonHeight}
                layout={l.buttonLayout}
              />
            </View>
          </View>
          <ScrollView
            testID="animal-menu"
            style={[
              s.menuViewport,
              { width: l.menuWidth, height: l.menuHeight, flexShrink: 0 },
            ]}
            contentContainerStyle={[
              s.menu,
              { gap: l.gap, paddingBottom: l.gap },
            ]}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {Array.from({ length: l.menuRows }, (_, rowIndex) => (
              <View key={rowIndex} style={[s.menuRow, { gap: l.gap }]}>
                {littleAnimals
                  .slice(
                    rowIndex * l.menuColumns,
                    (rowIndex + 1) * l.menuColumns,
                  )
                  .map((animal, column) => {
                    const n = rowIndex * l.menuColumns + column;
                    return (
                      <Pressable
                        key={animal.id}
                        testID={`animal-card-${animal.id}`}
                        accessibilityRole="button"
                        accessibilityLabel={animal.urdu}
                        accessibilityState={{ selected: index === n }}
                        onPress={() => select(n)}
                        style={({ pressed }) => [
                          s.menuCard,
                          {
                            width: l.tileWidth,
                            height: l.tileHeight,
                            justifyContent: "center",
                            paddingHorizontal: l.padding,
                            borderRadius: l.artRadius,
                            borderWidth: l.borderWidth,
                            borderColor: index === n ? "#87C854" : "#FFFFFF",
                            transform: [{ scale: pressed ? 0.97 : 1 }],
                          },
                        ]}
                      >
                        <Image
                          source={images[animal.id]}
                          accessible={false}
                          resizeMode="contain"
                          style={{
                            width: l.menuPictureSize,
                            height: l.menuPictureSize,
                          }}
                        />
                        <Text
                          accessibilityLanguage="ur"
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          maxFontSizeMultiplier={l.maxFontSizeMultiplier}
                          style={[
                            s.urdu,
                            s.menuName,
                            {
                              fontSize: l.fontSize,
                              lineHeight: l.lineHeight,
                            },
                          ]}
                        >
                          {animal.urdu}
                        </Text>
                        {index === n && <View style={s.selectedDot} />}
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
  urdu: { fontFamily: fonts.urdu, writingDirection: "rtl" },
  hero: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FFF3D7",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#6A8650",
    shadowOpacity: 0.13,
    shadowRadius: responsiveConfig.shadow.cardRadius,
    shadowOffset: { width: 0, height: responsiveConfig.shadow.cardOffset },
    elevation: responsiveConfig.shadow.elevation,
  },
  name: { color: "#623B20", textAlign: "center" },
  actions: { flexDirection: "row", direction: "ltr" },
  mascotShadow: {
    position: "absolute",
    borderRadius: responsiveConfig.radii.button,
    backgroundColor: "#315D2938",
  },
  menuViewport: { overflow: "hidden" },
  menu: { alignItems: "center" },
  menuRow: { flexDirection: "row", direction: "ltr", alignItems: "center" },
  menuCard: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    shadowColor: "#739350",
    shadowOpacity: 0.12,
    shadowRadius: responsiveConfig.shadow.panelRadius,
    shadowOffset: { width: 0, height: responsiveConfig.shadow.panelOffset },
    elevation: responsiveConfig.shadow.elevation,
  },
  menuName: { flex: 1, textAlign: "center", color: "#64452F" },
  selectedDot: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#76B849",
  },
});
