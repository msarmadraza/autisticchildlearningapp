import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
  AdventureHero,
  DashboardStateCard,
  LearningPath,
  LearningPathCard,
} from "../components/Dashboard";
import { Screen, TextLabel } from "../components/ui";
import { useApp } from "../context/AppContext";
import { RouteName } from "../context/types";
import { colors, dashboardTokens } from "../theme";

type HomePath = LearningPath & { route: RouteName };

const paths: HomePath[] = [
  {
    title: "Learn",
    subtitle: "Fun lessons to build Urdu words.",
    shortSubtitle: "Urdu lessons",
    route: "learn",
    tint: "#F4F9E7",
    ink: "#328B22",
    image: require("../assets/review-v2/mascots/learn-reading.webp"),
    icon: require("../assets/review-v2/graphics/learn-tile.webp"),
  },
  {
    title: "Trace & Write",
    subtitle: "Trace letters and write with confidence.",
    shortSubtitle: "Write letters",
    route: "trace",
    tint: "#F6EEFF",
    ink: "#7026E9",
    image: require("../assets/review-v2/mascots/trace-pencil.webp"),
    icon: require("../assets/review-v2/graphics/trace-pencil.webp"),
  },
  {
    title: "Games",
    subtitle: "Play games and learn happily.",
    shortSubtitle: "Learning games",
    route: "games",
    tint: "#FFF4E5",
    ink: "#D95708",
    image: require("../assets/review-v2/mascots/games-goggles.webp"),
    icon: require("../assets/review-v2/graphics/games-controller.webp"),
  },
  {
    title: "Stories & Poems",
    subtitle: "Read, listen and enjoy Urdu rhymes.",
    shortSubtitle: "Poems & stories",
    route: "stories",
    tint: "#EDF6FF",
    ink: "#1459D6",
    image: require("../assets/review-v2/mascots/stories-book.webp"),
    icon: require("../assets/review-v2/graphics/stories-book.webp"),
  },
];

export default function HomeScreen() {
  const { navigate } = useApp();
  const { width, height, fontScale } = useWindowDimensions();
  const [contentWidth, setContentWidth] = useState(0);
  const [copyHeights, setCopyHeights] = useState<{ key: string; values: Record<string, number> }>({ key: "", values: {} });
  const [celebrate, setCelebrate] = useState(false);
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
    },
    [],
  );

  const startLesson = () => {
    setCelebrate(true);
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
    celebrationTimer.current = setTimeout(() => setCelebrate(false), 900);
    navigate("lesson", { category: "alphabets" });
  };

  const twoColumns = width > height && contentWidth >= 270 && fontScale <= 1.2;
  const denseLandscape = width > height && height <= 430 && width >= 680 && contentWidth > 0 && fontScale <= 1.2;
  const compactCards = twoColumns && contentWidth < 680 && !denseLandscape;
  const columnGap = denseLandscape ? 8 : 14;
  const heroWidth = denseLandscape ? contentWidth * 0.38 : contentWidth;
  const gridWidth = denseLandscape ? contentWidth - heroWidth - 12 : contentWidth;
  const cardWidth: number | `${number}%` = twoColumns
    ? Math.max(0, (gridWidth - columnGap) / 2)
    : contentWidth || "100%";
  const horizontalPadding =
    width < dashboardTokens.breakpoint.narrow ? 14 : width < 500 ? 20 : 32;
  const cardLayoutKey = `${cardWidth}:${compactCards}:${denseLandscape}:${fontScale}`;
  // Measure intrinsic copy, not the stretched card. The longest title and
  // description set one shared height, recalculated after width/font changes.
  const minimumCardHeight = copyHeights.key === cardLayoutKey
    ? Math.max(118, ...Object.values(copyHeights.values).map((value) => Math.ceil(value) + 22))
    : 118;

  return (
    <Screen
      background="#FFFFFF"
      contentStyle={{
        maxWidth: 1040,
        paddingHorizontal: horizontalPadding,
        paddingTop: denseLandscape ? 12 : 16,
        paddingBottom: denseLandscape ? 12 : 30,
        gap: 0,
      }}
    >
      <View
        testID="dashboard-content"
        onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
        style={[styles.content, denseLandscape && styles.contentDense]}
      >
        <View style={denseLandscape ? { width: heroWidth } : undefined}>
          <AdventureHero celebrating={celebrate} onPress={startLesson} dense={denseLandscape} />
        </View>

        <View style={denseLandscape ? { width: gridWidth } : styles.menuContent}>

        <View style={[styles.sectionHeading, denseLandscape && styles.sectionHeadingDense]}>
          <TextLabel size={denseLandscape ? 16 : 22} color={colors.navy} weight="black">
            Pick a happy path
          </TextLabel>
          {!denseLandscape && (
            <TextLabel size={13} color={colors.muted} weight="semibold">
              Four playful ways to learn today
            </TextLabel>
          )}
        </View>

        {paths.length ? (
          <View testID="dashboard-path-grid" style={[styles.pathGrid, denseLandscape && styles.pathGridDense]}>
            {paths.map((item) => {
              const slug = item.title.toLowerCase().replace(/[^a-z]+/g, "-");
              return (
                <View
                  key={`${item.title}:${cardLayoutKey}`}
                  style={{ width: cardWidth, maxWidth: "100%" }}
                >
                  <LearningPathCard
                    item={item}
                    compact={compactCards}
                    dense={denseLandscape}
                    minimumHeight={minimumCardHeight}
                    onCopyHeight={(copyHeight) => setCopyHeights((current) => {
                      const values = current.key === cardLayoutKey ? current.values : {};
                      if (values[item.route] === copyHeight) return current;
                      return { key: cardLayoutKey, values: { ...values, [item.route]: copyHeight } };
                    })}
                    testID={`path-card-${slug}`}
                    onPress={() => navigate(item.route)}
                  />
                </View>
              );
            })}
          </View>
        ) : (
          <DashboardStateCard variant="empty" />
        )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    gap: dashboardTokens.spacing.section,
  },
  contentDense: { flexDirection: "row", gap: 12 },
  menuContent: { gap: dashboardTokens.spacing.section },
  sectionHeading: { gap: 1 },
  sectionHeadingDense: { height: 24, justifyContent: "center" },
  pathGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  pathGridDense: { gap: 8 },
});
