import React, { useState } from "react";
import {
  ActivityIndicator,
  DimensionValue,
  Image,
  ImageSourcePropType,
  StyleSheet,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { learningTokens } from "../theme";
import { useResponsive } from "../theme/useResponsive";
import { getLearningHubLayout } from "../theme/responsive-learn";
import { responsiveConfig } from "../theme/responsive";
import { Button, Icon, Mascot, Screen, Tap, TextLabel } from "./ui";

export type LearningHubLesson = {
  id: string;
  title: string;
  urdu: string;
  color: string;
  ink: string;
  art: ImageSourcePropType;
  done: boolean;
};

export type LearningHubStatus = "ready" | "loading" | "error";

type LearningHubProps = {
  learnerName: string;
  lessons: LearningHubLesson[];
  onOpenLesson: (lesson: LearningHubLesson) => void;
  status?: LearningHubStatus;
  errorMessage?: string;
  onRetry?: () => void;
  onBack?: () => void;
};

export function LearningHubState({
  state,
  message,
  onAction,
}: {
  state: "loading" | "empty" | "error";
  message?: string;
  onAction?: () => void;
}) {
  const { tokens, fs, s: scaleSize, safeHeight } = useResponsive();
  const stateStyle = {
    minHeight: Math.min(scaleSize(520), safeHeight * 0.75),
    paddingVertical: tokens.spacing.xl,
  };
  if (state === "loading") {
    return (
      <View
        accessibilityLabel="Loading lessons"
        accessibilityRole="progressbar"
        style={[s.stateWrap, stateStyle]}
        testID="learning-loading-state"
      >
        <ActivityIndicator size="large" color={learningTokens.color.purple} />
        <TextLabel
          size={fs(21)}
          maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
          weight="black"
          style={s.stateTitle}
        >
          Gathering your adventures…
        </TextLabel>
        <View
          style={[
            s.skeletonRow,
            { gap: tokens.spacing.md, marginTop: tokens.spacing.md },
          ]}
        >
          <View
            style={[
              s.skeletonCard,
              { height: scaleSize(180), borderRadius: tokens.radii.picture },
            ]}
          />
          <View
            style={[
              s.skeletonCard,
              { height: scaleSize(180), borderRadius: tokens.radii.picture },
            ]}
          />
        </View>
      </View>
    );
  }

  const empty = state === "empty";
  return (
    <View
      accessibilityRole={state === "error" ? "alert" : undefined}
      style={[s.stateWrap, stateStyle]}
      testID={`learning-${state}-state`}
    >
      <View
        style={[
          s.stateIcon,
          {
            width: scaleSize(72),
            height: scaleSize(72),
            borderRadius: tokens.radii.button,
            marginBottom: tokens.spacing.md,
          },
          state === "error" && { backgroundColor: "#FFF0F3" },
        ]}
      >
        <Icon
          name={empty ? "sparkles" : "cloud-offline-outline"}
          size={scaleSize(32)}
          color={
            empty ? learningTokens.color.purple : learningTokens.color.error
          }
        />
      </View>
      <TextLabel
        size={fs(24)}
        maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
        weight="black"
        style={s.stateTitle}
      >
        {empty ? "Your lessons are on the way" : "Lessons need a quick retry"}
      </TextLabel>
      <TextLabel
        size={fs(15)}
        maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
        color={learningTokens.color.secondaryInk}
        weight="semibold"
        style={s.stateMessage}
      >
        {message ||
          (empty
            ? "Bhalu is preparing a friendly first adventure for you."
            : "We couldn’t open the lesson shelf. Your progress is still safe.")}
      </TextLabel>
      {onAction && (
        <View style={s.stateAction}>
          <Button
            title={empty ? "Back to my world" : "Try again"}
            icon={empty ? "home-outline" : "refresh"}
            onPress={onAction}
          />
        </View>
      )}
    </View>
  );
}

function LearningHubHeader({ learnerName, onBack }: { learnerName: string; onBack?: () => void }) {
  const { fs, s: scaleSize, tokens } = useResponsive();
  return (
    <View
      style={[s.header, { minHeight: scaleSize(72), gap: tokens.spacing.sm }]}
      testID="learning-hub-header"
    >
      {onBack && (
        <Tap
          testID="learning-back"
          label="Back to my world"
          sound="navigate-back"
          onPress={onBack}
          style={[s.backButton, { width: Math.max(48, scaleSize(48)), minHeight: Math.max(48, scaleSize(48)) }]}
        >
          <Icon name="arrow-back" size={25} color={learningTokens.color.purple} />
        </Tap>
      )}
      <View style={s.headerCopy}>
        <TextLabel
          size={fs(11)}
          maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
          color={learningTokens.color.purple}
          weight="black"
          style={s.eyebrow}
        >
          LEARNING HUB
        </TextLabel>
        <TextLabel
          size={fs(30)}
          maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
          color={learningTokens.color.purple}
          weight="black"
        >
          Discover
        </TextLabel>
        <TextLabel
          size={fs(14)}
          maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
          color={learningTokens.color.secondaryInk}
          weight="semibold"
        >
          Let&apos;s learn, {learnerName || "Little Explorer"}!
        </TextLabel>
      </View>
      <Mascot mood="curious" size={scaleSize(72)} />
    </View>
  );
}

export function LessonCategoryCard({
  lesson,
  width,
  wide,
  onPress,
}: {
  lesson: LearningHubLesson;
  width: DimensionValue;
  wide: boolean;
  onPress: () => void;
}) {
  const { fs, s: scaleSize, tokens } = useResponsive();
  const status = lesson.done ? "Completed" : "Open lesson";
  const showCompletionLabel =
    wide || (typeof width === "number" && width >= 180);
  return (
    <Tap
      label={`${lesson.title}. ${lesson.urdu}. ${status}.`}
      sound="card-select"
      onPress={onPress}
      style={[
        s.lessonCard,
        {
          width,
          backgroundColor: lesson.color,
          minHeight: scaleSize(wide ? 148 : 190),
          padding: tokens.spacing.md,
          borderRadius: tokens.radii.picture,
          shadowRadius: tokens.spacing.sm,
          shadowOffset: { width: 0, height: tokens.spacing.xs },
          ...(lesson.done && { borderColor: "#218575" }),
        },
      ]}
      testID={`learning-card-${lesson.id}`}
    >
      {lesson.done && (
        <View
          pointerEvents="none"
          accessible={false}
          testID={`learning-completed-${lesson.id}`}
          style={s.completedBadge}
        >
          <Icon name="checkmark-circle" size={20} color="#218575" />
          {showCompletionLabel && (
            <TextLabel
              size={fs(11)}
              weight="extra"
              color="#196E62"
              maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
            >
              Completed
            </TextLabel>
          )}
        </View>
      )}
      <View style={[s.cardBody, wide && s.cardBodyWide]}>
        <View
          style={[
            s.cardArtFrame,
            { height: scaleSize(116) },
            wide && { width: "45%", height: scaleSize(126) },
          ]}
        >
          <Image
            source={lesson.art}
            resizeMode="contain"
            accessible={false}
            style={s.cardArt}
          />
        </View>
        <View
          style={[
            s.cardTitles,
            wide && [s.cardTitlesWide, { paddingStart: tokens.spacing.md }],
          ]}
        >
          <TextLabel
            size={fs(15)}
            maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
            color={learningTokens.color.ink}
            weight="black"
            style={s.cardTitle}
          >
            {lesson.title}
          </TextLabel>
          <TextLabel
            urdu
            size={fs(20)}
            color={lesson.ink}
            maxFontSizeMultiplier={responsiveConfig.maxFontSizeMultiplier}
            style={[
              s.cardUrdu,
              {
                lineHeight: fs(20) * responsiveConfig.type.urduLineHeight,
                writingDirection: "rtl",
                includeFontPadding: true,
              },
            ]}
          >
            {lesson.urdu}
          </TextLabel>
        </View>
      </View>
    </Tap>
  );
}

export default function LearningHub({
  learnerName,
  lessons,
  onOpenLesson,
  status = "ready",
  errorMessage,
  onRetry,
  onBack,
}: LearningHubProps) {
  const responsive = useResponsive();
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const layout = getLearningHubLayout(
    measuredWidth ?? responsive.safeWidth,
    responsive.scale,
    responsive.fontScale,
  );
  const hasLessons = lessons.length > 0;

  return (
    <View
      style={s.root}
      testID="learning-hub"
      onLayout={({ nativeEvent }) => {
        const width = nativeEvent.layout.width;
        if (width > 0)
          setMeasuredWidth((previous) =>
            previous === width ? previous : width,
          );
      }}
    >
      <LinearGradient
        pointerEvents="none"
        colors={[
          learningTokens.color.canvasTop,
          learningTokens.color.canvasMiddle,
          learningTokens.color.canvasBottom,
        ]}
        locations={[0, 0.56, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <Screen
        background="transparent"
        contentStyle={[
          s.screenContent,
          {
            maxWidth: responsiveConfig.maxContentWidth,
            paddingHorizontal: layout.padding,
            paddingTop: layout.tokens.spacing.lg,
            paddingBottom: layout.tokens.spacing.xl,
          },
        ]}
      >
        {status === "loading" ? (
          <LearningHubState state="loading" />
        ) : status === "error" ? (
          <LearningHubState
            state="error"
            message={errorMessage}
            onAction={onRetry}
          />
        ) : !hasLessons ? (
          <LearningHubState state="empty" onAction={onBack} />
        ) : (
          <>
            <LearningHubHeader learnerName={learnerName} onBack={onBack} />
            <View
              style={[
                s.sectionHeader,
                {
                  marginTop: layout.tokens.spacing.lg,
                  marginBottom: layout.tokens.spacing.md,
                  gap: layout.tokens.spacing.md,
                },
              ]}
            >
              <TextLabel
                size={responsive.fs(21)}
                maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                weight="black"
              >
                Choose a lesson
              </TextLabel>
              <TextLabel
                size={responsive.fs(12)}
                maxFontSizeMultiplier={layout.maxFontSizeMultiplier}
                color={learningTokens.color.secondaryInk}
                weight="extra"
              >
                {lessons.length} friendly worlds
              </TextLabel>
            </View>
            <View
              style={[s.lessonGrid, { gap: layout.gap }]}
              testID="learning-lesson-grid"
            >
              {lessons.map((lesson) => (
                <LessonCategoryCard
                  key={lesson.id}
                  lesson={lesson}
                  width={layout.cardWidth}
                  wide={layout.columns === 1}
                  onPress={() => onOpenLesson(lesson)}
                />
              ))}
            </View>
          </>
        )}
      </Screen>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, minWidth: 0, direction: "ltr" },
  screenContent: { gap: 0, paddingTop: 18, paddingBottom: 34 },
  header: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    borderRadius: learningTokens.radius.control,
    borderWidth: 1,
    borderColor: learningTokens.color.line,
    backgroundColor: learningTokens.color.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCopy: { flex: 1, minWidth: 0, paddingRight: 8 },
  eyebrow: { letterSpacing: 1.2 },
  sectionHeader: {
    marginTop: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  lessonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  lessonCard: {
    minHeight: learningTokens.size.cardPhone,
    borderRadius: learningTokens.radius.card,
    padding: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A28531A",
    shadowColor: "#35305E",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  lessonCardWide: { minHeight: 148 },
  completedBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 28,
    paddingVertical: 3,
    paddingHorizontal: 5,
    borderRadius: 14,
    backgroundColor: "#F0FCF8",
    borderWidth: 1,
    borderColor: "#8AC5B6",
  },
  cardBody: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  cardBodyWide: {
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingRight: 0,
  },
  cardArtFrame: {
    width: "100%",
    height: 116,
    alignItems: "center",
    justifyContent: "center",
  },
  cardArtFrameWide: { width: "45%", height: 126 },
  cardArt: { width: "100%", height: "100%" },
  cardTitles: { width: "100%", alignItems: "center" },
  cardTitlesWide: { flex: 1, minWidth: 0, alignItems: "flex-start" },
  cardTitle: { textAlign: "center", flexShrink: 1 },
  cardUrdu: { textAlign: "center", marginTop: -1, flexShrink: 1 },
  stateWrap: {
    flex: 1,
    minHeight: 520,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
  },
  stateIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: learningTokens.color.purpleSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  stateTitle: { textAlign: "center", marginTop: 12 },
  stateMessage: { maxWidth: 430, textAlign: "center", marginTop: 6 },
  stateAction: { marginTop: 20, minWidth: 210 },
  skeletonRow: { width: "100%", flexDirection: "row", gap: 12, marginTop: 12 },
  skeletonCard: {
    flex: 1,
    height: 180,
    borderRadius: learningTokens.radius.card,
    backgroundColor: learningTokens.color.quiet,
  },
});
