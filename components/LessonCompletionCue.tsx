import React, { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { fonts } from "../theme";
import { Icon } from "./ui";
import { appAudio } from "../audio/app-audio";

/** A completion cue belongs to the current visit, not the saved reward ledger. */
export function useLessonCompletionCue() {
  const [starsAwarded, setStarsAwarded] = useState<number | null>(null);
  const shown = useRef(false);
  const dismiss = useCallback(() => setStarsAwarded(null), []);
  const show = useCallback((stars: number) => {
    if (shown.current) return;
    shown.current = true;
    setStarsAwarded(Number.isFinite(stars) ? Math.max(0, stars) : 0);
  }, []);

  useEffect(() => {
    if (starsAwarded === null) return;
    appAudio.play("lesson-complete");
    const stars = Array.from({ length: Math.min(3, starsAwarded) }, (_, i) =>
      setTimeout(() => appAudio.play("star-collect"), 1150 + i * 430));
    const timer = setTimeout(dismiss, 5000);
    return () => { clearTimeout(timer); stars.forEach(clearTimeout); };
  }, [dismiss, starsAwarded]);

  return { starsAwarded, show, dismiss };
}

/** Coordinates are inside ScreenStage's safe overlay; no inset is used twice. */
export function getCompletionCueLayout(
  safeWidth: number,
  inset: number,
  exitSize: number,
) {
  const safe = Math.max(0, Number.isFinite(safeWidth) ? safeWidth : 0);
  const edge = Math.max(0, inset);
  const left = Math.min(safe, edge + Math.max(48, exitSize) + 8);
  const available = Math.max(0, safe - left - edge);
  const width = Math.min(360, available);
  return { left, top: edge, width, height: 56, compact: width < 240 };
}

export default function LessonCompletionCue({
  label,
  starsAwarded,
  safeWidth,
  inset,
  exitSize,
}: {
  label: string;
  starsAwarded: number | null;
  safeWidth: number;
  inset: number;
  exitSize: number;
}) {
  const layout = getCompletionCueLayout(safeWidth, inset, exitSize);
  const awarded = starsAwarded !== null && starsAwarded > 0;
  const announcement =
    starsAwarded === null
      ? ""
      : `Well done! All ${label.toLowerCase()} explored. ${awarded ? `${starsAwarded} stars earned.` : "Great practice!"}`;
  return (
    <>
      <Text
        testID="lesson-completion-announcement"
        accessibilityLiveRegion="polite"
        aria-live="polite"
        style={s.announcement}
      >
        {announcement}
      </Text>
      {starsAwarded !== null && layout.width >= 160 && (
        <View
          testID="lesson-completion-cue"
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden
          style={[
            s.cue,
            {
              top: layout.top,
              left: layout.left,
              width: layout.width,
              minHeight: layout.height,
            },
          ]}
        >
          <View style={s.seal}>
            <Icon name="checkmark" color="#FFFFFF" size={22} />
          </View>
          <Text
            accessible={false}
            accessibilityLanguage="ur"
            maxFontSizeMultiplier={1.2}
            style={[s.praise, { fontSize: layout.compact ? 18 : 22 }]}
          >
            شاباش!
          </Text>
          <View style={s.copy} accessible={false}>
            {!layout.compact && (
              <Text
                accessible={false}
                maxFontSizeMultiplier={1.2}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={s.label}
              >
                {label} explored
              </Text>
            )}
            <View style={s.reward}>
              {awarded && <Icon name="star" size={13} color="#AC7417" />}
              <Text
                accessible={false}
                maxFontSizeMultiplier={1.2}
                style={s.detail}
              >
                {awarded ? `+${starsAwarded} stars` : "Great practice!"}
              </Text>
            </View>
          </View>
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  announcement: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 1,
    height: 1,
    overflow: "hidden",
    fontSize: 1,
    lineHeight: 1,
  },
  cue: {
    position: "absolute",
    zIndex: 25,
    direction: "ltr",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#8AC5B6",
    backgroundColor: "#F3FFF9F5",
    shadowColor: "#236D61",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  seal: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#218575",
    alignItems: "center",
    justifyContent: "center",
  },
  praise: {
    fontFamily: fonts.urdu,
    color: "#196E62",
    writingDirection: "rtl",
    includeFontPadding: true,
    lineHeight: 36,
  },
  copy: { flex: 1, minWidth: 0 },
  label: {
    fontFamily: fonts.extra,
    fontSize: 13,
    lineHeight: 18,
    color: "#20584F",
  },
  reward: { flexDirection: "row", alignItems: "center", gap: 4 },
  detail: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: "#71541B",
  },
});
