import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AppState,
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
import { ActivityButton, useActivitySize } from "../components/ActivityStage";
import { activitySizes } from "../data/activity-layout";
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
  const { width, height } = useActivitySize();
  const sizes = activitySizes(width, height);
  const coachHeight = Math.min(470, Math.max(180, height * 0.82));
  const coachWidth = coachHeight * (2 / 3);
  const swatchSize = sizes.compact ? 26 : 36;
  const swatchGap = sizes.compact ? 5 : 7;
  const palettePadding = sizes.compact ? 6 : 8;
  const paletteHeight =
    crayons.length * swatchSize +
    (crayons.length - 1) * swatchGap +
    palettePadding * 2;
  const canvasWidth = useRef(320);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const letter = tracingLetters[index];
  const done = isComplete(letter, trace);
  const current = letter.steps[trace.step];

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
    commit(createTraceState());
    setDemo(false);
    setStaticStep(0);
    setClock(0);
    setEarned(0);
  };
  const choose = (n: number) => {
    if (n < 0 || n >= tracingLetters.length) return;
    setIndex(n);
    reset();
    setLibrary(false);
  };
  const inputRef = useRef<
    (action: "start" | "move" | "end", point?: Point) => void
  >(() => {});
  inputRef.current = (action, point) => {
    if (demo || library || !foreground) return;
    const before = traceRef.current;
    const next = traceInput(letter, before, action, point);
    commit(next);
    if (next.step !== before.step) {
      setClock(0);
      if (Platform.OS !== "web")
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      if (isComplete(letter, next)) {
        const old = progressRef.current;
        const saved = finishActivity(old, `trace-${letter.id}`, 3);
        setEarned(saved.stars - old.stars);
        progressRef.current = saved;
        updateProgress(saved);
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
  const guideArrows =
    shownStep?.kind === "stroke"
      ? tracingGuideArrows({
          stepLength: shownStep.length,
          travel,
          following: trace.engaged || demo,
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
    inputRef.current("end");
    setDemo(!demo);
    setStaticStep(0);
    setClock(0);
  };
  return (
    <View style={s.root}>
      <Image
        source={require("../assets/tracing/trace-garden-background.png")}
        resizeMode="cover"
        fadeDuration={0}
        accessible={false}
        style={s.background}
      />
      <View style={[s.scene, library && { display: "none" }]}>
        <View style={s.leftRail}>
          <ActivityButton icon="arrow-back" label="Go back" onPress={back} />
          <ActivityButton
            icon="grid-outline"
            label="Choose a letter"
            selected={library}
            onPress={() => {
              inputRef.current("end");
              setLibrary(!library);
              setDemo(false);
            }}
          />
        </View>
        <View style={s.center}>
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
                {start && !done && !trace.engaged && (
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
            style={s.progress}
            accessibilityRole="progressbar"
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
        <View style={s.rightRail}>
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
            onPress={reset}
          />
          <View style={{ flex: 1 }} />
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
              onPress={() =>
                index < tracingLetters.length - 1
                  ? choose(index + 1)
                  : setLibrary(true)
              }
            />
          )}
        </View>
        <View
          accessibilityLabel="Crayon colors"
          style={[
            s.palette,
            {
              top: Math.max(8, (height - paletteHeight) / 2),
              gap: swatchGap,
              padding: palettePadding,
            },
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
        <View
          accessible
          accessibilityLabel="Bhalu points toward the tracing path"
          pointerEvents="none"
          style={[s.coach, { width: coachWidth, height: coachHeight }]}
        >
          <Image
            source={require("../assets/tracing/trace-coach-bhalu.png")}
            resizeMode="contain"
            accessible={false}
            style={s.coachImage}
          />
        </View>
      </View>
      {library && (
        <View style={s.library} accessibilityViewIsModal>
          <View style={s.libraryHeader}>
            <ActivityButton
              icon="close"
              label="Back to tracing"
              onPress={() => setLibrary(false)}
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
    backgroundColor: "#DDEFC1",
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
    left: 76,
    bottom: 44,
    zIndex: 2,
  },
  coachImage: { width: "100%", height: "100%" },
  library: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#F1FAF3FA",
    padding: 12,
    zIndex: 5,
  },
  libraryHeader: { alignItems: "flex-end", height: 54 },
  libraryGrid: {
    flexDirection: "row",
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
