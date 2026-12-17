import React, { useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import {
  DashboardStateCard,
  UrduKidsBrand,
  WinterArtButton,
  WinterBackdrop,
  WinterMascot,
  WinterTile,
  WinterTileItem,
} from "../components/Dashboard";
import { useApp } from "../context/AppContext";
import { RouteName } from "../context/types";
import { dashboardTokens } from "../theme";
import { openStoreListing } from "../components/app-review";

type WinterPath = WinterTileItem & { route: RouteName; params?: Record<string, any> };

const TILE_COLUMNS = 5;
const TILE_GAP_RATIO = 0.085;
const GRID_HEIGHT_RATIO = 2 + TILE_GAP_RATIO;
const GRID_WIDTH_RATIO = TILE_COLUMNS + (TILE_COLUMNS - 1) * TILE_GAP_RATIO;
const MASCOT_HEIGHT_RATIO = 0.96;
const MASCOT_COLUMN_RATIO = 0.58;
const MASCOT_GAP_RATIO = 0.15;
const GRID_TOP_PADDING = 8;
const MAX_TILE_SIZE = 232;
// Footer action row: For Parents (336/132 wide) plus rate, sound and rewards,
// each one actionSize square. Gaps are 10 inside each group and 8 between them.
const ACTION_ROW_UNITS = 336 / 132 + 3;
const ACTION_ROW_GAPS = 28;

const winterTiles: WinterPath[] = [
  {
    id: "alphabets",
    title: "Alphabets",
    accent: "#2F9E8F",
    route: "lesson",
    params: { category: "alphabets" },
    cover: require("../assets/dashboard/winter-tiles/alphabets.webp"),
  },
  {
    id: "numbers",
    title: "Numbers",
    accent: "#7026E9",
    route: "lesson",
    params: { category: "numbers" },
    cover: require("../assets/dashboard/winter-tiles/numbers-apples.webp"),
  },
  {
    id: "trace-write",
    title: "Trace & Write",
    accent: "#B14FE0",
    route: "trace",
    cover: require("../assets/dashboard/winter-tiles/trace-write.webp"),
  },
  {
    id: "stories-poems",
    title: "Stories & Poems",
    accent: "#4C6FE0",
    route: "stories",
    cover: require("../assets/dashboard/winter-tiles/stories-poems-open-book.webp"),
  },
  {
    id: "balloon-pop",
    title: "Balloon Pop",
    accent: "#1C9AD6",
    route: "balloonPop",
    cover: require("../assets/dashboard/winter-tiles/balloon-pop.webp"),
  },
  {
    id: "missing-letter",
    title: "Missing Letter",
    accent: "#C23B8E",
    route: "jorTor",
    cover: require("../assets/dashboard/winter-tiles/missing-letter.webp"),
  },
  {
    id: "letter-match",
    title: "Letter Match",
    accent: "#D98B1F",
    route: "letterMatch",
    cover: require("../assets/dashboard/winter-tiles/letter-match.webp"),
  },
  {
    id: "peekaboo-pairs",
    title: "Peekaboo Pairs",
    accent: "#3F7FE0",
    route: "game",
    params: { type: "memory" },
    cover: require("../assets/dashboard/winter-tiles/peekaboo-pairs.webp"),
  },
  {
    id: "more-to-learn",
    title: "More to Learn",
    accent: "#E0572A",
    route: "learn",
    wide: true,
    cover: require("../assets/dashboard/winter-tiles/more-to-learn-body-parts.webp"),
  },
];

export default function HomeScreen() {
  const { navigate, progress, updateProgress } = useApp();
  const { width, height } = useWindowDimensions();
  const [contentWidth, setContentWidth] = useState(0);
  const [gridViewportHeight, setGridViewportHeight] = useState(0);

  const horizontalPadding =
    width < dashboardTokens.breakpoint.narrow ? 14 : width < 500 ? 20 : 32;
  const wordmarkWidth = Math.round(Math.min(360, width * 0.72, height * 0.61));
  const gridBottomPadding = height < 500 ? 12 : 30;
  const showMascot = contentWidth >= (width > height ? 380 : 460);
  const mascotWidthRatio = showMascot
    ? GRID_HEIGHT_RATIO * MASCOT_HEIGHT_RATIO * MASCOT_COLUMN_RATIO + MASCOT_GAP_RATIO
    : 0;
  const blockWidthLimit = showMascot ? Math.min(contentWidth, width * 0.81) : contentWidth;
  const tileWidthLimit = (blockWidthLimit || width - horizontalPadding * 2) /
    (GRID_WIDTH_RATIO + mascotWidthRatio);
  const tileHeightLimit = gridViewportHeight > 0
    ? (gridViewportHeight - GRID_TOP_PADDING - gridBottomPadding) / GRID_HEIGHT_RATIO
    : MAX_TILE_SIZE;
  const tileUnit = Math.max(
    dashboardTokens.size.touch,
    Math.floor(Math.min(MAX_TILE_SIZE, tileWidthLimit, tileHeightLimit)),
  );
  const gridGap = Math.floor(tileUnit * TILE_GAP_RATIO);
  const gridContentWidth = TILE_COLUMNS * tileUnit + (TILE_COLUMNS - 1) * gridGap;
  const gridContentHeight = 2 * tileUnit + gridGap;
  const mascotSize = Math.floor(gridContentHeight * MASCOT_HEIGHT_RATIO);
  const mascotColumnWidth = Math.floor(mascotSize * MASCOT_COLUMN_RATIO);
  const mascotGap = showMascot ? Math.floor(tileUnit * MASCOT_GAP_RATIO) : 0;
  const blockWidth = gridContentWidth + (showMascot ? mascotColumnWidth + mascotGap : 0);
  // The footer carries the wide For Parents button plus three square controls,
  // so size them against the row they share. Without this the fourth control
  // wraps the row onto two lines on a narrow phone. Touch size still wins if
  // the row is too tight for even that — wrapping beats an untappable button.
  const actionRowWidth = blockWidth || width - horizontalPadding * 2;
  const actionSize = Math.round(
    Math.max(
      dashboardTokens.size.touch,
      Math.min(
        64,
        width * 0.15,
        height * 0.14,
        (actionRowWidth - ACTION_ROW_GAPS) / ACTION_ROW_UNITS,
      ),
    ),
  );

  return (
    <View style={styles.screen}>
      <WinterBackdrop height={height} />
      <View style={styles.topBrandRow}>
        <UrduKidsBrand width={wordmarkWidth} />
      </View>
      <ScrollView
        onLayout={(event) => setGridViewportHeight(event.nativeEvent.layout.height)}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding, paddingBottom: gridBottomPadding },
        ]}
      >
        <View
          testID="dashboard-content"
          onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
          style={styles.content}
        >
          <View style={[styles.block, { width: blockWidth, gap: mascotGap }]}>
            {showMascot && (
              <WinterMascot size={mascotSize} width={mascotColumnWidth} />
            )}

            {winterTiles.length ? (
              <View
                testID="dashboard-tile-grid"
                style={[styles.tileGrid, { width: gridContentWidth, gap: gridGap }]}
              >
                {winterTiles.map((item) => (
                  <WinterTile
                    key={item.id}
                    item={item}
                    size={tileUnit}
                    gap={gridGap}
                    testID={`winter-tile-${item.id}`}
                    onPress={() => navigate(item.route, item.params)}
                  />
                ))}
              </View>
            ) : (
              <DashboardStateCard variant="empty" />
            )}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingHorizontal: horizontalPadding }]}>
        <View
          testID="dashboard-action-row"
          style={[styles.actionRow, contentWidth > 0 && { maxWidth: blockWidth }]}
        >
          <View style={styles.actionRowLeft}>
            <WinterArtButton
              testID="parent-corner-button"
              control="parents"
              label="For Parents"
              size={actionSize}
              onPress={() => navigate("parents")}
            />
            <WinterArtButton
              testID="rate-app-button"
              control="rate"
              label="Rate this app"
              size={actionSize}
              onPress={() => {
                void openStoreListing();
              }}
            />
          </View>
          <View style={styles.actionRowRight}>
            <WinterArtButton
              testID="sound-toggle-button"
              control="sound"
              label={progress.dashboardMusic ? "Mute dashboard music" : "Unmute dashboard music"}
              size={actionSize}
              muted={!progress.dashboardMusic}
              onPress={() => updateProgress({ dashboardMusic: !progress.dashboardMusic })}
            />
            <WinterArtButton
              testID="rewards-button"
              control="rewards"
              label="Your rewards"
              size={actionSize}
              onPress={() => navigate("profile")}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#8FC6E8" },
  scrollContent: { flexGrow: 1, paddingTop: GRID_TOP_PADDING },
  topBrandRow: {
    alignItems: "center",
    paddingTop: 12,
  },
  footer: { paddingBottom: 14 },
  actionRow: {
    alignSelf: "center",
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  actionRowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  actionRowRight: { flexDirection: "row", gap: 10 },
  content: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  block: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  tileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "flex-start",
  },
});
