import React, { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useApp } from "../context/AppContext";
import { TextLabel, Tap, Icon, Mascot } from "../components/ui";
import { categories, LearningItem } from "../data/learning";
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
import { LessonExitButton, ToyButton } from "../components/LessonControls";
import ScreenStage from "../components/ScreenStage";
import { getLearnQuizLayout } from "../theme/responsive-learn";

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
  const category =
    categories.find((c) => c.id === route.params?.category) || categories[0];
  const [index, setIndex] = useState(0);
  const [quiz, setQuiz] = useState(false);
  const [feedback, setFeedback] = useState<"none" | "try" | "yes">("none");
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);
  const rewardSaved = useRef(false);
  const target = category.items[0];
  const move = (next: number) => {
    if (next < 0 || next >= category.items.length) return;
    setIndex(next);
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
  const next = () =>
    index === category.items.length - 1 ? setQuiz(true) : move(index + 1);
  if (category.id === "alphabets" && !quiz)
    return (
      <LittleLettersActivity
        index={index}
        onSelect={move}
        onPrevious={() => move(index - 1)}
        onNext={next}
      />
    );
  if (category.id === "numbers" && !quiz)
    return (
      <LittleNumbersActivity index={index} onSelect={move} onNext={next} />
    );
  if (category.id === "words" && !quiz)
    return (
      <LittleWordsActivity
        index={index}
        onPrevious={() => move(index - 1)}
        onNext={next}
      />
    );
  if (category.id === "colors") return <LittleColorsActivity />;
  if (category.id === "animals") return <LittleAnimalsActivity />;
  if (category.id === "body") return <LittleBodyActivity />;
  if (category.id === "days") return <LittleDaysActivity />;
  if (category.id === "months") return <LittleMonthsActivity />;
  return (
    <ScreenStage
      testID={`lesson-${category.id}`}
      compose={getLearnQuizLayout}
      background={
        <CalmLearningBackground tone={category.id as LearningBackgroundTone} />
      }
      overlay={(layout) => (
        <LessonExitButton
          size={layout.exitSize}
          inset={layout.exitInset}
          layout={layout.exitButtonLayout}
          testID="quiz-exit"
        />
      )}
    >
      {(layout) => (
        <View style={[s.scene, { padding: layout.padding, gap: layout.gap }]}>
          <View
            testID="lesson-quiz"
            style={[
              s.quiz,
              {
                height: layout.bodyHeight,
                flexDirection: layout.stacked ? "column" : "row",
                gap: layout.gap,
              },
            ]}
          >
            <View
              style={[
                s.prompt,
                { width: layout.promptWidth, height: layout.promptHeight },
              ]}
            >
              {feedback === "yes" ? (
                <View
                  style={s.promptContent}
                  accessibilityLiveRegion="polite"
                  accessibilityLabel="Correct! Your reward is saved."
                >
                  <Mascot
                    mood="celebrating"
                    size={Math.max(
                      0,
                      Math.min(
                        layout.promptWidth,
                        layout.promptHeight - layout.iconSize,
                        200,
                      ),
                    )}
                  />
                  <Icon name="star" size={layout.iconSize} color="#D49A23" />
                </View>
              ) : (
                <View style={s.promptContent}>
                  <LearningPicture item={target} size={layout.pictureSize} />
                  <TextLabel
                    urdu
                    size={layout.urduSize}
                    color="#234F50"
                    maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                    style={{
                      textAlign: "center",
                      writingDirection: "rtl",
                      includeFontPadding: true,
                      lineHeight: layout.urduLineHeight,
                    }}
                  >
                    {target.urdu}
                  </TextLabel>
                  <Icon
                    name="copy-outline"
                    size={layout.iconSize}
                    color="#267F73"
                  />
                </View>
              )}
            </View>
            <View
              style={[s.options, { gap: layout.gap }]}
              accessibilityLabel="Match the picture"
            >
              {[1, 0, 2].map((n) => (
                <Tap
                  key={n}
                  label={`Choose ${category.items[n].english}`}
                  testID={`quiz-choice-${n}`}
                  disabled={feedback === "yes"}
                  onPress={() => choose(n)}
                  style={[
                    s.option,
                    {
                      width: layout.choiceSize,
                      height: layout.choiceSize,
                      borderRadius: layout.radius,
                      borderWidth: layout.borderWidth,
                    },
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
                    size={Math.max(0, layout.choiceSize - layout.padding * 2)}
                  />
                  {feedback === "yes" && n === 0 && (
                    <View
                      style={[
                        s.feedback,
                        { end: layout.borderWidth, bottom: layout.borderWidth },
                      ]}
                    >
                      <Icon
                        name="checkmark-circle"
                        size={layout.iconSize}
                        color="#2D9B73"
                      />
                    </View>
                  )}
                  {wrongChoice === n && (
                    <View
                      style={[
                        s.feedback,
                        { end: layout.borderWidth, bottom: layout.borderWidth },
                      ]}
                      accessibilityLabel="Try another picture"
                    >
                      <Icon
                        name="refresh-circle"
                        size={layout.iconSize}
                        color="#A67D21"
                      />
                    </View>
                  )}
                </Tap>
              ))}
            </View>
          </View>
          <View style={[s.controls, { gap: layout.gap }]}>
            <ToyButton
              icon="refresh"
              label="Look at the pictures again"
              onPress={replay}
              color="white"
              width={layout.buttonHeight}
              height={layout.buttonHeight}
              layout={layout.buttonLayout}
              testID="quiz-replay"
            />
            {feedback === "yes" && (
              <ToyButton
                icon="checkmark"
                label="Finish lesson"
                onPress={back}
                caption="Finish"
                color="green"
                width={layout.buttonWidth}
                height={layout.buttonHeight}
                layout={layout.buttonLayout}
                testID="quiz-finish"
              />
            )}
          </View>
        </View>
      )}
    </ScreenStage>
  );
}

const s = StyleSheet.create({
  scene: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    direction: "ltr",
    backgroundColor: "transparent",
  },
  quiz: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 0,
    flexShrink: 0,
  },
  prompt: { alignItems: "center", justifyContent: "center" },
  promptContent: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 0,
  },
  options: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "center",
  },
  option: {
    borderColor: "#E3EAE7",
    backgroundColor: "#FAFCFB",
    alignItems: "center",
    justifyContent: "center",
  },
  feedback: { position: "absolute" },
  controls: {
    flexDirection: "row",
    direction: "ltr",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "auto",
  },
});
