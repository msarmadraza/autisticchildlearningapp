import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { countingGrid, littleNumbers } from "../data/little-numbers";
import LittleLetterPicture from "./LittleLetterPicture";
import LittleNumberGlyph from "./LittleNumberGlyph";

export default function CountingObjects({
  value,
  width,
  height,
  counted = 0,
  onCount,
}: {
  value: number;
  width: number;
  height: number;
  counted?: number;
  onCount?: (count: number) => void;
}) {
  const grid = countingGrid(value, width, height);
  const item = littleNumbers[value - 1];
  if (!item) return null;
  const objectLabel = value === 1 ? item.objectSingular : item.objectPlural;
  return (
    <View
      testID="counting-objects"
      accessible={!onCount}
      accessibilityLabel={`${value} ${objectLabel}`}
      style={{
        width,
        height,
        alignItems: "center",
        justifyContent: "center",
        gap: grid.gap,
      }}
    >
      {grid.rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: "row", gap: grid.gap }}>
          {row.map((object) => {
            const selected = object < counted;
            const content = (
              <>
                {selected && (
                  <View pointerEvents="none" style={s.countedHalo} />
                )}
                <LittleLetterPicture
                  index={item.artIndex}
                  size={grid.itemSize}
                  label={item.objectSingular}
                />
                {selected && (
                  <View
                    pointerEvents="none"
                    style={[
                      s.badge,
                      { minWidth: Math.max(18, grid.itemSize * 0.2) },
                    ]}
                  >
                    <LittleNumberGlyph
                      value={object + 1}
                      size={Math.max(12, Math.min(20, grid.itemSize * 0.2))}
                      color="#6A4D14"
                    />
                  </View>
                )}
              </>
            );
            return onCount ? (
              <Pressable
                key={object}
                testID={`count-object-${object + 1}`}
                accessibilityRole="button"
                accessibilityLabel={`Count ${object + 1} of ${value} ${objectLabel}`}
                accessibilityState={{ selected }}
                onPress={() => onCount(object + 1)}
                style={({ pressed }) => ({
                  width: grid.itemSize,
                  height: grid.itemSize,
                  borderRadius: 20,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                {content}
              </Pressable>
            ) : (
              <View
                key={object}
                testID={`object-${object + 1}`}
                style={{ width: grid.itemSize, height: grid.itemSize }}
              >
                {content}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  countedHalo: {
    position: "absolute",
    top: "14%",
    left: "5%",
    width: "90%",
    height: "78%",
    borderRadius: 100,
    backgroundColor: "#FFF0AE",
  },
  badge: {
    position: "absolute",
    right: 0,
    top: 0,
    borderRadius: 30,
    paddingHorizontal: 4,
    paddingVertical: 3,
    backgroundColor: "#FFE18A",
    alignItems: "center",
  },
});
