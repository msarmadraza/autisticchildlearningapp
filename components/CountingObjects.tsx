import React, { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { countingGrid, littleNumbers } from "../data/little-numbers";
import LittleLetterPicture from "./LittleLetterPicture";
import LittleNumberGlyph from "./LittleNumberGlyph";

type CountingDecoration = {
  radius: number;
  badgePadding: number;
  badgeGlyphSize: number;
  badgeRadius: number;
};

export default function CountingObjects({
  value,
  width,
  height,
  counted = 0,
  onCount,
  animate = true,
  layout,
  decoration,
}: {
  value: number;
  width: number;
  height: number;
  counted?: number;
  onCount?: (count: number) => void;
  animate?: boolean;
  layout?: {
    rows: number[][];
    itemSize: number;
    gap: number;
    scroll?: boolean;
    contentHeight?: number;
  };
  decoration?: CountingDecoration;
}) {
  const grid = layout ?? countingGrid(value, width, height);
  const item = littleNumbers[value - 1];
  if (!item) return null;
  const objectLabel = value === 1 ? item.objectSingular : item.objectPlural;
  const content = (
    <View
      testID="counting-objects"
      accessible={!onCount}
      accessibilityLabel={`${value} ${objectLabel}`}
      style={{
        width,
        height: layout?.contentHeight ?? height,
        alignItems: "center",
        justifyContent: "center",
        gap: grid.gap,
      }}
    >
      {grid.rows.map((row, rowIndex) => (
        <View
          key={rowIndex}
          style={{
            flexDirection: layout ? "row-reverse" : "row",
            direction: "ltr",
            gap: grid.gap,
          }}
        >
          {row.map((object) => {
            const selected = object < counted;
            return (
              <CountableObject
                key={object}
                object={object}
                value={value}
                objectLabel={objectLabel}
                artIndex={item.artIndex}
                itemSize={grid.itemSize}
                selected={selected}
                animate={animate}
                onCount={onCount}
                decoration={decoration}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
  return layout?.scroll ? (
    <ScrollView
      testID="counting-objects-viewport"
      style={{ width, height, flexShrink: 0 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ alignItems: "center" }}
    >
      {content}
    </ScrollView>
  ) : (
    content
  );
}

function CountableObject({
  object,
  value,
  objectLabel,
  artIndex,
  itemSize,
  selected,
  animate,
  onCount,
  decoration,
}: {
  object: number;
  value: number;
  objectLabel: string;
  artIndex: number;
  itemSize: number;
  selected: boolean;
  animate: boolean;
  onCount?: (count: number) => void;
  decoration?: CountingDecoration;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    pulse.stopAnimation();
    if (!selected || !animate) {
      pulse.setValue(0);
      return;
    }
    pulse.setValue(0);
    const animation = Animated.sequence([
      Animated.timing(pulse, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(pulse, {
        toValue: 0,
        speed: 16,
        bounciness: 7,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [animate, pulse, selected]);

  const content = (
    <Animated.View
      style={{
        width: itemSize,
        height: itemSize,
        transform: [
          {
            scale: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.14],
            }),
          },
          {
            translateY: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -Math.min(7, itemSize * 0.06)],
            }),
          },
        ],
      }}
    >
      {selected && <View pointerEvents="none" style={s.countedHalo} />}
      <LittleLetterPicture
        index={artIndex}
        size={itemSize}
        label={objectLabel}
      />
      {selected && (
        <View
          pointerEvents="none"
          style={[
            s.badge,
            { minWidth: Math.max(18, itemSize * 0.2) },
            decoration && {
              borderRadius: decoration.badgeRadius,
              paddingHorizontal: decoration.badgePadding,
              paddingVertical: decoration.badgePadding,
            },
          ]}
        >
          <LittleNumberGlyph
            value={object + 1}
            size={
              decoration?.badgeGlyphSize ??
              Math.max(12, Math.min(20, itemSize * 0.2))
            }
            color="#6A4D14"
          />
        </View>
      )}
    </Animated.View>
  );

  return onCount ? (
    <Pressable
      testID={`count-object-${object + 1}`}
      accessibilityRole="button"
      accessibilityLabel={`Count ${object + 1} of ${value} ${objectLabel}`}
      accessibilityState={{ selected }}
      onPress={() => onCount(object + 1)}
      style={({ pressed }) => ({
        width: itemSize,
        height: itemSize,
        borderRadius: decoration?.radius ?? 20,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {content}
    </Pressable>
  ) : (
    <View testID={`object-${object + 1}`}>{content}</View>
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
