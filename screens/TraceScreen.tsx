import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AppState,
  BackHandler,
  Image,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { TextLabel, Tap, Icon } from "../components/ui";
import { useApp } from "../context/AppContext";
import { tracingLetters } from "../data/tracing-letters";
import {
  ActivityButton,
  useActivitySize,
  useFullBleedActivityBackground,
} from "../components/ActivityStage";
import { tracingLayout } from "../data/tracing-layout";
import {
  createTracingAccuracy,
  scoreTracingInput,
  tracingResult,
} from "../data/tracing-score";
import type { TracingResult } from "../data/tracing-score";
import { gameAudioSources } from "../data/game-audio-sources";
import { tracingFills, tracingSilhouettes } from "../data/tracing-fill";
import { TracingInk } from "../components/TracingInk";
import {
  createTraceState,
  isComplete,
  pointAt,
  traceInput,
  traceProgress,
} from "../data/tracing-engine";
import type { Point, TraceState, TraceStep } from "../data/tracing-engine";
import { finishActivity } from "../data/progress";
import { tracingGuideArrows } from "../data/tracing-guidance";
import {
  tracingCoachAudioSources,
  tracingLetterAudioSources,
} from "../data/tracing-audio-sources";
import { useRecordedLessonAudio } from "../components/useRecordedLessonAudio";
import { appAudio } from "../audio/app-audio";

const crayons = [
  { name: "purple", color: "#8B67BE" },
  { name: "turquoise", color: "#28A99A" },
  { name: "orange", color: "#E8A13C" },
  { name: "pink", color: "#DC7F9F" },
  { name: "blue", color: "#427DD7" },
  { name: "green", color: "#46A96D" },
  { name: "red", color: "#E45D50" },
  { name: "brown", color: "#8A5B3D" },
];
function DirectionArrow({
  step,
  travel,
  opacity = 1,
  number,
}: {
  step: TraceStep;
  travel: number;
  opacity?: number;
  number?: number;
}) {
  const p = pointAt(step, travel);
  return (
    <G opacity={opacity}>
      <G transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
        <Circle r={15} fill="#FFFDF7" stroke="#F2C65C" strokeWidth={2} />
        <Path d="M -8 -3.5 H 1 V -8 L 11 0 L 1 8 V 3.5 H -8 Z" fill="#275D68" />
      </G>
      {number && (
        <SvgText
          x={p.x + 17}
          y={p.y - 12}
          fontSize={11}
          fontWeight="bold"
          fill="#93601E"
        >
          {number}
        </SvgText>
      )}
    </G>
  );
}

export default function TraceScreen() {
  const { route, back, progress, updateProgress } = useApp();
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      tracingLetters.findIndex((l) => l.id === route.params?.letterId),
    ),
  );
  const [trace, setTrace] = useState(createTraceState);
  const traceRef = useRef(trace);
  const [ink, setInk] = useState(crayons[0].color);
  const [library, setLibrary] = useState(false);
  const [demo, setDemo] = useState(false);
  const [staticStep, setStaticStep] = useState(0);
  const [clock, setClock] = useState(0);
  const [foreground, setForeground] = useState(true);
  const [earned, setEarned] = useState(0);
  const accuracyRef = useRef(createTracingAccuracy());
  const [result, setResult] = useState<TracingResult | null>(null);
  const [audioCue, setAudioCue] = useState<{
    source: number;
    token: number;
  } | null>(null);
  const audioToken = useRef(0);
  const retryPromptedStep = useRef(-1);
  const pencilTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopPencil = useCallback(() => {
    if (pencilTimer.current) clearTimeout(pencilTimer.current);
    pencilTimer.current = null;
    appAudio.stop("pencil-loop");
  }, []);
  useEffect(() => stopPencil, [stopPencil]);
  const playAudio = useCallback((source: number) => {
    stopPencil();
    audioToken.current += 1;
    setAudioCue({ source, token: audioToken.current });
  }, [stopPencil]);
  const { stop: stopAudio } = useRecordedLessonAudio(
    audioCue?.source ?? null,
    progress.sound,
    true,
    audioCue?.token ?? 0,
  );
  const { width, height } = useActivitySize();
  const fullBleedBackground = useFullBleedActivityBackground();
  const sizes = tracingLayout(width, height);
  const {
    coachLeft,
    coachHeight,
    coachWidth,
    swatchSize,
    swatchGap,
    palettePadding,
  } = sizes;
  const canvasWidth = useRef(320);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const letter = tracingLetters[index];
  const done = isComplete(letter, trace);
  useEffect(() => {
    if (!result) return;
    const timers = Array.from({ length: result.stars }, (_, i) =>
      setTimeout(() => appAudio.play("star-collect"), 1200 + i * 430));
    return () => timers.forEach(clearTimeout);
  }, [result]);
  const current = letter.steps[trace.step];

  const closeLibrary = useCallback(() => {
    appAudio.play("panel-close");
    setLibrary(false);
    playAudio(tracingLetterAudioSources[letter.id]);
  }, [letter.id, playAudio]);

  useEffect(() => {
    if (!library || Platform.OS !== "android") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      closeLibrary();
      return true;
    });
    return () => listener.remove();
  }, [library, closeLibrary]);

  useEffect(() => {
    retryPromptedStep.current = -1;
    playAudio(tracingLetterAudioSources[letter.id]);
  }, [letter.id, playAudio]);

  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      const active = state === "active";
      setForeground(active);
      if (!active) {
        const next = {
          ...traceRef.current,
          engaged: false,
          needsLift: false,
          lastInput: null,
        };
        traceRef.current = next;
        setTrace(next);
      }
    });
    return () => listener.remove();
  }, []);
  // Stop guidance timers on unmount, background, reduced motion and completion.
  useEffect(() => {
    if (!foreground || !progress.motion || done || library) return;
    const interval = demo ? 40 : 160;
    const timer = setInterval(() => setClock((t) => t + interval), interval);
    return () => clearInterval(timer);
  }, [demo, foreground, progress.motion, done, library]);

  const commit = (state: TraceState) => {
    traceRef.current = state;
    setTrace(state);
  };
  const reset = () => {
    stopPencil();
    commit(createTraceState());
    setDemo(false);
    setStaticStep(0);
    setClock(0);
    setEarned(0);
    accuracyRef.current = createTracingAccuracy();
    setResult(null);
    retryPromptedStep.current = -1;
  };
  const choose = (n: number) => {
    if (n < 0 || n >= tracingLetters.length) return;
    appAudio.play("card-select");
    setIndex(n);
    reset();
    setLibrary(false);
    if (n === index) playAudio(tracingLetterAudioSources[letter.id]);
  };
  const inputRef = useRef<
    (action: "start" | "move" | "end", point?: Point) => void
  >(() => {});
  inputRef.current = (action, point) => {
    if (demo || library || result || !foreground) return;
    const before = traceRef.current;
    const next = traceInput(letter, before, action, point);
    if (action === "end" || next.step !== before.step || !next.engaged) stopPencil();
    else if (action === "move" && next.travel > before.travel) {
      appAudio.play("pencil-loop");
      if (pencilTimer.current) clearTimeout(pencilTimer.current);
      pencilTimer.current = setTimeout(stopPencil, 160);
    }
    accuracyRef.current = scoreTracingInput(
      letter,
      accuracyRef.current,
      before,
      next,
      action,
      point,
    );
    commit(next);
    if (
      action === "end" &&
      (before.feedback === "start" || before.feedback === "resume") &&
      retryPromptedStep.current !== before.step
    ) {
      retryPromptedStep.current = before.step;
      appAudio.play("try-again");
      playAudio(tracingCoachAudioSources["try-again"]);
    }
    if (next.step !== before.step) {
      retryPromptedStep.current = -1;
      setClock(0);
      if (Platform.OS !== "web")
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      if (isComplete(letter, next)) {
        appAudio.play("lesson-complete");
        const old = progressRef.current;
        const completedResult = tracingResult(
          letter,
          next,
          accuracyRef.current,
        );
        setResult(completedResult);
        const saved = finishActivity(
          old,
          `trace-${letter.id}`,
          completedResult.stars,
        );
        const reward = saved.stars - old.stars;
        setEarned(reward);
        progressRef.current = saved;
        updateProgress(saved);
        playAudio(
          reward === 3
            ? tracingCoachAudioSources["complete-new"]
            : reward === 0
              ? tracingCoachAudioSources["complete-again"]
              : gameAudioSources.common.letterComplete,
        );
      } else {
        appAudio.play("trace-step");
        playAudio(tracingCoachAudioSources["step-done"]);
      }
    }
  };
  const responder = useMemo(() => {
    const send = (
      action: "start" | "move",
      e: { nativeEvent: { locationX: number; locationY: number } },
    ) => {
      const scale = 320 / Math.max(1, canvasWidth.current);
      inputRef.current(action, {
        x: e.nativeEvent.locationX * scale,
        y: e.nativeEvent.locationY * scale,
      });
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => send("start", e),
      onPanResponderMove: (e) => send("move", e),
      onPanResponderRelease: () => inputRef.current("end"),
      onPanResponderTerminate: () => inputRef.current("end"),
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
    });
  }, []);

  const demoDurations = letter.steps.map((s) =>
    s.kind === "dot" ? 1000 : Math.max(1700, s.length * 12) + 600,
  );
  const demoTotal = demoDurations.reduce((a, b) => a + b, 0);
  let demoStep = 0,
    offset = clock % (demoTotal + 900);
  while (
    demoStep < letter.steps.length - 1 &&
    offset >= demoDurations[demoStep]
  )
    offset -= demoDurations[demoStep++];
  const shownIndex = demo
    ? progress.motion
      ? demoStep
      : staticStep
    : trace.step;
  const shownStep = letter.steps[shownIndex];
  const demoTravel =
    shownStep && demo
      ? shownStep.length *
        (progress.motion
          ? Math.min(
              1,
              Math.max(0, (offset - 300) / (demoDurations[shownIndex] - 600)),
            )
          : 1)
      : 0;
  const travel = demo ? demoTravel : trace.travel;
  const start = shownStep ? pointAt(shownStep, demo ? 0 : travel) : null;
  const followingGuide =
    demo || (trace.engaged && trace.feedback === "tracing");
  const guideArrows =
    shownStep?.kind === "stroke"
      ? tracingGuideArrows({
          stepLength: shownStep.length,
          travel,
          following: followingGuide,
          motion: progress.motion,
          clock,
        })
      : [];
  const message = done
    ? earned
      ? `Beautiful ${letter.name}! You earned ${earned} stars.`
      : `Beautiful ${letter.name}! Your stars are already saved.`
    : demo
      ? progress.motion
        ? "Watch the arrows. Each new stroke starts at a star."
        : "Follow the numbered arrows in order. Tap Back to tracing when you are ready."
      : trace.feedback === "step-done"
        ? current.kind === "dot"
          ? "Lovely! Lift your finger, then tap the glowing dot."
          : "Lovely! Lift your finger. Start the next step at the star."
        : trace.feedback === "start"
          ? current.kind === "dot"
            ? "Tap the glowing dot. One little tap is enough."
            : "Start at the golden star. Follow the blinking arrow."
          : trace.feedback === "resume"
            ? current.kind === "dot"
              ? current.hint
              : "You’re doing well. Continue from the golden star and follow the arrow."
            : current.hint;

  const watch = () => {
    appAudio.play("hint-reveal");
    inputRef.current("end");
    const watching = !demo;
    setDemo(watching);
    setStaticStep(0);
    setClock(0);
    playAudio(
      watching
        ? tracingCoachAudioSources.watch
        : tracingLetterAudioSources[letter.id],
    );
  };
  const nextLetter = () => {
    appAudio.play("navigate-next");
    if (index < tracingLetters.length - 1) choose(index + 1);
    else {
      reset();
      stopAudio();
      setLibrary(true);
    }
  };
  const redo = () => {
    appAudio.play("erase-reset");
    reset();
    playAudio(tracingLetterAudioSources[letter.id]);
  };
  return (
    <View style={s.root}>
      {!fullBleedBackground && (
        <Image
          source={require("../assets/tracing/trace-garden-background.webp")}
          resizeMode="stretch"
          fadeDuration={0}
          accessible={false}
          style={s.background}
        />
      )}
      <View
        style={[s.scene, library && { display: "none" }]}
        pointerEvents={result ? "none" : "auto"}
        accessibilityElementsHidden={!!result}
        importantForAccessibility={result ? "no-hide-descendants" : "auto"}
      >
        <View style={[s.leftRail, sizes.stacked && [s.stackedRail, { left: 8, gap: sizes.railGap }]]}>
          <ActivityButton
            icon="arrow-back"
            label="Go back"
            onPress={() => {
              stopAudio();
              back();
            }}
          />
          <ActivityButton
            icon="grid-outline"
            label="Choose a letter"
            selected={library}
            onPress={() => {
              inputRef.current("end");
              stopAudio();
              setLibrary(!library);
              appAudio.play(library ? "panel-close" : "panel-open");
              setDemo(false);
            }}
          />
        </View>
        <View style={[s.center, sizes.stacked && { paddingTop: sizes.topReserved, paddingBottom: sizes.bottomReserved }]}>
          <View
            testID="tracing-canvas"
            onLayout={(e) => {
              inputRef.current("end");
              if (e.nativeEvent.layout.width > 0)
                canvasWidth.current = e.nativeEvent.layout.width;
            }}
            style={[
              { width: sizes.canvas, height: sizes.canvas },
              Platform.OS === "web" &&
                ({ touchAction: "none", userSelect: "none" } as any),
            ]}
            {...responder.panHandlers}
            accessibilityLabel={`Drawing canvas for ${letter.name}. ${message}`}
          >
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <Svg
                width="100%"
                height="100%"
                viewBox="0 0 320 320"
                style={StyleSheet.absoluteFill}
              >
                <Path
                  d={tracingSilhouettes[letter.id]}
                  fill="none"
                  stroke="#263238"
                  strokeWidth={4}
                  strokeLinejoin="round"
                  fillRule="evenodd"
                />
                <Path
                  d={tracingSilhouettes[letter.id]}
                  fill={done ? ink : "#FFFFFF"}
                  stroke="#FFFFFF"
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                  fillRule="evenodd"
                />
                {letter.steps.map((step, n) =>
                  n < shownIndex && !done ? (
                    <TracingInk
                      key={n}
                      step={step}
                      geometry={tracingFills[letter.id][n]}
                      travel={step.length}
                      color={ink}
                    />
                  ) : null,
                )}
                {shownStep &&
                  (travel > 0 || (demo && shownStep.kind === "dot")) && (
                    <TracingInk
                      step={shownStep}
                      geometry={tracingFills[letter.id][shownIndex]}
                      travel={travel}
                      color={ink}
                    />
                  )}
                {shownStep?.kind === "stroke" &&
                  guideArrows.map((arrow, n) => (
                    <DirectionArrow
                      key={`${shownIndex}-${n}-${arrow.number ?? "moving"}`}
                      step={shownStep}
                      travel={arrow.travel}
                      opacity={arrow.opacity}
                      number={arrow.number}
                    />
                  ))}
                {start &&
                  !done &&
                  (!trace.engaged || trace.feedback === "resume") && (
                    <G>
                      <Circle
                        cx={start.x}
                        cy={start.y}
                        r={shownStep.kind === "dot" ? 20 : 14}
                        fill="#F8D777"
                        opacity={
                          shownStep.kind === "dot" && progress.motion
                            ? Math.floor(clock / 480) % 3 === 1
                              ? 0.4
                              : 0.85
                            : 0.96
                        }
                        stroke="#FFF"
                        strokeWidth={2.5}
                      />
                      {shownStep.kind === "dot" ? (
                        <SvgText
                          x={start.x}
                          y={start.y + 4.5}
                          fontSize={13}
                          fontWeight="bold"
                          fill="#946721"
                          textAnchor="middle"
                        >
                          {shownIndex + 1}
                        </SvgText>
                      ) : (
                        <Path
                          d={`M ${start.x} ${start.y - 7} l 2.1 4.5 4.9 .6 -3.6 3.4 .9 4.9 -4.3 -2.4 -4.3 2.4 .9 -4.9 -3.6 -3.4 4.9 -.6 Z`}
                          fill="#A6772B"
                        />
                      )}
                    </G>
                  )}
              </Svg>
            </View>
          </View>
          <View
            pointerEvents="none"
            style={[s.progress, sizes.stacked && { bottom: sizes.paletteBottom + sizes.paletteHeight + 5 }]}
            accessibilityRole="progressbar"
            testID="tracing-progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(traceProgress(letter, trace) * 100)}
            accessibilityValue={{
              min: 0,
              max: 100,
              now: Math.round(traceProgress(letter, trace) * 100),
            }}
          >
            {done ? (
              <Icon name="checkmark-circle" color="#259775" size={24} />
            ) : (
              letter.steps.map((_, n) => (
                <View
                  key={n}
                  style={[
                    s.dot,
                    { backgroundColor: n < trace.step ? ink : "#DDE6E2" },
                  ]}
                />
              ))
            )}
          </View>
        </View>
        <View style={[
          s.rightRail,
          sizes.stacked && [s.stackedRail, { right: 8, gap: sizes.railGap, top: sizes.splitToolbar ? 58 : 6 }],
        ]}>
          <ActivityButton
            icon={demo ? "hand-left-outline" : "play"}
            label={demo ? "Back to tracing" : "Watch how to write"}
            onPress={watch}
            selected={demo}
            disabled={done}
          />
          <ActivityButton
            icon="refresh"
            label="Restart this letter"
            onPress={redo}
          />
          {!sizes.stacked && <View style={{ flex: 1 }} />}
          {demo && !progress.motion && letter.steps.length > 1 ? (
            <ActivityButton
              icon="play-skip-forward"
              label="Show the next step"
              onPress={() =>
                setStaticStep((n) => (n + 1) % letter.steps.length)
              }
            />
          ) : (
            <ActivityButton
              icon="arrow-forward"
              label="Next letter"
              color={done ? "#259775" : "#276E69"}
              onPress={nextLetter}
            />
          )}
        </View>
        <View
          accessibilityLabel="Crayon colors"
          style={[
            s.palette,
            {
              gap: swatchGap,
              padding: palettePadding,
            },
            sizes.stacked ? {
              bottom: sizes.paletteBottom,
              width: sizes.paletteWidth,
              right: (width - sizes.paletteWidth) / 2,
              flexDirection: "row",
              flexWrap: "wrap",
            } : { top: sizes.paletteTop },
          ]}
        >
          {crayons.map((c) => (
            <Tap
              key={c.name}
              testID={`crayon-${c.name}`}
              label={`Choose ${c.name} crayon`}
              onPress={() => setInk(c.color)}
              style={[
                s.swatch,
                {
                  width: swatchSize,
                  height: swatchSize,
                  borderRadius: swatchSize / 2,
                  backgroundColor: c.color,
                },
                ink === c.color && s.swatchSelected,
              ]}
            >
              {ink === c.color && (
                <Icon
                  name="checkmark"
                  size={sizes.compact ? 18 : 23}
                  color="#FFFFFF"
                />
              )}
            </Tap>
          ))}
        </View>
        {coachHeight > 0 && <View
          testID="tracing-mascot"
          accessible
          accessibilityLabel="Bhalu points toward the tracing path"
          pointerEvents="none"
          style={[
            s.coach,
            {
              left: coachLeft,
              width: coachWidth,
              height: coachHeight,
              bottom: sizes.coachBottom,
            },
          ]}
        >
          <Image
            source={require("../assets/tracing/trace-coach-bhalu.webp")}
            resizeMode="contain"
            accessible={false}
            style={s.coachImage}
          />
        </View>}
      </View>
      {result && (
        <View style={s.completionOverlay} accessibilityViewIsModal>
          <View
            testID="tracing-completion-card"
            role="dialog"
            accessibilityLabel={`${letter.name} complete. ${result.stars} out of 3 stars. ${result.accuracy} percent tracing accuracy.`}
            style={[
              s.completionCard,
              { width: sizes.cardWidth, maxHeight: height - 32 },
            ]}
          >
            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={s.completionContent}
              showsVerticalScrollIndicator={false}
            >
              <TextLabel
                size={sizes.compact ? 24 : 28}
                weight="extra"
                color="#276E69"
                accessibilityRole="header"
              >
                Well done!
              </TextLabel>
              <View
                testID="tracing-score-stars"
                accessible
                accessibilityLabel={`${result.stars} out of 3 stars`}
                style={s.stars}
              >
                {[1, 2, 3].map((n) => (
                  <Icon
                    key={n}
                    name={n <= result.stars ? "star" : "star-outline"}
                    size={sizes.compact ? 36 : 44}
                    color={n <= result.stars ? "#F2B839" : "#D7E0D9"}
                  />
                ))}
              </View>
              <TextLabel
                size={16}
                color="#466B65"
                style={{ textAlign: "center" }}
              >
                {letter.name} complete · {result.accuracy}% accuracy
              </TextLabel>
              <TextLabel
                size={13}
                weight="semibold"
                color="#70847D"
                style={{ textAlign: "center" }}
              >
                {earned
                  ? `${earned} ${earned === 1 ? "star" : "stars"} added!`
                  : "Practice round · stars already saved"}
              </TextLabel>
              <View style={s.completionActions}>
                <Tap
                  testID="tracing-redo"
                  label="Redo this letter"
                  onPress={redo}
                  style={[s.completionButton, s.redoButton]}
                >
                  <Icon name="refresh" size={22} color="#276E69" />
                  <TextLabel size={18} color="#276E69">
                    Redo
                  </TextLabel>
                </Tap>
                <Tap
                  testID="tracing-next"
                  label={
                    index < tracingLetters.length - 1
                      ? "Next letter"
                      : "Choose another letter"
                  }
                  onPress={nextLetter}
                  style={[s.completionButton, s.nextButton]}
                >
                  <TextLabel size={18} color="#FFFFFF">
                    Next
                  </TextLabel>
                  <Icon name="arrow-forward" size={22} color="#FFFFFF" />
                </Tap>
              </View>
            </ScrollView>
          </View>
        </View>
      )}
      {library && (
        <View style={s.library} accessibilityViewIsModal>
          <View style={s.libraryHeader}>
            <ActivityButton
              icon="close"
              label="Back to tracing"
              onPress={closeLibrary}
            />
          </View>
          <ScrollView
            contentContainerStyle={s.libraryGrid}
            showsVerticalScrollIndicator={false}
          >
            {tracingLetters.map((l, n) => (
              <Tap
                key={l.id}
                testID={`letter-${l.id}`}
                label={`Trace ${l.name}`}
                onPress={() => choose(n)}
                style={[
                  s.libraryTile,
                  n === index && {
                    backgroundColor: "#D8F3E5",
                    borderColor: "#36998A",
                  },
                ]}
              >
                <TextLabel urdu size={34} color="#276E69">
                  {l.letter}
                </TextLabel>
                {progress.completed.includes(`trace-${l.id}`) && (
                  <View style={s.mastered}>
                    <Icon name="checkmark-circle" size={16} color="#36998A" />
                  </View>
                )}
              </Tap>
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
    backgroundColor: "transparent",
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  scene: { flex: 1, flexDirection: "row", minHeight: 0 },
  leftRail: {
    width: 80,
    padding: 12,
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 2,
  },
  rightRail: {
    width: 80,
    padding: 12,
    alignItems: "center",
    gap: 10,
    zIndex: 2,
  },
  stackedRail: {
    position: "absolute",
    top: 6,
    width: "auto",
    padding: 0,
    flexDirection: "row",
  },
  center: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  progress: { position: "absolute", bottom: 8, flexDirection: "row", gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  palette: {
    position: "absolute",
    right: 88,
    flexDirection: "column",
    backgroundColor: "#FFFFFFE8",
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#365C44",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.13,
    shadowRadius: 12,
    elevation: 4,
    zIndex: 4,
  },
  swatch: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: "#275D68",
  },
  coach: {
    position: "absolute",
    zIndex: 2,
  },
  completionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#183E354D",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  completionCard: {
    backgroundColor: "#FFFDF6",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#163D32",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
    overflow: "hidden",
  },
  completionContent: { padding: 16, alignItems: "center", gap: 4 },
  stars: { flexDirection: "row", gap: 12, marginVertical: 2 },
  completionActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginTop: 10,
  },
  completionButton: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  redoButton: {
    backgroundColor: "#E6F1E9",
    borderColor: "#D1E3D7",
    borderWidth: 2,
  },
  nextButton: { backgroundColor: "#27987B" },
  coachImage: { width: "100%", height: "100%" },
  library: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#F1FAF3FA",
    padding: 12,
    zIndex: 5,
  },
  libraryHeader: { alignItems: "flex-end", height: 54 },
  libraryGrid: {
    flexDirection: "row-reverse",
    direction: "ltr",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    paddingBottom: 12,
  },
  libraryTile: {
    width: 72,
    height: 76,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E0ECE5",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  mastered: { position: "absolute", top: 4, right: 4 },
});
