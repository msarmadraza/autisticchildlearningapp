import React from "react";
import { StyleSheet, View } from "react-native";
import { ToyButton } from "./LessonControls";
import { getGameHeaderLayout } from "./game-header-layout";

export { getGameHeaderLayout } from "./game-header-layout";

type GameHeaderProps = {
  width: number;
  height: number;
  total: number;
  completed: number;
  current?: number;
  onExit?: () => void;
  onSound?: () => void;
  onHint?: () => void;
  soundEnabled?: boolean;
  hintDisabled?: boolean;
  hintActive?: boolean;
  soundLabel?: string;
  hintLabel?: string;
  testID?: string;
  progressTestID?: string;
  exitTestID?: string;
  soundTestID?: string;
  hintTestID?: string;
};

/** One game-only toolbar using the learning pages' existing white ToyButtons. */
export default function GameHeader({
  width, height, total, completed, current = completed,
  onExit, onSound, onHint, soundEnabled = true, hintDisabled, hintActive,
  soundLabel = "Play game sound", hintLabel = "Show a hint",
  testID = "game-header", progressTestID, exitTestID, soundTestID, hintTestID,
}: GameHeaderProps) {
  const layout = getGameHeaderLayout(width, height, total);
  const finished = Math.max(0, Math.min(total, completed));
  const progress = (
    <View
          testID={progressTestID ?? `${testID}-progress`}
          accessibilityRole="progressbar"
          accessibilityLabel="Game progress"
          accessibilityValue={{ min: 0, max: total, now: finished, text: `${finished} of ${total} complete` }}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={finished}
          aria-valuetext={`${finished} of ${total} complete`}
          style={[s.progress, { gap: layout.dotGap }]}
        >
          {Array.from({ length: total }, (_, index) => (
            <View key={index} testID={`${testID}-dot-${index}`} style={{
              width: layout.dotSize, height: layout.dotSize, borderRadius: layout.dotSize / 2,
              borderWidth: Math.min(2, layout.dotSize / 5),
              borderColor: index < finished ? "#6AAF99" : index === current ? "#8867C1" : "#C7DCDD",
              backgroundColor: index < finished ? "#6AAF99" : index === current ? "#8867C1" : "#FFFEFBE6",
            }} />
          ))}
    </View>
  );
  return (
    <View testID={testID} style={[s.header, { height: layout.height, paddingHorizontal: layout.padding, paddingVertical: layout.inset }]}>
      <View style={[s.controls, { height: layout.buttonSize }]}>
        <View style={{ width: layout.progressInline ? layout.sideWidth : layout.buttonSize }}>
          {onExit && <ToyButton icon="arrow-back" label="Back to games" color="white" width={layout.buttonSize} height={layout.buttonSize} onPress={onExit} testID={exitTestID} />}
        </View>
        {layout.progressInline && <View style={s.center}>{progress}</View>}
        <View style={[s.actions, { width: layout.sideWidth, gap: layout.gap }]}>
          <View accessibilityState={{ selected: !!hintActive }}>
            {onHint
              ? <ToyButton icon="bulb-outline" label={hintLabel} color="white" width={layout.buttonSize} height={layout.buttonSize} onPress={onHint} disabled={hintDisabled} testID={hintTestID} />
              : <View style={{ width: layout.buttonSize, height: layout.buttonSize }} />}
          </View>
          {onSound
            ? <ToyButton sound="replay" icon={soundEnabled ? "volume-high" : "volume-mute"} label={soundLabel} color="white" width={layout.buttonSize} height={layout.buttonSize} onPress={onSound} testID={soundTestID} />
            : <View style={{ width: layout.buttonSize, height: layout.buttonSize }} />}
        </View>
      </View>
      {!layout.progressInline && <View style={{ marginTop: layout.gap }}>{progress}</View>}
    </View>
  );
}

const s = StyleSheet.create({
  header: { width: "100%", alignItems: "stretch", zIndex: 30 },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  center: { flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center" },
  progress: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end" },
});
