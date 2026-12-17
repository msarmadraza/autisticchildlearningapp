import React, { useEffect, useRef } from "react";
import { Animated, View, StyleSheet } from "react-native";
import { useApp } from "../context/AppContext";
import {
  Screen,
  TextLabel,
  Tap,
  Icon,
  Mascot,
  SpeechBubble,
  Button,
} from "../components/ui";
import { colors } from "../theme";
import { stickerArt } from "./GardenScreen";
import Picture from "../components/Picture";
import { gameAudioSources } from "../data/game-audio-sources";
import { useRecordedLessonAudio } from "../components/useRecordedLessonAudio";
import { appAudio } from "../audio/app-audio";
import {
  REVIEW_PROMPT_DELAY_MS,
  markReviewPrompted,
  shouldRequestReview,
} from "../data/app-review";
import { requestInAppReview } from "../components/app-review";

const gameCompletionAudio: Record<string, number> = {
  "game-balloon-pop": gameAudioSources.balloonPop.complete,
  "game-jor-tor": gameAudioSources.jorTor.complete,
  "game-letter-match": gameAudioSources.letterMatch.complete,
  "game-match": gameAudioSources.picturePals.complete,
  "game-memory": gameAudioSources.peekabooPairs.complete,
};

export default function CelebrationScreen() {
  const { route, progress, navigate, updateProgress } = useApp();
  const params = route.params || {};
  const earned = typeof params.stars === "number" ? params.stars : 0;
  const sticker =
    typeof params.sticker === "string" ? stickerArt[params.sticker] : undefined;
  const activityId = typeof params.id === "string" ? params.id : "";
  const completionSource = gameCompletionAudio[activityId] ?? null;
  useRecordedLessonAudio(
    completionSource,
    progress.sound,
    true,
    activityId,
    160,
  );
  // The one place the app asks to be rated on its own: a grown-up is looking at
  // a finished activity, which is the only honest moment to ask. Gated hard in
  // data/app-review.ts, fired once per celebration, and silent if Play declines.
  useEffect(() => {
    if (!shouldRequestReview(progress)) return;
    const timer = setTimeout(() => {
      void requestInAppReview().then((asked) => {
        if (asked) updateProgress(markReviewPrompted(progress));
      });
    }, REVIEW_PROMPT_DELAY_MS);
    return () => clearTimeout(timer);
    // Deliberately mount-only: the decision is made once, on the progress as it
    // stood when this celebration opened.
  }, []);

  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    appAudio.play(params.levelUp ? "level-up" : "lesson-complete");
    const timers = Array.from({ length: Math.min(3, Math.max(0, earned)) }, (_, i) =>
      setTimeout(() => appAudio.play("star-collect"), 1150 + i * 430));
    return () => timers.forEach(clearTimeout);
  }, [activityId, earned, params.levelUp]);
  useEffect(() => {
    if (!progress.motion) {
      rise.setValue(1);
      return;
    }
    rise.setValue(0);
    Animated.timing(rise, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
    return () => rise.stopAnimation();
  }, [progress.motion]);
  const replay = () => {
    if (params.replay?.name) navigate(params.replay.name, params.replay.params);
    else navigate("learn");
  };
  return (
    <Screen background="#FFFCF3">
      <View style={styles.content}>
        <View style={styles.top}>
          <Tap
            onPress={() => navigate("home")}
            label="Back to home"
            style={styles.close}
          >
            <Icon name="close" size={23} color={colors.muted} />
          </Tap>
          <View style={styles.total}>
            <Icon name="star" color="#DFA636" size={17} />
            <TextLabel size={15} weight="extra">
              {progress.stars}
            </TextLabel>
          </View>
        </View>
        <View style={styles.stage}>
          <View style={styles.halo} />
          {Array.from({ length: 16 }, (_, i) => (
            <Animated.View
              key={i}
              style={{
                position: "absolute",
                left: `${7 + ((i * 29) % 88)}%`,
                top: 17 + ((i * 23) % 187),
                width: i % 3 === 0 ? 11 : 6,
                height: i % 3 === 0 ? 11 : 14,
                borderRadius: i % 2 ? 3 : 8,
                backgroundColor: [
                  colors.yellow,
                  "#B0D5C4",
                  colors.coral,
                  colors.purple,
                  colors.blue,
                ][i % 5],
                opacity: rise,
                transform: [
                  {
                    translateY: rise.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-35 - i * 3, 0],
                    }),
                  },
                  { rotate: `${i * 47}deg` },
                ],
              }}
            />
          ))}
          <View style={styles.starArc}>
            <View style={{ transform: [{ rotate: "-15deg" }], marginTop: 17 }}>
              <Icon name="star" size={35} color="#E9B341" />
            </View>
            <Icon name="star" size={55} color="#F4C750" />
            <View style={{ transform: [{ rotate: "15deg" }], marginTop: 17 }}>
              <Icon name="star" size={35} color="#E9B341" />
            </View>
          </View>
          <Mascot mood="celebrating" size={224} />
        </View>
        <View style={styles.heading}>
          <TextLabel urdu size={39} color={colors.tealDark}>
            شاباش!
          </TextLabel>
          <TextLabel size={32} weight="black" style={{ textAlign: "center" }}>
            {earned > 0 ? "Look at you grow!" : "Lovely exploring, again!"}
          </TextLabel>
          <TextLabel
            size={15}
            color={colors.muted}
            style={{ textAlign: "center", marginTop: 7 }}
          >
            {params.label || "A little adventure"} · Complete
          </TextLabel>
        </View>
        <View style={styles.rewardRow}>
          <View style={styles.rewardIcon}>
            <Icon
              name={earned > 0 ? "star" : "heart"}
              size={28}
              color={earned > 0 ? "#CF9A33" : colors.coral}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextLabel size={19} weight="extra">
              {earned > 0
                ? `${earned} happy stars for your garden`
                : "A little practice, a little more magic"}
            </TextLabel>
            <TextLabel size={12} color={colors.muted} style={{ marginTop: 4 }}>
              {earned > 0
                ? "You tried, you explored, you did it."
                : "This adventure’s stars are already safe in your collection."}
            </TextLabel>
          </View>
        </View>
        {sticker && (
          <Tap
            onPress={() => navigate("garden")}
            label={`Place your new ${sticker.name} sticker`}
            style={styles.stickerCard}
          >
            <View
              style={[styles.newSticker, { backgroundColor: sticker.color }]}
            >
              <Picture value={sticker.emoji} size={59} />
              <View style={styles.newBadge}>
                <TextLabel size={9} weight="black" color="#FFFFFF">
                  NEW
                </TextLabel>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <TextLabel size={12} weight="extra" color={colors.teal}>
                A LITTLE SURPRISE
              </TextLabel>
              <TextLabel size={20} weight="extra" style={{ marginTop: 3 }}>
                {sticker.name}
              </TextLabel>
              <TextLabel size={12} color={colors.muted}>
                A new friend for your garden.
              </TextLabel>
            </View>
            <Icon name="arrow-forward" color={colors.teal} size={24} />
          </Tap>
        )}
        <SpeechBubble
          text="I loved learning with you. High five!"
          mood="celebrating"
          compact
        />
        <Button
          title={
            sticker ? "Let’s plant my surprise!" : "Visit my little garden"
          }
          icon="leaf"
          onPress={() => navigate("garden")}
        />
        <View style={styles.bottom}>
          <View style={{ flex: 1 }}>
            <Button
              title="Play again"
              secondary
              icon="refresh"
              onPress={replay}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title="Home"
              secondary
              icon="home-outline"
              onPress={() => navigate("home")}
            />
          </View>
        </View>
        <Tap
          onPress={() => navigate("parents", { action: "share" })}
          label="Show a grown-up"
          style={styles.parent}
        >
          <Icon name="heart-outline" size={17} color={colors.muted} />
          <TextLabel size={13} color={colors.muted}>
            A little moment to share with a grown-up
          </TextLabel>
        </Tap>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 24 },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  close: {
    width: 43,
    height: 43,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  total: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: colors.yellowLight,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  stage: {
    height: 271,
    position: "relative",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: -7,
  },
  halo: {
    position: "absolute",
    width: 228,
    height: 228,
    borderRadius: 115,
    bottom: 2,
    backgroundColor: "#FFF0C9",
    borderWidth: 16,
    borderColor: "#FFF5DD",
  },
  starArc: {
    position: "absolute",
    top: -4,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  heading: { alignItems: "center", marginTop: -17 },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 25,
    padding: 19,
  },
  rewardIcon: {
    width: 54,
    height: 54,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.yellowLight,
  },
  stickerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    padding: 18,
    borderRadius: 26,
    backgroundColor: "#EAF4E5",
    borderWidth: 1,
    borderColor: "#DAE8D2",
  },
  newSticker: {
    width: 76,
    height: 76,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  newBadge: {
    position: "absolute",
    bottom: -8,
    backgroundColor: colors.teal,
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  bottom: { flexDirection: "row", gap: 13 },
  parent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 8,
  },
});
