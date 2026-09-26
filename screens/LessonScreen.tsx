import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useApp } from "../context/AppContext";
import { TextLabel, Tap, Icon, Mascot } from "../components/ui";
import { ActivityButton, useActivitySize } from "../components/ActivityStage";
import { categories, LearningItem } from "../data/learning";
import { activitySizes } from "../data/activity-layout";
import { finishActivity } from "../data/progress";
import Picture from "../components/Picture";
import LittleLettersActivity from "../components/LittleLettersActivity";
import LittleNumbersActivity from "../components/LittleNumbersActivity";
import LittleWordsActivity from "../components/LittleWordsActivity";
import LittleColorsActivity from "../components/LittleColorsActivity";
import LittleAnimalsActivity from "../components/LittleAnimalsActivity";
import LittleBodyActivity from "../components/LittleBodyActivity";
import LittleDaysActivity from "../components/LittleDaysActivity";
import LittleMonthsActivity from "../components/LittleMonthsActivity";
import CalmLearningBackground, {
  LearningBackgroundTone,
} from "../components/CalmLearningBackground";
import { LessonExitButton } from "../components/LessonControls";

function LearningPicture({ item, size }: { item: LearningItem; size: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: item.color ? size / 2 : 0,
        backgroundColor: item.color || "transparent",
      }}
    >
      <Picture value={item.picture} size={item.color ? size * 0.78 : size} />
    </View>
  );
}

export default function LessonScreen() {
  const { route, back, progress, updateProgress } = useApp();
  const { width, height } = useActivitySize();
  const sizes = activitySizes(width, height);
  const category =
    categories.find((c) => c.id === route.params?.category) || categories[0];
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [feedback, setFeedback] = useState<"none" | "try" | "yes">("none");
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);
  const rewardSaved = useRef(false);
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => () => pop.stopAnimation(), [pop]);
  useEffect(() => {
    if (!progress.motion) {
      pop.stopAnimation();
      pop.setValue(1);
    }
  }, [progress.motion, pop]);
  const item = category.items[index];
  const target = category.items[0];
  const animate = () => {
    setRevealed((value) => !value);
    if (progress.motion)
      Animated.sequence([
        Animated.spring(pop, {
          toValue: 1.06,
          useNativeDriver: true,
          speed: 28,
        }),
        Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 16 }),
      ]).start();
  };
  const move = (next: number) => {
    if (next < 0 || next >= category.items.length) return;
    pop.stopAnimation();
    pop.setValue(1);
    setIndex(next);
    setRevealed(false);
  };
  const choose = (choice: number) => {
    if (feedback === "yes") return;
    setFeedback(choice === 0 ? "yes" : "try");
    setWrongChoice(choice === 0 ? null : choice);
    if (choice === 0 && !rewardSaved.current) {
      rewardSaved.current = true;
      updateProgress(finishActivity(progress, `lesson-${category.id}`, 3));
    }
  };
  const replay = () => {
    setQuiz(false);
    setFeedback("none");
    setWrongChoice(null);
    move(0);
  };
  if (category.id === "alphabets" && !quiz)
    return (
      <LittleLettersActivity
        index={index}
        onSelect={move}
        onPrevious={() => move(index - 1)}
        onNext={() =>
          index === category.items.length - 1 ? setQuiz(true) : move(index + 1)
        }
      />
    );
  if (category.id === "numbers" && !quiz)
    return (
      <LittleNumbersActivity
        index={index}
        onSelect={move}
        onNext={() =>
          index === category.items.length - 1 ? setQuiz(true) : move(index + 1)
        }
      />
    );
  if (category.id === "words" && !quiz)
    return (
      <LittleWordsActivity
        index={index}
        onPrevious={() => move(index - 1)}
        onNext={() =>
          index === category.items.length - 1 ? setQuiz(true) : move(index + 1)
        }
      />
    );
  if (category.id === "colors") return <LittleColorsActivity />;
  if (category.id === "animals") return <LittleAnimalsActivity />;
  if (category.id === "body") return <LittleBodyActivity />;
  if (category.id === "days") return <LittleDaysActivity />;
  if (category.id === "months") return <LittleMonthsActivity />;
  return (
    <View testID={`lesson-${category.id}`} style={s.scene}>
      <CalmLearningBackground tone={category.id as LearningBackgroundTone} />
      <LessonExitButton size={48} testID="quiz-exit" />
      <View style={s.leftRail}>
        {!quiz && (
          <ActivityButton
            icon="chevron-back"
            label="Previous picture"
            disabled={index === 0}
            onPress={() => move(index - 1)}
          />
        )}
        {quiz && (
          <ActivityButton
            icon="refresh"
            label="Look at the pictures again"
            onPress={replay}
          />
        )}
      </View>
      {!quiz ? (
        <View style={s.main}>
          <Tap
            label={`Discover ${item.english}, ${item.roman}`}
            onPress={animate}
            style={s.discovery}
          >
            <Animated.View style={{ transform: [{ scale: pop }] }}>
              <LearningPicture item={item} size={sizes.picture} />
            </Animated.View>
            <View style={s.word}>
              {item.letter && (
                <TextLabel
                  urdu
                  size={sizes.compact ? 64 : 100}
                  color={category.ink}
                  style={{
                    textAlign: "center",
                    lineHeight: sizes.compact ? 96 : 150,
                  }}
                >
                  {item.letter}
                </TextLabel>
              )}
              <TextLabel
                urdu
                size={sizes.compact ? 36 : 54}
                color="#234F50"
                style={{
                  textAlign: "center",
                  lineHeight: sizes.compact ? 62 : 88,
                }}
              >
                {item.urdu}
              </TextLabel>
              <View style={{ height: 30, justifyContent: "center" }}>
                {revealed && (
                  <TextLabel
                    size={18}
                    color="#315B5A"
                    style={{ textAlign: "center" }}
                  >
                    {item.roman}
                  </TextLabel>
                )}
              </View>
            </View>
          </Tap>
          <View
            pointerEvents="none"
            style={s.dots}
            accessibilityLabel={`Discovery ${index + 1} of ${category.items.length}`}
          >
            {category.items.map((_, n) => (
              <View
                key={n}
                style={[
                  s.dot,
                  { backgroundColor: n === index ? category.ink : "#E1E7E5" },
                ]}
              />
            ))}
          </View>
        </View>
      ) : (
        <View testID="lesson-quiz" style={s.quiz}>
          <View style={s.prompt}>
            {feedback === "yes" ? (
              <View
                style={{ alignItems: "center" }}
                accessibilityLiveRegion="polite"
                accessibilityLabel="Correct! Your reward is saved."
              >
                <Mascot
                  mood="celebrating"
                  size={Math.min(sizes.picture, 200)}
                />
                <Icon name="star" size={32} color="#D49A23" />
              </View>
            ) : (
              <View style={{ alignItems: "center" }}>
                <LearningPicture
                  item={target}
                  size={Math.min(sizes.picture * 0.7, 175)}
                />
                <TextLabel urdu size={sizes.compact ? 28 : 38} color="#234F50">
                  {target.urdu}
                </TextLabel>
                <Icon name="copy-outline" size={24} color="#267F73" />
              </View>
            )}
          </View>
          <View style={s.options} accessibilityLabel="Match the picture">
            {[1, 0, 2].map((n) => (
              <Tap
                key={n}
                label={`Choose ${category.items[n].english}`}
                disabled={feedback === "yes"}
                onPress={() => choose(n)}
                style={[
                  s.option,
                  { width: sizes.choice, height: sizes.choice },
                  feedback === "yes" &&
                    n === 0 && {
                      borderColor: "#2D9B73",
                      backgroundColor: "#E1F6E5",
                    },
                  wrongChoice === n && { borderColor: "#DCAB43" },
                ]}
              >
                <LearningPicture
                  item={category.items[n]}
                  size={sizes.choice - 20}
                />
                {feedback === "yes" && n === 0 && (
                  <View style={s.feedback}>
                    <Icon name="checkmark-circle" size={25} color="#2D9B73" />
                  </View>
                )}
                {wrongChoice === n && (
                  <View
                    style={s.feedback}
                    accessibilityLabel="Try another picture"
                  >
                    <Icon name="refresh-circle" size={25} color="#A67D21" />
                  </View>
                )}
              </Tap>
            ))}
          </View>
        </View>
      )}
      <View style={s.rightRail}>
        {!quiz ? (
          <ActivityButton
            icon={
              index === category.items.length - 1
                ? "extension-puzzle-outline"
                : "chevron-forward"
            }
            label={
              index === category.items.length - 1
                ? "Play matching game"
                : "Next picture"
            }
            onPress={() =>
              index === category.items.length - 1
                ? setQuiz(true)
                : move(index + 1)
            }
          />
        ) : (
          feedback === "yes" && (
            <ActivityButton
              icon="checkmark"
              label="Finish lesson"
              onPress={back}
            />
          )
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  scene: { flex: 1, minHeight: 0, flexDirection: "row" },
  leftRail: {
    width: 72,
    padding: 12,
    alignItems: "center",
    justifyContent: "flex-end",
    zIndex: 2,
  },
  rightRail: {
    width: 72,
    padding: 12,
    alignItems: "center",
    justifyContent: "flex-end",
    zIndex: 2,
  },
  main: { flex: 1, minWidth: 0, justifyContent: "center" },
  discovery: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 26,
    paddingHorizontal: 12,
    paddingVertical: 28,
  },
  word: {
    flex: 1,
    maxWidth: 350,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 0,
  },
  dots: {
    position: "absolute",
    bottom: 18,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 7,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  quiz: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
  },
  prompt: { flex: 1, maxWidth: 260, alignItems: "center" },
  options: { flexDirection: "row", gap: 10, paddingVertical: 20 },
  option: {
    borderRadius: 8,
    borderWidth: 3,
    borderColor: "#E3EAE7",
    backgroundColor: "#FAFCFB",
    alignItems: "center",
    justifyContent: "center",
  },
  feedback: { position: "absolute", right: 3, bottom: 3 },
});
