import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  ImageSourcePropType,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type PanResponderGestureState,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import {
  clampUrduLetterMatchPage,
  createObjectOrder,
  isCorrectUrduLetterMatch,
  UrduLetterMatchObjectKey,
  UrduLetterMatchPair,
  URDU_LETTER_MATCH_PAGE_TOTAL,
  URDU_LETTER_MATCH_TOTAL,
  urduLetterMatchPages,
} from "../data/urdu-letter-match";
import { fonts } from "../theme";
import { useActivitySize } from "./ActivityStage";

const GAME_BACKGROUND = require("../assets/letter-match/quiet-hills-background.png");

const OBJECT_ASSETS: Record<UrduLetterMatchObjectKey, ImageSourcePropType> = {
  pomegranate: require("../assets/letter-match/objects/pomegranate.png"),
  cat: require("../assets/letter-match/objects/cat.png"),
  kite: require("../assets/letter-match/objects/kite.png"),
  butterfly: require("../assets/letter-match/objects/butterfly.png"),
  airplane: require("../assets/letter-match/objects/airplane.png"),
  moon: require("../assets/letter-match/objects/moon.png"),
  tree: require("../assets/letter-match/objects/tree.png"),
  train: require("../assets/letter-match/objects/train.png"),
  apple: require("../assets/letter-match/objects/apple.png"),
  rabbit: require("../assets/letter-match/objects/rabbit.png"),
  lion: require("../assets/letter-match/objects/lion.png"),
  elephant: require("../assets/letter-match/objects/elephant.png"),
  parrot: require("../assets/letter-match/objects/parrot.png"),
  duck: require("../assets/letter-match/objects/duck.png"),
  nose: require("../assets/letter-match/objects/nose.png"),
};

type MatchFeedback = {
  kind: "correct" | "wrong";
  letterId: string;
  objectId: string;
};

type Phase = "playing" | "transition" | "complete";

type ActiveDrag = {
  pairId: string;
  letterId: string;
  originPageX: number;
  originPageY: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  hoverObjectId?: string;
};

type LetterDragHandleProps = {
  pair: UrduLetterMatchPair;
  disabled: boolean;
  tiny: boolean;
  active: boolean;
  onStart: (pair: UrduLetterMatchPair, pageX: number, pageY: number) => void;
  onMove: (pageX: number, pageY: number) => void;
  onRelease: (pageX: number, pageY: number) => void;
  onCancel: () => void;
};

export type UrduLetterMatchGameProps = {
  initialPage?: number;
  motionEnabled?: boolean;
  soundEnabled?: boolean;
  onExit?: () => void;
  onComplete?: () => void;
  onToggleSound?: () => void;
  testID?: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function responderPoint(
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
  starting = false,
) {
  const gestureX = starting ? gesture.x0 : gesture.moveX;
  const gestureY = starting ? gesture.y0 : gesture.moveY;
  return {
    pageX:
      Number.isFinite(gestureX) && gestureX !== 0
        ? gestureX
        : event.nativeEvent.pageX,
    pageY:
      Number.isFinite(gestureY) && gestureY !== 0
        ? gestureY
        : event.nativeEvent.pageY,
  };
}

function connectorPath(fromX: number, fromY: number, toX: number, toY: number) {
  const span = Math.max(1, toX - fromX);
  return `M ${fromX} ${fromY} C ${fromX + span * 0.38} ${fromY}, ${toX - span * 0.38} ${toY}, ${toX} ${toY}`;
}

function playSoftErrorBeat(enabled: boolean) {
  if (!enabled || Platform.OS !== "web") return;
  try {
    const browser = globalThis as typeof globalThis & {
      AudioContext?: new () => any;
      webkitAudioContext?: new () => any;
    };
    const AudioContextClass =
      browser.AudioContext ?? browser.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(190, now);
    oscillator.frequency.exponentialRampToValueAtTime(145, now + 0.09);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.105);
    oscillator.onended = () => context.close().catch(() => {});
  } catch {
    // The two red outline pulses remain if a browser blocks audio.
  }
}

function LetterDragHandle(props: LetterDragHandleProps) {
  const { pair } = props;
  const latest = useRef(props);
  latest.current = props;

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !latest.current.disabled,
        onMoveShouldSetPanResponder: () => !latest.current.disabled,
        onPanResponderGrant: (event, gesture) => {
          const point = responderPoint(event, gesture, true);
          latest.current.onStart(latest.current.pair, point.pageX, point.pageY);
        },
        onPanResponderMove: (event, gesture) => {
          const point = responderPoint(event, gesture);
          latest.current.onMove(point.pageX, point.pageY);
        },
        onPanResponderRelease: (event, gesture) => {
          const point = responderPoint(event, gesture);
          latest.current.onRelease(point.pageX, point.pageY);
        },
        onPanResponderTerminate: () => latest.current.onCancel(),
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
      }),
    [],
  );

  return (
    <View
      testID={`letter-match-drag-handle-${pair.id}`}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Drag Urdu letter ${props.pair.letter} to its picture`}
      accessibilityHint="Touch and drag the arrow to the matching picture"
      accessibilityState={{ disabled: props.disabled }}
      pointerEvents={props.disabled ? "none" : "auto"}
      style={styles.dragTouchTarget}
      {...responder.panHandlers}
    >
      <View
        pointerEvents="none"
        style={[
          styles.dragHandle,
          props.tiny && styles.dragHandleTiny,
          props.active && styles.dragHandleActive,
        ]}
      >
        <View style={styles.dragHandleGlow} />
      </View>
    </View>
  );
}

export default function UrduLetterMatchGame({
  initialPage,
  motionEnabled = true,
  soundEnabled = true,
  onExit,
  onComplete,
  onToggleSound,
  testID = "urdu-letter-match-game",
}: UrduLetterMatchGameProps) {
  const size = useActivitySize();
  const firstPage = clampUrduLetterMatchPage(initialPage);
  const [pageIndex, setPageIndex] = useState(firstPage);
  const [objectOrder, setObjectOrder] = useState(() =>
    createObjectOrder(urduLetterMatchPages[firstPage]),
  );
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<MatchFeedback>();
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>();
  const [locked, setLocked] = useState(false);
  const [phase, setPhase] = useState<Phase>("playing");
  const [hintedPairId, setHintedPairId] = useState<string>();
  const [status, setStatus] = useState<
    "ready" | "dragging" | "correct" | "wrong" | "page-done"
  >("ready");

  const activeDragRef = useRef<ActiveDrag | undefined>(undefined);
  const blink = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const pageMotion = useRef(new Animated.Value(1)).current;
  const blinkAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const shakeAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const pageAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const reducedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionSent = useRef(false);
  const mounted = useRef(true);

  const page = urduLetterMatchPages[pageIndex];
  const compact = size.height < 470 || size.width < 760;
  const tiny = size.height < 350 || size.width < 620;
  const headerHeight = tiny ? 52 : compact ? 64 : 82;
  const outerGap = tiny ? 7 : compact ? 12 : 24;
  const boardPadding = tiny ? 9 : compact ? 13 : 18;
  const rowGap = tiny ? 7 : compact ? 11 : 16;
  const boardWidth = Math.min(1260, Math.max(310, size.width - outerGap * 2));
  const availableMatchHeight = Math.max(
    150,
    size.height - headerHeight - outerGap * 2 - boardPadding * 2,
  );
  const cardHeight = clamp(
    (Math.min(500, availableMatchHeight) - rowGap * 2) / 3,
    tiny ? 62 : 76,
    compact ? 112 : 150,
  );
  const matchHeight = cardHeight * 3 + rowGap * 2;
  const matchWidth = boardWidth - boardPadding * 2;
  const letterCardWidth = clamp(
    matchWidth * (tiny ? 0.27 : 0.21),
    tiny ? 112 : 150,
    compact ? 190 : 252,
  );
  const objectCardWidth = clamp(
    matchWidth * (tiny ? 0.31 : 0.205),
    tiny ? 132 : 150,
    compact ? 210 : 248,
  );
  const imageSize = Math.min(
    cardHeight * (tiny ? 0.76 : 0.82),
    objectCardWidth * 0.68,
  );
  const columnInset = tiny
    ? 0
    : compact
      ? 28
      : clamp(matchWidth * 0.12, 70, 150);
  const leftAnchor = columnInset + letterCardWidth;
  const rightAnchor = matchWidth - columnInset - objectCardWidth;

  const matchedSet = useMemo(() => new Set(matchedPairs), [matchedPairs]);
  const totalFinished = pageIndex * page.pairs.length + matchedPairs.length;
  const letterRow = (pairId: string) =>
    page.pairs.findIndex((candidate) => candidate.id === pairId);
  const objectRow = (pairId: string) =>
    objectOrder.findIndex((candidate) => candidate.id === pairId);
  const rowCenter = (row: number) =>
    cardHeight / 2 + row * (cardHeight + rowGap);

  const clearTimers = () => {
    if (reducedTimer.current) clearTimeout(reducedTimer.current);
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    reducedTimer.current = null;
    transitionTimer.current = null;
    hintTimer.current = null;
  };

  const clearDrag = () => {
    activeDragRef.current = undefined;
    setActiveDrag(undefined);
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      activeDragRef.current = undefined;
      clearTimers();
      blinkAnimation.current?.stop();
      shakeAnimation.current?.stop();
      pageAnimation.current?.stop();
      void Speech.stop().catch(() => {});
      blink.stopAnimation();
      shake.stopAnimation();
      pageMotion.stopAnimation();
    };
  }, []);

  useEffect(() => {
    if (activeDragRef.current) clearDrag();
  }, [size.width, size.height]);

  const resetPage = (nextPage: number) => {
    const safePage = clampUrduLetterMatchPage(nextPage);
    clearDrag();
    setPageIndex(safePage);
    setObjectOrder(createObjectOrder(urduLetterMatchPages[safePage]));
    setMatchedPairs([]);
    setFeedback(undefined);
    setHintedPairId(undefined);
    setLocked(false);
    setStatus("ready");
  };

  const enterNextPage = () => {
    if (pageIndex >= URDU_LETTER_MATCH_PAGE_TOTAL - 1) {
      setPhase("complete");
      setLocked(false);
      if (!completionSent.current) {
        completionSent.current = true;
        onComplete?.();
      }
      return;
    }

    setPhase("transition");
    if (!motionEnabled) {
      resetPage(pageIndex + 1);
      setPhase("playing");
      return;
    }

    const leaveAnimation = Animated.timing(pageMotion, {
      toValue: 0,
      duration: 210,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    pageAnimation.current = leaveAnimation;
    leaveAnimation.start(({ finished }) => {
      if (!finished || !mounted.current) return;
      resetPage(pageIndex + 1);
      const enterAnimation = Animated.timing(pageMotion, {
        toValue: 1,
        duration: 330,
        easing: Easing.out(Easing.back(1.15)),
        useNativeDriver: true,
      });
      pageAnimation.current = enterAnimation;
      enterAnimation.start(({ finished: entered }) => {
        if (entered && mounted.current) setPhase("playing");
      });
    });
  };

  const finishAttempt = (attempt: MatchFeedback) => {
    blink.setValue(0);
    shake.setValue(0);
    setFeedback(undefined);

    if (attempt.kind === "wrong") {
      setStatus("ready");
      setLocked(false);
      return;
    }

    const pair = page.pairs.find(
      (candidate) => candidate.letterId === attempt.letterId,
    );
    const nextMatched = pair ? [...matchedPairs, pair.id] : [...matchedPairs];
    setMatchedPairs(nextMatched);

    if (nextMatched.length === page.pairs.length) {
      setStatus("page-done");
      transitionTimer.current = setTimeout(enterNextPage, 820);
    } else {
      setStatus("ready");
      setLocked(false);
    }
  };

  const runFeedback = (attempt: MatchFeedback) => {
    setFeedback(attempt);
    setLocked(true);
    setStatus(attempt.kind === "correct" ? "correct" : "wrong");
    blinkAnimation.current?.stop();
    shakeAnimation.current?.stop();
    if (reducedTimer.current) clearTimeout(reducedTimer.current);
    blink.setValue(motionEnabled ? 0 : 1);
    shake.setValue(0);

    if (attempt.kind === "wrong") {
      if (Platform.OS === "web") {
        const browserNavigator = (
          globalThis as typeof globalThis & {
            navigator?: { vibrate?: (duration: number) => boolean };
          }
        ).navigator;
        browserNavigator?.vibrate?.(24);
        playSoftErrorBeat(soundEnabled);
      } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
          () => {},
        );
      }
    } else if (Platform.OS !== "web") {
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
    }

    if (!motionEnabled) {
      reducedTimer.current = setTimeout(() => {
        if (mounted.current) finishAttempt(attempt);
      }, 480);
      return;
    }

    const blinkSequence = Animated.sequence([
      Animated.timing(blink, {
        toValue: 1,
        duration: 145,
        useNativeDriver: true,
      }),
      Animated.timing(blink, {
        toValue: 0,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.timing(blink, {
        toValue: 1,
        duration: 145,
        useNativeDriver: true,
      }),
      Animated.timing(blink, {
        toValue: 0,
        duration: 110,
        useNativeDriver: true,
      }),
    ]);
    blinkAnimation.current = blinkSequence;

    if (attempt.kind === "wrong") {
      const shakeSequence = Animated.sequence([
        Animated.timing(shake, {
          toValue: -4,
          duration: 65,
          useNativeDriver: true,
        }),
        Animated.timing(shake, {
          toValue: 4,
          duration: 65,
          useNativeDriver: true,
        }),
        Animated.timing(shake, {
          toValue: -3,
          duration: 65,
          useNativeDriver: true,
        }),
        Animated.timing(shake, {
          toValue: 0,
          duration: 65,
          useNativeDriver: true,
        }),
      ]);
      shakeAnimation.current = shakeSequence;
      Animated.parallel([blinkSequence, shakeSequence]).start(
        ({ finished }) => {
          if (finished && mounted.current) finishAttempt(attempt);
        },
      );
    } else {
      blinkSequence.start(({ finished }) => {
        if (finished && mounted.current) finishAttempt(attempt);
      });
    }
  };

  const tryPair = (letterId: string, objectId: string) => {
    if (locked || phase !== "playing") return;
    const correct = isCorrectUrduLetterMatch(letterId, objectId);
    runFeedback({
      kind: correct ? "correct" : "wrong",
      letterId,
      objectId,
    });
  };

  const dragPoint = (drag: ActiveDrag, pageX: number, pageY: number) => {
    const safeX = Number.isFinite(pageX) && pageX !== 0 ? pageX : undefined;
    const safeY = Number.isFinite(pageY) && pageY !== 0 ? pageY : undefined;
    return {
      x: clamp(
        safeX === undefined
          ? drag.currentX
          : drag.startX + safeX - drag.originPageX,
        drag.startX,
        matchWidth,
      ),
      y: clamp(
        safeY === undefined
          ? drag.currentY
          : drag.startY + safeY - drag.originPageY,
        0,
        matchHeight,
      ),
    };
  };

  const dropTargetAt = (x: number, y: number) => {
    const dropSlop = tiny ? 10 : 14;
    if (x < rightAnchor - dropSlop) return undefined;
    const nearestRow = objectOrder.reduce(
      (best, _candidate, index) =>
        Math.abs(y - rowCenter(index)) < Math.abs(y - rowCenter(best))
          ? index
          : best,
      0,
    );
    const candidate = objectOrder[nearestRow];
    if (
      Math.abs(y - rowCenter(nearestRow)) > cardHeight / 2 + dropSlop ||
      matchedSet.has(candidate.id)
    )
      return undefined;
    return candidate;
  };

  const beginDrag = (
    pair: UrduLetterMatchPair,
    pageX: number,
    pageY: number,
  ) => {
    if (
      locked ||
      phase !== "playing" ||
      matchedSet.has(pair.id) ||
      activeDragRef.current
    )
      return;
    const next: ActiveDrag = {
      pairId: pair.id,
      letterId: pair.letterId,
      originPageX: pageX,
      originPageY: pageY,
      startX: leftAnchor,
      startY: rowCenter(letterRow(pair.id)),
      currentX: leftAnchor,
      currentY: rowCenter(letterRow(pair.id)),
    };
    activeDragRef.current = next;
    setActiveDrag(next);
    setStatus("dragging");
  };

  const moveDrag = (pageX: number, pageY: number) => {
    const current = activeDragRef.current;
    if (!current || locked || phase !== "playing") return;
    const point = dragPoint(current, pageX, pageY);
    const target = dropTargetAt(point.x, point.y);
    const next: ActiveDrag = {
      ...current,
      currentX: point.x,
      currentY: point.y,
      hoverObjectId: target?.objectId,
    };
    activeDragRef.current = next;
    setActiveDrag(next);
  };

  const releaseDrag = (pageX: number, pageY: number) => {
    const current = activeDragRef.current;
    if (!current) return;
    const point = dragPoint(current, pageX, pageY);
    const target = dropTargetAt(point.x, point.y);
    clearDrag();
    if (!target) {
      setStatus("ready");
      return;
    }
    tryPair(current.letterId, target.objectId);
  };

  const cancelDrag = () => {
    clearDrag();
    if (!locked) setStatus("ready");
  };

  const connectorPairs = page.pairs.filter(
    (pair) =>
      matchedSet.has(pair.id) ||
      hintedPairId === pair.id ||
      (feedback?.kind === "correct" &&
        feedback.letterId === pair.letterId &&
        feedback.objectId === pair.objectId),
  );

  const feedbackApplies = (
    pair: UrduLetterMatchPair,
    side: "letter" | "object",
  ) => {
    if (!feedback) return false;
    return side === "letter"
      ? feedback.letterId === pair.letterId
      : feedback.objectId === pair.objectId;
  };

  const statusText = {
    ready: "Drag a letter arrow to its picture",
    dragging: "Move the arrow to a picture",
    correct: "Correct match",
    wrong: "Try another picture",
    "page-done": "Stage complete",
  }[status];

  const playDirections = () => {
    if (!soundEnabled) onToggleSound?.();
    void Speech.stop()
      .catch(() => {})
      .finally(() => {
        Speech.speak("Match each Urdu letter with the correct picture", {
          language: "en-US",
          rate: 0.72,
          pitch: 1.04,
        });
      });
  };

  const showHint = () => {
    if (phase !== "playing" || locked) return;
    if (hintTimer.current) clearTimeout(hintTimer.current);
    const nextPair = page.pairs.find((pair) => !matchedSet.has(pair.id));
    if (!nextPair) return;
    setHintedPairId(nextPair.id);
    if (soundEnabled) {
      void Speech.stop()
        .catch(() => {})
        .finally(() => {
          Speech.speak(`${nextPair.letter}، ${nextPair.word}`, {
            language: "ur-PK",
            rate: 0.68,
            pitch: 1.04,
          });
        });
    }
    hintTimer.current = setTimeout(() => {
      if (mounted.current) setHintedPairId(undefined);
      hintTimer.current = null;
    }, 1800);
  };

  const replay = () => {
    clearTimers();
    completionSent.current = false;
    setPhase("playing");
    pageMotion.setValue(1);
    resetPage(0);
  };

  const finishGame = () => {
    if (!completionSent.current) {
      completionSent.current = true;
      onComplete?.();
      return;
    }
    onExit?.();
  };

  if (phase === "complete") {
    return (
      <View
        testID="urdu-letter-match-game"
        nativeID={testID}
        style={styles.root}
      >
        <Image
          source={GAME_BACKGROUND}
          resizeMode="cover"
          accessible={false}
          style={StyleSheet.absoluteFillObject}
        />
        <View pointerEvents="none" style={styles.backgroundWash} />
        {onExit && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onExit}
            style={({ pressed }) => [
              styles.backButton,
              styles.completeBack,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="arrow-back" size={tiny ? 23 : 27} color="#315B74" />
          </Pressable>
        )}
        <View testID="letter-match-complete" style={styles.completeWrap}>
          <View style={styles.completeMedallion}>
            <Ionicons name="checkmark" size={tiny ? 56 : 76} color="#FFFFFF" />
          </View>
          <View
            accessible
            accessibilityLabel="All fifteen Urdu letter matches complete"
            style={styles.completeDots}
          >
            {Array.from({ length: URDU_LETTER_MATCH_TOTAL }, (_, index) => (
              <View key={index} style={styles.completeDot} />
            ))}
          </View>
          <View style={styles.completeActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Play again"
              onPress={replay}
              style={({ pressed }) => [
                styles.completeButton,
                styles.replayButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="refresh" size={26} color="#7256C6" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Finish Urdu Letter Match"
              onPress={finishGame}
              style={({ pressed }) => [
                styles.completeButton,
                styles.finishButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="checkmark" size={27} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View testID="urdu-letter-match-game" nativeID={testID} style={styles.root}>
      <Image
        source={GAME_BACKGROUND}
        resizeMode="cover"
        accessible={false}
        style={StyleSheet.absoluteFillObject}
      />
      <View pointerEvents="none" style={styles.backgroundWash} />

      <View
        style={[
          styles.header,
          { height: headerHeight, paddingHorizontal: outerGap },
        ]}
      >
        {onExit ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onExit}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="arrow-back" size={tiny ? 23 : 27} color="#315B74" />
          </Pressable>
        ) : (
          <View style={styles.headerSpacer} />
        )}

        <View style={styles.headerWidgets}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Matching game progress"
            accessibilityValue={{
              min: 0,
              max: URDU_LETTER_MATCH_TOTAL,
              now: totalFinished,
            }}
            style={[styles.progressPill, tiny && styles.progressPillTiny]}
          >
            <View style={styles.stageProgress}>
              {urduLetterMatchPages.map((item, index) => {
                const done = index < pageIndex;
                const current = index === pageIndex;
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.stageDot,
                      tiny && styles.stageDotTiny,
                      done && styles.stageDotDone,
                      current && styles.stageDotCurrent,
                    ]}
                  />
                );
              })}
            </View>
            <Text style={[styles.progressText, tiny && styles.progressTextTiny]}>
              {pageIndex + 1} / {URDU_LETTER_MATCH_PAGE_TOTAL}
            </Text>
          </View>

          <Pressable
            testID="letter-match-sound"
            accessibilityRole="button"
            accessibilityLabel="Listen to the instructions"
            onPress={playDirections}
            style={({ pressed }) => [
              styles.roundWidget,
              tiny && styles.roundWidgetTiny,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={soundEnabled ? "volume-high" : "volume-mute"}
              size={tiny ? 22 : 28}
              color="#6442C2"
            />
          </Pressable>

          <Pressable
            testID="letter-match-hint"
            accessibilityRole="button"
            accessibilityLabel="Show a matching hint"
            accessibilityState={{ disabled: phase !== "playing" || locked }}
            disabled={phase !== "playing" || locked}
            onPress={showHint}
            style={({ pressed }) => [
              styles.roundWidget,
              tiny && styles.roundWidgetTiny,
              hintedPairId && styles.roundWidgetActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="help"
              size={tiny ? 24 : 31}
              color="#6442C2"
            />
          </Pressable>
        </View>
      </View>

      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={statusText}
        style={styles.screenReaderStatus}
      />

      <View
        style={[
          styles.mainRow,
          {
            paddingHorizontal: outerGap,
            paddingBottom: outerGap,
          },
        ]}
      >
        <Animated.View
          testID="letter-match-board"
          style={[
            styles.board,
            {
              width: boardWidth,
              padding: boardPadding,
              opacity: pageMotion,
              transform: [
                {
                  translateY: pageMotion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.matchArea,
              {
                height: matchHeight,
                width: matchWidth,
                transform: [
                  { translateX: feedback?.kind === "wrong" ? shake : 0 },
                ],
              },
            ]}
          >
            <Svg
              pointerEvents="none"
              width={matchWidth}
              height={matchHeight}
              style={StyleSheet.absoluteFill}
            >
              {connectorPairs.map((pair) => {
                const fromY = rowCenter(letterRow(pair.id));
                const toY = rowCenter(objectRow(pair.id));
                const d = connectorPath(leftAnchor, fromY, rightAnchor, toY);
                const temporary = !matchedSet.has(pair.id);
                const hinted = hintedPairId === pair.id;
                return (
                  <React.Fragment key={`connector-${pair.id}`}>
                    <Path
                      d={d}
                      fill="none"
                      stroke={hinted ? "#FFF0C4" : "#D8F4E4"}
                      strokeWidth={tiny ? 8 : 10}
                      strokeLinecap="round"
                    />
                    <Path
                      d={d}
                      fill="none"
                      stroke={hinted ? "#F4AC2E" : "#35B874"}
                      strokeWidth={tiny ? 3.5 : 4.5}
                      strokeLinecap="round"
                      strokeDasharray={temporary ? "8 6" : undefined}
                    />
                    <Circle
                      cx={leftAnchor}
                      cy={fromY}
                      r={tiny ? 4 : 5}
                      fill={hinted ? "#F4AC2E" : "#35B874"}
                    />
                    <Circle
                      cx={rightAnchor}
                      cy={toY}
                      r={tiny ? 4 : 5}
                      fill={hinted ? "#F4AC2E" : "#35B874"}
                    />
                  </React.Fragment>
                );
              })}

              {activeDrag && (
                <React.Fragment>
                  <Path
                    d={connectorPath(
                      activeDrag.startX,
                      activeDrag.startY,
                      activeDrag.currentX,
                      activeDrag.currentY,
                    )}
                    fill="none"
                    stroke="#FFFFFFB8"
                    strokeWidth={tiny ? 9 : 11}
                    strokeLinecap="round"
                  />
                  <Path
                    testID="letter-match-drag-line"
                    d={connectorPath(
                      activeDrag.startX,
                      activeDrag.startY,
                      activeDrag.currentX,
                      activeDrag.currentY,
                    )}
                    fill="none"
                    stroke="#765FC3"
                    strokeWidth={tiny ? 4 : 5}
                    strokeLinecap="round"
                    strokeDasharray="9 7"
                  />
                  <Circle
                    cx={activeDrag.currentX}
                    cy={activeDrag.currentY}
                    r={tiny ? 7 : 9}
                    fill="#F0B83C"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                </React.Fragment>
              )}
            </Svg>

            <View
              style={[
                styles.cardColumn,
                styles.letterColumn,
                { left: columnInset, width: letterCardWidth, gap: rowGap },
              ]}
            >
              {page.pairs.map((pair) => {
                const matched = matchedSet.has(pair.id);
                const dragging = activeDrag?.pairId === pair.id;
                const feedbackOnCard = feedbackApplies(pair, "letter");
                return (
                  <View
                    key={pair.letterId}
                    testID={`letter-match-letter-${pair.id}`}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={`Urdu letter ${pair.letter}${matched ? `, matched with ${pair.word}` : ""}`}
                    style={[
                      styles.card,
                      styles.letterCard,
                      { width: letterCardWidth, height: cardHeight },
                      dragging && !feedbackOnCard && styles.selectedCard,
                      hintedPairId === pair.id && styles.hintedCard,
                      matched && styles.matchedCard,
                    ]}
                  >
                    <Text
                      style={[
                        styles.urdu,
                        styles.letter,
                        {
                          fontSize: cardHeight * (tiny ? 0.56 : 0.53),
                          lineHeight: cardHeight * 0.76,
                        },
                      ]}
                    >
                      {pair.letter}
                    </Text>
                    {!matched && (
                      <LetterDragHandle
                        pair={pair}
                        tiny={tiny}
                        active={dragging}
                        disabled={
                          locked ||
                          phase !== "playing" ||
                          (!!activeDrag && !dragging)
                        }
                        onStart={beginDrag}
                        onMove={moveDrag}
                        onRelease={releaseDrag}
                        onCancel={cancelDrag}
                      />
                    )}
                    {matched && (
                      <View style={styles.checkBadge}>
                        <Ionicons
                          name="checkmark"
                          size={tiny ? 12 : 15}
                          color="#FFFFFF"
                        />
                      </View>
                    )}
                    {feedbackOnCard && (
                      <Animated.View
                        testID="letter-match-feedback"
                        pointerEvents="none"
                        style={[
                          styles.feedbackStroke,
                          {
                            opacity: blink,
                            borderColor:
                              feedback?.kind === "correct"
                                ? "#2FBB73"
                                : "#EE5668",
                          },
                        ]}
                      >
                        {feedback?.kind === "wrong" && (
                          <View style={styles.wrongBadge}>
                            <Ionicons
                              name="close"
                              size={tiny ? 11 : 14}
                              color="#FFFFFF"
                            />
                          </View>
                        )}
                      </Animated.View>
                    )}
                  </View>
                );
              })}
            </View>

            <View
              style={[
                styles.cardColumn,
                styles.objectColumn,
                { right: columnInset, width: objectCardWidth, gap: rowGap },
              ]}
            >
              {objectOrder.map((pair) => {
                const matched = matchedSet.has(pair.id);
                const hovered = activeDrag?.hoverObjectId === pair.objectId;
                const feedbackOnCard = feedbackApplies(pair, "object");
                return (
                  <View
                    key={pair.objectId}
                    testID={`letter-match-object-${pair.id}`}
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={`${pair.word}, ${pair.accessibilityName}${matched ? ", matched" : ""}`}
                    style={[
                      styles.card,
                      styles.objectCard,
                      {
                        width: objectCardWidth,
                        height: cardHeight,
                        paddingHorizontal: tiny ? 7 : 10,
                      },
                      hovered && !feedbackOnCard && styles.hoverTargetCard,
                      hintedPairId === pair.id && styles.hintedCard,
                      matched && styles.matchedCard,
                    ]}
                  >
                    <View
                      pointerEvents="none"
                      style={[
                        styles.objectAnchor,
                        tiny && styles.objectAnchorTiny,
                        hintedPairId === pair.id && styles.objectAnchorHinted,
                      ]}
                    />
                    <Image
                      source={OBJECT_ASSETS[pair.objectKey]}
                      resizeMode="contain"
                      accessible={false}
                      style={{ width: imageSize, height: imageSize }}
                    />
                    {matched && (
                      <View style={styles.checkBadge}>
                        <Ionicons
                          name="checkmark"
                          size={tiny ? 12 : 15}
                          color="#FFFFFF"
                        />
                      </View>
                    )}
                    {feedbackOnCard && (
                      <Animated.View
                        pointerEvents="none"
                        style={[
                          styles.feedbackStroke,
                          {
                            opacity: blink,
                            borderColor:
                              feedback?.kind === "correct"
                                ? "#2FBB73"
                                : "#EE5668",
                          },
                        ]}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: "hidden",
    backgroundColor: "#EFF7F6",
  },
  backgroundWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFFFFF08",
  },
  urdu: { fontFamily: fonts.urdu, writingDirection: "rtl" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 30,
  },
  headerSpacer: { width: 50, height: 50 },
  backButton: {
    width: 50,
    height: 50,
    borderRadius: 26,
    backgroundColor: "#FFFFFFEB",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 5px 14px #4A5B8A24",
    zIndex: 20,
  },
  headerWidgets: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  progressPill: {
    minWidth: 170,
    height: 52,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    borderRadius: 28,
    backgroundColor: "#FFFFFFE8",
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    boxShadow: "0 5px 14px #4A5B8A22",
  },
  progressPillTiny: {
    minWidth: 128,
    height: 40,
    paddingHorizontal: 10,
    gap: 8,
  },
  stageProgress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stageDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DDD5F4",
    borderWidth: 2,
    borderColor: "#B7A9DE",
  },
  stageDotTiny: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  stageDotCurrent: {
    backgroundColor: "#775CCB",
    borderColor: "#775CCB",
  },
  stageDotDone: {
    backgroundColor: "#9B83DC",
    borderColor: "#9B83DC",
  },
  progressText: {
    color: "#5638B3",
    fontFamily: fonts.extra,
    fontSize: 17,
  },
  progressTextTiny: { fontSize: 13 },
  roundWidget: {
    width: 52,
    height: 52,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFFEE",
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    boxShadow: "0 5px 14px #4A5B8A22",
  },
  roundWidgetTiny: { width: 40, height: 40, borderRadius: 21 },
  roundWidgetActive: {
    backgroundColor: "#FFF4C9",
    borderColor: "#FFD66B",
  },
  screenReaderStatus: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  mainRow: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  board: {
    alignSelf: "center",
    backgroundColor: "transparent",
  },
  matchArea: { position: "relative" },
  cardColumn: {
    position: "absolute",
    top: 0,
  },
  letterColumn: { left: 0 },
  objectColumn: { right: 0 },
  card: {
    borderRadius: 28,
    borderWidth: 5,
    borderColor: "#FFFFFFE8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
    boxShadow: "0 9px 20px #4A587024",
  },
  objectCard: {
    backgroundColor: "#FFF5DFEB",
  },
  letterCard: { backgroundColor: "#EEE9FFF2" },
  selectedCard: {
    borderColor: "#F0B83C",
    backgroundColor: "#FFF1CDEB",
  },
  hoverTargetCard: {
    borderColor: "#765FC3",
    backgroundColor: "#F4F0FFE8",
    transform: [{ scale: 1.025 }],
  },
  matchedCard: {
    borderColor: "#37B977",
    backgroundColor: "#E9F9F0E8",
  },
  hintedCard: {
    borderColor: "#FFD05B",
    backgroundColor: "#FFF8DDEA",
    transform: [{ scale: 1.025 }],
  },
  letter: { color: "#57447F", textAlign: "center", marginTop: -4 },
  dragTouchTarget: {
    position: "absolute",
    right: -24,
    top: "50%",
    width: 48,
    height: 48,
    marginTop: -24,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 12,
  },
  dragHandle: {
    width: 40,
    height: 40,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#7651D0",
    borderWidth: 4,
    borderColor: "#FFFFFF",
    boxShadow: "0 4px 10px #43367540",
  },
  dragHandleGlow: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#BCA9F3",
  },
  dragHandleTiny: { width: 35, height: 35, borderRadius: 18 },
  dragHandleActive: {
    backgroundColor: "#E9AA2F",
    transform: [{ scale: 1.08 }],
  },
  objectAnchor: {
    position: "absolute",
    left: -24,
    top: "50%",
    width: 40,
    height: 40,
    marginTop: -20,
    borderRadius: 21,
    backgroundColor: "#F5A623",
    borderWidth: 4,
    borderColor: "#FFFFFF",
    boxShadow: "0 4px 10px #A9652540",
    zIndex: 12,
  },
  objectAnchorTiny: {
    left: -20,
    width: 34,
    height: 34,
    marginTop: -17,
    borderRadius: 18,
  },
  objectAnchorHinted: { backgroundColor: "#FFD05B" },
  checkBadge: {
    position: "absolute",
    top: 5,
    left: 5,
    width: 22,
    height: 22,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#35B874",
  },
  feedbackStroke: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 4,
  },
  wrongBadge: {
    position: "absolute",
    right: 5,
    top: 5,
    width: 21,
    height: 21,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EE5668",
  },
  pressed: { opacity: 0.86, transform: [{ scale: 0.97 }] },
  completeBack: { position: "absolute", left: 18, top: 18 },
  completeWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    padding: 24,
  },
  completeMedallion: {
    width: 138,
    height: 138,
    borderRadius: 70,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#39B879",
    borderWidth: 7,
    borderColor: "#FFFFFFB8",
    boxShadow: "0 12px 28px #277C5738",
  },
  completeDots: {
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#FFFFFF8F",
  },
  completeDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#38B677",
  },
  completeActions: { flexDirection: "row", gap: 12 },
  completeButton: {
    width: 54,
    height: 54,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  replayButton: { backgroundColor: "#F1ECFF" },
  finishButton: { backgroundColor: "#7256C6" },
});
