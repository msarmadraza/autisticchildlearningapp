import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Speech from "expo-speech";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  isCorrectJorTorChoice,
  JorTorAudioCue,
  JorTorChoice,
  JorTorProgress,
  JorTorResult,
  jorTorRounds,
  jorTorStars,
} from "../data/jor-tor-express";
import { fonts } from "../theme";
import Picture from "./Picture";

export type JorTorExpressGameProps = {
  soundEnabled?: boolean;
  motionEnabled?: boolean;
  initialRound?: number;
  onExit?: () => void;
  onProgress?: (progress: JorTorProgress) => void;
  onComplete?: (result: JorTorResult) => void;
  onToggleSound?: () => void;
  onAudioCue?: (cue: JorTorAudioCue) => void | (() => void);
};

type Phase = "playing" | "wrong" | "correct" | "complete";

const choiceColors = [
  ["#FFD96E", "#F5AE35"],
  ["#7BD9B1", "#49B77F"],
  ["#B99AF1", "#8A64D4"],
] as const;

const clampRound = (value: number | undefined) =>
  Math.max(0, Math.min(jorTorRounds.length - 1, Math.trunc(value ?? 0)));

export default function JorTorExpressGame({
  soundEnabled = true,
  motionEnabled = true,
  initialRound,
  onExit,
  onProgress,
  onComplete,
  onToggleSound,
  onAudioCue,
}: JorTorExpressGameProps) {
  const [roundIndex, setRoundIndex] = useState(() => clampRound(initialRound));
  const [phase, setPhase] = useState<Phase>("playing");
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [correctChoice, setCorrectChoice] = useState<string | null>(null);
  const [hintedChoice, setHintedChoice] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [size, setSize] = useState({ width: 1024, height: 600 });

  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionSent = useRef(false);
  const audioRun = useRef(0);
  const stopExternalAudio = useRef<(() => void) | null>(null);
  const shake = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const roundEnter = useRef(new Animated.Value(1)).current;
  const sparkle = useRef(new Animated.Value(0)).current;

  const round = jorTorRounds[roundIndex];
  const letters = useMemo(() => Array.from(round.word), [round.word]);
  const answer = letters[round.missingIndex];
  const answerChoice = round.choices.find(
    (choice) => choice.character === answer,
  );
  const completedWords =
    roundIndex + (phase === "correct" || phase === "complete" ? 1 : 0);
  const compact = size.width < 820 || size.height < 480;
  const tiny = size.width < 610 || size.height < 365;
  const pictureSize = tiny ? 128 : compact ? 174 : 245;
  const letterSize = tiny ? 58 : compact ? 70 : 88;
  const optionSize = tiny ? 62 : compact ? 76 : 96;

  const clearTimers = () => {
    if (wrongTimer.current) clearTimeout(wrongTimer.current);
    if (nextTimer.current) clearTimeout(nextTimer.current);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    wrongTimer.current = null;
    nextTimer.current = null;
    hintTimer.current = null;
  };

  const stopAudio = () => {
    audioRun.current += 1;
    stopExternalAudio.current?.();
    stopExternalAudio.current = null;
    setSpeaking(false);
    void Speech.stop().catch(() => {});
  };

  const playAudio = async (cue: JorTorAudioCue) => {
    if (!soundEnabled) return;
    stopAudio();
    const run = audioRun.current;
    if (onAudioCue) {
      const stop = onAudioCue(cue);
      if (typeof stop === "function") stopExternalAudio.current = stop;
      return;
    }
    try {
      setSpeaking(true);
      Speech.speak(cue.text, {
        language: "ur-PK",
        rate: cue.kind === "letter" ? 0.66 : 0.72,
        pitch: 1.03,
        onDone: () => {
          if (run === audioRun.current) setSpeaking(false);
        },
        onStopped: () => {
          if (run === audioRun.current) setSpeaking(false);
        },
        onError: () => {
          if (run === audioRun.current) setSpeaking(false);
        },
      });
    } catch {
      if (run === audioRun.current) setSpeaking(false);
    }
  };

  useEffect(() => {
    onProgress?.({
      currentRound: roundIndex + 1,
      totalRounds: jorTorRounds.length,
      completedWords,
      placedLetters: phase === "correct" ? 1 : 0,
      targetLetters: 1,
      mistakes,
      earnedStars: jorTorStars(completedWords),
    });
  }, [completedWords, mistakes, onProgress, phase, roundIndex]);

  useEffect(() => {
    roundEnter.stopAnimation();
    roundEnter.setValue(motionEnabled ? 0 : 1);
    Animated.spring(roundEnter, {
      toValue: 1,
      speed: 18,
      bounciness: 7,
      useNativeDriver: true,
    }).start();
  }, [motionEnabled, round.id, roundEnter]);

  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") stopAudio();
    });
    return () => listener.remove();
  }, []);

  useEffect(
    () => () => {
      clearTimers();
      stopExternalAudio.current?.();
      audioRun.current += 1;
      void Speech.stop().catch(() => {});
      shake.stopAnimation();
      pop.stopAnimation();
      roundEnter.stopAnimation();
      sparkle.stopAnimation();
    },
    [],
  );

  const animateWrong = () => {
    shake.stopAnimation();
    shake.setValue(0);
    if (!motionEnabled) return;
    Animated.sequence([
      Animated.timing(shake, {
        toValue: -8,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shake, {
        toValue: 8,
        duration: 75,
        useNativeDriver: true,
      }),
      Animated.timing(shake, {
        toValue: -5,
        duration: 65,
        useNativeDriver: true,
      }),
      Animated.spring(shake, {
        toValue: 0,
        speed: 26,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateCorrect = () => {
    pop.stopAnimation();
    sparkle.stopAnimation();
    pop.setValue(motionEnabled ? 0.55 : 1);
    sparkle.setValue(0);
    if (!motionEnabled) return;
    Animated.parallel([
      Animated.spring(pop, {
        toValue: 1,
        speed: 18,
        bounciness: 13,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(sparkle, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.delay(300),
        Animated.timing(sparkle, {
          toValue: 0,
          duration: 260,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const advanceRound = () => {
    stopAudio();
    if (roundIndex < jorTorRounds.length - 1) {
      setRoundIndex((value) => value + 1);
      setPhase("playing");
      setCorrectChoice(null);
      setWrongChoice(null);
      setHintedChoice(null);
      pop.setValue(1);
      sparkle.setValue(0);
      return;
    }

    setPhase("complete");
    if (!completionSent.current) {
      completionSent.current = true;
      onComplete?.({
        completedWords: jorTorRounds.length,
        totalWords: jorTorRounds.length,
        mistakes,
        stars: mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1,
        masteredWordIds: jorTorRounds.map((item) => item.id),
      });
    }
  };

  const chooseLetter = (choice: JorTorChoice) => {
    if (phase !== "playing") return;
    setHintedChoice(null);

    if (!isCorrectJorTorChoice(round, choice)) {
      setMistakes((value) => value + 1);
      setWrongChoice(choice.id);
      setPhase("wrong");
      animateWrong();
      if (Platform.OS === "web") {
        const browserNavigator = (
          globalThis as typeof globalThis & {
            navigator?: { vibrate?: (duration: number) => boolean };
          }
        ).navigator;
        browserNavigator?.vibrate?.(24);
      } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
          () => {},
        );
      }
      void playAudio({
        kind: "letter",
        text: choice.spokenName,
        roundId: round.id,
      });
      wrongTimer.current = setTimeout(() => {
        setWrongChoice(null);
        setPhase("playing");
      }, 680);
      return;
    }

    setCorrectChoice(choice.id);
    setPhase("correct");
    animateCorrect();
    if (Platform.OS !== "web") {
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
    }
    void playAudio({ kind: "success", text: round.word, roundId: round.id });
    nextTimer.current = setTimeout(advanceRound, motionEnabled ? 1120 : 720);
  };

  const showHint = () => {
    if (!answerChoice || phase !== "playing") return;
    setHintedChoice(answerChoice.id);
    void playAudio({
      kind: "letter",
      text: answerChoice.spokenName,
      roundId: round.id,
    });
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHintedChoice(null), 1800);
  };

  const restart = () => {
    clearTimers();
    stopAudio();
    completionSent.current = false;
    setRoundIndex(0);
    setPhase("playing");
    setMistakes(0);
    setWrongChoice(null);
    setCorrectChoice(null);
    setHintedChoice(null);
  };

  if (phase === "complete") {
    return (
      <LinearGradient
        testID="jor-tor-complete"
        colors={["#EAFBFF", "#F5EFFF", "#FFF8E7"]}
        style={s.root}
        onLayout={(event) => setSize(event.nativeEvent.layout)}
      >
        <CalmDecor />
        <View style={[s.completeCard, compact && s.completeCardCompact]}>
          <View style={s.trophyHalo}>
            <Ionicons name="trophy" size={compact ? 53 : 76} color="#F5B52F" />
          </View>
          <Text
            style={[s.urdu, s.completeTitle, compact && s.completeTitleCompact]}
          >
            شاباش!
          </Text>
          <View style={s.rewardRow}>
            {jorTorRounds.map((item) => (
              <View
                key={item.id}
                style={[s.reward, { backgroundColor: item.palette.pale }]}
              >
                <Picture value={item.picture} size={compact ? 29 : 38} />
              </View>
            ))}
          </View>
          <View style={s.completeActions}>
            <RoundButton
              icon="refresh"
              label="Play again"
              onPress={restart}
              accent="#7658BF"
            />
            {onExit && (
              <RoundButton
                icon="home"
                label="Back to games"
                onPress={onExit}
                accent="#3EA777"
                primary
              />
            )}
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      testID="jor-tor-express-game"
      colors={["#F3FAFF18", "#FFF5FC2E", "#FFF9E83D"]}
      locations={[0, 0.55, 1]}
      style={s.root}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width > 0 && height > 0) setSize({ width, height });
      }}
    >
      <Image
        source={require("../assets/jor-tor/meadow-background.png")}
        resizeMode="cover"
        blurRadius={5}
        style={[StyleSheet.absoluteFill, s.backgroundImage]}
      />
      <View pointerEvents="none" style={s.backgroundWash} />
      <View style={[s.header, { height: tiny ? 52 : compact ? 62 : 76 }]}>
        <RoundButton
          icon="arrow-back"
          label="Back to games"
          onPress={() => {
            stopAudio();
            onExit?.();
          }}
          accent="#526C8A"
          compact={compact}
        />

        <View
          testID="jor-tor-progress"
          style={s.progress}
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: jorTorRounds.length,
            now: completedWords,
          }}
        >
          {jorTorRounds.map((item, index) => (
            <View
              key={item.id}
              style={[
                s.progressDot,
                compact && s.progressDotCompact,
                index < completedWords && s.progressDotDone,
                index === roundIndex && s.progressDotCurrent,
              ]}
            >
              {index < completedWords && (
                <Ionicons
                  name="checkmark"
                  size={compact ? 8 : 10}
                  color="#FFFFFF"
                />
              )}
            </View>
          ))}
        </View>

        <View style={s.headerActions}>
          <RoundButton
            icon="bulb"
            label="Show a hint"
            onPress={showHint}
            accent="#E3A52C"
            compact={compact}
          />
          {onToggleSound && (
            <RoundButton
              icon={
                soundEnabled
                  ? speaking
                    ? "volume-high"
                    : "volume-medium"
                  : "volume-mute"
              }
              label={soundEnabled ? "Turn sound off" : "Turn sound on"}
              onPress={() => {
                stopAudio();
                onToggleSound();
              }}
              accent={round.palette.accent}
              compact={compact}
            />
          )}
        </View>
      </View>

      <Animated.View
        key={round.id}
        style={[
          s.stage,
          compact && s.stageCompact,
          {
            opacity: roundEnter,
            transform: [
              {
                translateY: roundEnter.interpolate({
                  inputRange: [0, 1],
                  outputRange: [18, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Listen to ${round.roman}`}
          onPress={() =>
            playAudio({ kind: "word", text: round.word, roundId: round.id })
          }
          style={({ pressed }) => [
            s.picturePod,
            compact && s.picturePodCompact,
            {
              borderColor: `${round.palette.accent}42`,
              backgroundColor: `${round.palette.pale}F2`,
            },
            pressed && s.pressed,
          ]}
        >
          <View
            style={[s.pictureHalo, { width: pictureSize, height: pictureSize }]}
          >
            <Picture value={round.picture} size={pictureSize * 0.96} />
          </View>
          <View
            style={[s.listenBadge, { backgroundColor: round.palette.accent }]}
          >
            <Ionicons
              name={speaking ? "volume-high" : "volume-medium"}
              size={compact ? 16 : 20}
              color="#FFFFFF"
            />
          </View>
        </Pressable>

        <View style={[s.puzzle, compact && s.puzzleCompact]}>
          <View
            style={[
              s.instructionPill,
              { backgroundColor: `${round.palette.pale}E8` },
            ]}
          >
            <View
              style={[s.instructionRay, { backgroundColor: round.palette.accent }]}
            />
            <Text
              style={[
                s.urdu,
                s.instructionText,
                compact && s.instructionTextCompact,
              ]}
            >
              درست حرف منتخب کریں
            </Text>
            <View
              style={[s.instructionRay, { backgroundColor: round.palette.accent }]}
            />
          </View>
          <View
            testID="jor-tor-word"
            style={s.wordRow}
            accessibilityLabel={`Missing letter in ${round.roman}`}
          >
            {letters.map((character, index) => {
              const missing = index === round.missingIndex;
              const solved = missing && phase === "correct";
              return (
                <Animated.View
                  key={`${round.id}-${index}`}
                  testID={
                    missing ? "jor-tor-missing-slot" : `jor-tor-letter-${index}`
                  }
                  style={[
                    s.letterTile,
                    {
                      width: letterSize,
                      height: letterSize,
                      borderRadius: compact ? 19 : 25,
                      backgroundColor: missing
                        ? solved
                          ? "#E4F8EA"
                          : "#FFFFFFA8"
                        : round.palette.pale,
                      borderColor: missing
                        ? solved
                          ? "#48B872"
                          : round.palette.accent
                        : `${round.palette.accent}45`,
                      borderStyle: missing && !solved ? "dashed" : "solid",
                      transform: [{ scale: solved ? pop : 1 }],
                    },
                  ]}
                >
                  {missing && !solved ? (
                    <Ionicons
                      name="help"
                      size={compact ? 25 : 34}
                      color={round.palette.accent}
                    />
                  ) : (
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        s.urdu,
                        s.wordLetter,
                        {
                          color: solved ? "#258A52" : round.palette.ink,
                          fontSize: letterSize * 0.58,
                          lineHeight: letterSize * 0.82,
                        },
                      ]}
                    >
                      {character}
                    </Text>
                  )}
                  {solved && (
                    <View style={s.correctBadge}>
                      <Ionicons
                        name="checkmark"
                        size={compact ? 11 : 14}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </Animated.View>
              );
            })}
          </View>

          <View style={s.choiceRow}>
            {round.choices.map((choice, index) => {
              const wrong = wrongChoice === choice.id;
              const correct = correctChoice === choice.id;
              const hinted = hintedChoice === choice.id;
              return (
                <Pressable
                  key={choice.id}
                  testID={`jor-tor-choice-${choice.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={choice.spokenName}
                  accessibilityState={{
                    selected: correct,
                    disabled: phase !== "playing",
                  }}
                  disabled={phase === "correct"}
                  onPress={() => chooseLetter(choice)}
                  style={({ pressed }) => pressed && s.choicePressed}
                >
                  <Animated.View
                    style={[
                      s.choiceShell,
                      {
                        width: optionSize,
                        height: optionSize,
                        borderRadius: optionSize * 0.36,
                        borderColor: wrong
                          ? "#EF5D62"
                          : correct
                            ? "#43AF6E"
                            : hinted
                              ? "#FFFFFF"
                              : "#FFFFFFB8",
                        transform: [
                          { translateX: wrong ? shake : 0 },
                          { scale: correct ? pop : hinted ? 1.08 : 1 },
                        ],
                      },
                      wrong && s.wrongChoice,
                      correct && s.correctChoice,
                      hinted && s.hintedChoice,
                    ]}
                  >
                    <LinearGradient
                      colors={choiceColors[index]}
                      start={{ x: 0.1, y: 0 }}
                      end={{ x: 0.8, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <LinearGradient
                      colors={["#FFFFFF42", "#FFFFFF18", "#FFFFFF00"]}
                      start={{ x: 0.15, y: 0.15 }}
                      end={{ x: 1, y: 1 }}
                      style={s.choiceSoftSpot}
                    />
                    <Text
                      style={[
                        s.urdu,
                        s.choiceLetter,
                        {
                          fontSize: optionSize * 0.54,
                          lineHeight: optionSize * 0.78,
                        },
                      ]}
                    >
                      {choice.character}
                    </Text>
                    {wrong && (
                      <View
                        style={[
                          s.feedbackBadge,
                          { backgroundColor: "#EF5D62" },
                        ]}
                      >
                        <Ionicons
                          name="close"
                          size={compact ? 12 : 15}
                          color="#FFFFFF"
                        />
                      </View>
                    )}
                    {correct && (
                      <View
                        style={[
                          s.feedbackBadge,
                          { backgroundColor: "#43AF6E" },
                        ]}
                      >
                        <Ionicons
                          name="checkmark"
                          size={compact ? 12 : 15}
                          color="#FFFFFF"
                        />
                      </View>
                    )}
                  </Animated.View>
                </Pressable>
              );
            })}
          </View>

          <Animated.View
            pointerEvents="none"
            style={[s.sparkles, { opacity: sparkle }]}
          >
            <Ionicons
              name="sparkles"
              size={compact ? 28 : 40}
              color="#F2B52D"
            />
            <Ionicons name="star" size={compact ? 19 : 27} color="#77C99A" />
            <Ionicons
              name="sparkles"
              size={compact ? 22 : 31}
              color="#9A78DA"
            />
          </Animated.View>
        </View>
      </Animated.View>

      <Text accessibilityLiveRegion="polite" style={s.hiddenStatus}>
        {phase === "wrong"
          ? "Try another letter"
          : phase === "correct"
            ? `${round.roman} complete`
            : `Round ${roundIndex + 1} of ${jorTorRounds.length}`}
      </Text>
    </LinearGradient>
  );
}

function CalmDecor() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[s.bubble, s.bubbleOne]} />
      <View style={[s.bubble, s.bubbleTwo]} />
      <View style={[s.bubble, s.bubbleThree]} />
      <View style={[s.softHill, s.softHillLeft]} />
      <View style={[s.softHill, s.softHillRight]} />
    </View>
  );
}

function RoundButton({
  icon,
  label,
  onPress,
  accent,
  primary,
  compact,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  accent: string;
  primary?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.roundButton,
        compact && s.roundButtonCompact,
        primary && { backgroundColor: accent, borderColor: accent },
        pressed && s.pressed,
      ]}
    >
      <Ionicons
        name={icon}
        size={compact ? 19 : 22}
        color={primary ? "#FFFFFF" : accent}
      />
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: "hidden",
  },
  backgroundImage: {
    transform: [{ scale: 1.035 }],
  },
  backgroundWash: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#F7FBFF42",
  },
  urdu: {
    fontFamily: fonts.urdu,
    writingDirection: "rtl",
    includeFontPadding: false,
  },
  bubble: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#FFFFFF78",
    backgroundColor: "#FFFFFF2E",
  },
  bubbleOne: { width: 58, height: 58, top: "18%", left: "7%" },
  bubbleTwo: { width: 27, height: 27, top: "11%", right: "19%" },
  bubbleThree: { width: 42, height: 42, bottom: "17%", right: "7%" },
  softHill: {
    position: "absolute",
    bottom: -115,
    height: 210,
    borderRadius: 999,
    backgroundColor: "#CFECD84D",
  },
  softHillLeft: { left: -100, width: "65%", transform: [{ rotate: "4deg" }] },
  softHillRight: {
    right: -140,
    width: "72%",
    backgroundColor: "#D9D2F04A",
    transform: [{ rotate: "-4deg" }],
  },
  header: {
    zIndex: 3,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
  },
  headerActions: { flexDirection: "row", gap: 8 },
  roundButton: {
    width: 48,
    height: 48,
    minWidth: 48,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFFD9",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#527080",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  roundButtonCompact: { width: 40, height: 40, minWidth: 40, borderRadius: 14 },
  progress: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  progressDot: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: "#FFFFFFB8",
    borderWidth: 2,
    borderColor: "#A9C8D5",
    alignItems: "center",
    justifyContent: "center",
  },
  progressDotCompact: { width: 13, height: 13, borderRadius: 7, gap: 5 },
  progressDotDone: { backgroundColor: "#65BA83", borderColor: "#65BA83" },
  progressDotCurrent: {
    borderColor: "#865FD1",
    backgroundColor: "#F5EEFF",
    transform: [{ scale: 1.18 }],
  },
  stage: {
    flex: 1,
    minHeight: 0,
    width: "94%",
    maxWidth: 1240,
    alignSelf: "center",
    paddingTop: 8,
    paddingBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 30,
  },
  stageCompact: { width: "96%", paddingTop: 2, paddingBottom: 9, gap: 14 },
  picturePod: {
    width: "39%",
    maxWidth: 430,
    minWidth: 220,
    aspectRatio: 0.95,
    maxHeight: 465,
    borderRadius: 54,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5B788A",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  picturePodCompact: { minWidth: 144, maxWidth: 255, borderRadius: 36 },
  pictureHalo: {
    alignItems: "center",
    justifyContent: "center",
  },
  listenBadge: {
    position: "absolute",
    left: "50%",
    bottom: -10,
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 5,
    borderColor: "#FFFFFFE8",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ translateX: -29 }],
    shadowColor: "#475D75",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  puzzle: {
    flex: 1,
    maxWidth: 720,
    minWidth: 0,
    minHeight: 420,
    justifyContent: "center",
    alignItems: "center",
    gap: 28,
    paddingHorizontal: 34,
    paddingVertical: 28,
    borderRadius: 54,
    borderWidth: 4,
    borderColor: "#FFFFFFD9",
    backgroundColor: "#FFFFFFE8",
    shadowColor: "#536C82",
    shadowOpacity: 0.18,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  puzzleCompact: {
    minHeight: 270,
    gap: 13,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 32,
  },
  instructionPill: {
    minWidth: "76%",
    minHeight: 54,
    paddingHorizontal: 24,
    borderRadius: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  instructionText: {
    color: "#304C8F",
    fontSize: 26,
    lineHeight: 38,
    textAlign: "center",
  },
  instructionTextCompact: { fontSize: 18, lineHeight: 28 },
  instructionRay: {
    width: 18,
    height: 5,
    borderRadius: 999,
    opacity: 0.68,
  },
  wordRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  letterTile: {
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5B7084",
    shadowOpacity: 0.1,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  wordLetter: { textAlign: "center" },
  correctBadge: {
    position: "absolute",
    right: -7,
    top: -7,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#43AF6E",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  choiceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
  },
  choiceShell: {
    overflow: "hidden",
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#445A74",
    shadowOpacity: 0.2,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  choiceSoftSpot: {
    position: "absolute",
    width: "48%",
    height: "31%",
    left: "9%",
    top: "7%",
    borderRadius: 999,
    transform: [{ rotate: "-19deg" }],
    opacity: 0.72,
  },
  choiceLetter: {
    color: "#FFFFFF",
    textAlign: "center",
    textShadowColor: "#35415C42",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  choicePressed: { opacity: 0.82, transform: [{ scale: 0.95 }] },
  wrongChoice: { backgroundColor: "#FFE4E4" },
  correctChoice: { shadowColor: "#2E9C59", shadowOpacity: 0.34 },
  hintedChoice: {
    shadowColor: "#E3A52C",
    shadowOpacity: 0.48,
    shadowRadius: 15,
  },
  feedbackBadge: {
    position: "absolute",
    right: 4,
    bottom: 4,
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  sparkles: {
    position: "absolute",
    top: "20%",
    left: "8%",
    right: "8%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
  hiddenStatus: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
    overflow: "hidden",
  },
  completeCard: {
    width: "80%",
    maxWidth: 780,
    alignSelf: "center",
    marginVertical: "auto",
    padding: 30,
    borderRadius: 42,
    backgroundColor: "#FFFFFFD9",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    gap: 14,
    shadowColor: "#596F87",
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  completeCardCompact: { padding: 14, borderRadius: 29, gap: 6 },
  trophyHalo: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: "#FFF1B8",
    borderWidth: 7,
    borderColor: "#FFF9DF",
    alignItems: "center",
    justifyContent: "center",
  },
  completeTitle: {
    fontSize: 51,
    lineHeight: 74,
    color: "#5A4985",
    textAlign: "center",
  },
  completeTitleCompact: { fontSize: 34, lineHeight: 49 },
  rewardRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  reward: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  completeActions: { flexDirection: "row", gap: 12, marginTop: 3 },
});
