import React, { useState } from "react";
import {
  ActivityIndicator,
  DimensionValue,
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { gamesTokens } from "../theme";
import { Button, Icon, Screen, Tap, TextLabel } from "./ui";

export type GamePreview =
  | "balloon"
  | "missing-letter"
  | "letter-match"
  | "picture-pals"
  | "peekaboo";

export type GameGalleryItem = {
  id: string;
  title: string;
  urdu: string;
  skill: string;
  a11yLead?: string;
  preview: GamePreview;
  tone: "purple" | "blue" | "green" | "coral";
  completed: boolean;
  onPress: () => void;
};

export type GamesGalleryStatus = "ready" | "loading" | "error";

type GamesGalleryProps = {
  featured: GameGalleryItem;
  games: GameGalleryItem[];
  status?: GamesGalleryStatus;
  errorMessage?: string;
  onRetry?: () => void;
  onBack: () => void;
};

const toneColors = {
  purple: gamesTokens.color.purpleSoft,
  blue: gamesTokens.color.tealSoft,
  green: gamesTokens.color.greenSoft,
  coral: gamesTokens.color.coralSoft,
} as const;

export function GamesGalleryState({
  state,
  message,
  onAction,
}: {
  state: "loading" | "empty" | "error";
  message?: string;
  onAction?: () => void;
}) {
  if (state === "loading") {
    return (
      <View
        accessibilityLabel="Loading games"
        accessibilityRole="progressbar"
        style={s.stateWrap}
        testID="games-loading-state"
      >
        <ActivityIndicator size="large" color={gamesTokens.color.purple} />
        <TextLabel
          accessibilityRole="header"
          size={22}
          weight="black"
          style={s.stateTitle}
        >
          Opening the playroom…
        </TextLabel>
        <View style={s.skeletonFeature} />
        <View style={s.skeletonRow}>
          <View style={s.skeletonTile} />
          <View style={s.skeletonTile} />
        </View>
      </View>
    );
  }

  const empty = state === "empty";
  return (
    <View
      accessibilityRole={state === "error" ? "alert" : undefined}
      style={s.stateWrap}
      testID={`games-${state}-state`}
    >
      <View
        style={[
          s.stateIcon,
          state === "error" && { backgroundColor: "#FFF0F3" },
        ]}
      >
        <Icon
          name={empty ? "sparkles" : "cloud-offline-outline"}
          size={34}
          color={empty ? gamesTokens.color.purple : gamesTokens.color.error}
        />
      </View>
      <TextLabel
        accessibilityRole="header"
        size={25}
        weight="black"
        style={s.stateTitle}
      >
        {empty ? "New games are growing" : "The playroom needs a quick retry"}
      </TextLabel>
      <TextLabel
        size={15}
        color={gamesTokens.color.secondaryInk}
        weight="semibold"
        style={s.stateMessage}
      >
        {message ||
          (empty
            ? "Bhalu is preparing another playful Urdu adventure for you."
            : "We couldn’t open the game shelf. Your stars and progress are still safe.")}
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

export function GamesGalleryHeader({ onBack }: { onBack: () => void }) {
  return (
    <View style={s.header} testID="games-gallery-header">
      <Tap label="Go back" onPress={onBack} style={s.backButton}>
        <Icon name="arrow-back" size={25} color={gamesTokens.color.ink} />
      </Tap>
      <View style={s.headerCopy}>
        <TextLabel
          accessibilityRole="header"
          size={29}
          color={gamesTokens.color.purple}
          weight="black"
        >
          Play time
        </TextLabel>
        <TextLabel
          size={13}
          color={gamesTokens.color.secondaryInk}
          weight="semibold"
        >
          Pick a game and grow a new skill.
        </TextLabel>
      </View>
    </View>
  );
}

export function FeaturedGameCard({
  game,
  height,
  wide,
}: {
  game: GameGalleryItem;
  height: number;
  wide: boolean;
}) {
  const status = game.completed ? "Completed" : "Ready to play";
  return (
    <Tap
      label={`Featured adventure. ${game.title}. ${game.urdu}. ${game.skill}. ${status}.`}
      sound="card-select"
      onPress={game.onPress}
      style={[s.feature, wide && s.featureWide]}
      testID={`game-card-${game.id}`}
    >
      <View style={[s.featureArt, { height }, wide && s.featureArtWide]}>
        <Image
          source={require("../assets/games/playroom-balloon-hero-with-letters.webp")}
          resizeMode="contain"
          accessible={false}
          style={s.featureImage}
        />
      </View>
      <View style={[s.featurePanel, wide && s.featurePanelWide]}>
        <View style={s.featureCopy}>
          {game.completed && (
            <View style={s.completedBadge}>
              <Icon name="checkmark" size={16} color="#FFFFFF" />
              <TextLabel size={11} color="#FFFFFF" weight="black">
                COMPLETED
              </TextLabel>
            </View>
          )}
          <TextLabel
            urdu
            size={wide ? 29 : 23}
            color="#51279A"
            style={[s.featureUrdu, wide && s.featureUrduWide]}
          >
            {game.urdu}
          </TextLabel>
          <TextLabel
            size={wide ? 20 : 15}
            weight="black"
            color={gamesTokens.color.ink}
          >
            {game.title}
          </TextLabel>
        </View>
        <View style={[s.featurePlay, wide && s.featurePlayWide]}>
          <Icon name="play" size={24} color={gamesTokens.color.purplePressed} />
          {wide && (
            <TextLabel size={14} color={gamesTokens.color.purplePressed} weight="black">
              Play now
            </TextLabel>
          )}
        </View>
      </View>
    </Tap>
  );
}

function GameTileArtwork({ preview }: { preview: GamePreview }) {
  const source =
    preview === "missing-letter"
      ? require("../assets/games/missing-letter-thumbnail-with-letters.webp")
      : preview === "letter-match"
        ? require("../assets/games/letter-match-thumbnail-with-letters.webp")
        : preview === "picture-pals"
          ? require("../assets/games/picture-pals-thumbnail.webp")
          : require("../assets/games/peekaboo-pairs-thumbnail.webp");

  return (
    <View style={s.thumbnailCanvas}>
      <Image source={source} resizeMode="cover" accessible={false} style={s.thumbnailImage} />
    </View>
  );
}

export function GameTile({
  game,
  width,
  horizontal,
}: {
  game: GameGalleryItem;
  width: DimensionValue;
  horizontal: boolean;
}) {
  const { fontScale } = useWindowDimensions();
  const status = game.completed ? "Completed" : "Ready to play";
  return (
    <Tap
      label={`${game.a11yLead ? `${game.a11yLead}. ` : ""}${game.title}. ${game.urdu}. ${game.skill}. ${status}.`}
      sound="card-select"
      onPress={game.onPress}
      style={[
        s.tile,
        { width, backgroundColor: toneColors[game.tone] },
        horizontal && s.tileHorizontal,
      ]}
      testID={`game-card-${game.id}`}
    >
      {game.completed && (
        <View style={s.tileCompleted}>
          <Icon name="checkmark-circle" size={22} color={gamesTokens.color.green} />
        </View>
      )}
      <View style={[s.tileBody, horizontal && s.tileBodyHorizontal]}>
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[s.tileArt, horizontal && s.tileArtHorizontal]}
        >
          <GameTileArtwork preview={game.preview} />
        </View>
        <View style={[s.tileCopy, horizontal && s.tileCopyHorizontal]}>
          <TextLabel
            urdu
            size={horizontal ? 23 : 21}
            color="#512F91"
            style={[s.tileUrdu, { minHeight: (horizontal ? 23 : 21) * 1.7 * fontScale }]}
          >
            {game.urdu}
          </TextLabel>
          <View style={[s.tileTitleRow, { minHeight: 48 * fontScale }]}>
            <TextLabel size={13} weight="black" color={gamesTokens.color.ink} style={s.tileTitle}>
              {game.title}
            </TextLabel>
            <View style={s.tilePlay}>
              <Icon name="play" size={18} color={gamesTokens.color.purple} />
            </View>
          </View>
        </View>
      </View>
    </Tap>
  );
}

export default function GamesGallery({
  featured,
  games,
  status = "ready",
  errorMessage,
  onRetry,
  onBack,
}: GamesGalleryProps) {
  const { width, height, fontScale } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0);
  const shellSidebar = height > width && Math.min(width, height) >= 600 ? 235 : 0;
  const contentWidth = gridWidth || Math.min(width - shellSidebar, 1160) - (width < 500 ? 40 : 64);
  const singleColumn =
    contentWidth < 300 ||
    fontScale >= gamesTokens.breakpoint.largeFontScale;
  const wideLayout =
    contentWidth >= gamesTokens.breakpoint.wide &&
    fontScale < gamesTokens.breakpoint.largeFontScale;
  const columns = singleColumn ? 1 : 2;
  const tileWidth =
    columns === 1
      ? "100%"
      : "48%";
  const featureImageWidth = wideLayout ? contentWidth * 0.66 : contentWidth;
  const featureHeight = Math.round(
    featureImageWidth / gamesTokens.size.heroAspectRatio,
  );

  return (
    <View style={s.root}>
      <LinearGradient
        pointerEvents="none"
        colors={[
          gamesTokens.color.canvasTop,
          gamesTokens.color.canvasMiddle,
          gamesTokens.color.canvasBottom,
        ]}
        locations={[0, 0.56, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <Screen background="transparent" contentStyle={s.screenContent}>
        {status === "loading" ? (
          <GamesGalleryState state="loading" />
        ) : status === "error" ? (
          <GamesGalleryState
            state="error"
            message={errorMessage}
            onAction={onRetry}
          />
        ) : games.length === 0 ? (
          <GamesGalleryState state="empty" onAction={onBack} />
        ) : (
          <>
            <GamesGalleryHeader onBack={onBack} />
            <FeaturedGameCard
              game={featured}
              height={featureHeight}
              wide={wideLayout}
            />
            <View style={s.sectionHeader}>
              <TextLabel accessibilityRole="header" size={21} weight="black">
                More games
              </TextLabel>
              <TextLabel
                size={12}
                color={gamesTokens.color.secondaryInk}
                weight="extra"
                style={s.sectionCount}
              >
                {games.length} playful adventures
              </TextLabel>
            </View>
            <View style={s.grid} testID="games-gallery-grid" onLayout={(event) => {
              const nextWidth = event.nativeEvent.layout.width;
              if (nextWidth > 0) setGridWidth(nextWidth);
            }}>
              {games.map((game) => (
                <GameTile
                  key={game.id}
                  game={game}
                  width={tileWidth}
                  horizontal={(singleColumn && fontScale < gamesTokens.breakpoint.largeFontScale) || wideLayout}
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
  root: { flex: 1 },
  screenContent: { gap: 0, paddingTop: 16, paddingBottom: 34 },
  header: { minHeight: 61, flexDirection: "row", alignItems: "center", gap: 13 },
  backButton: {
    width: gamesTokens.size.touch,
    minHeight: gamesTokens.size.touch,
    borderRadius: gamesTokens.radius.control,
    borderWidth: 1,
    borderColor: gamesTokens.color.line,
    backgroundColor: gamesTokens.color.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCopy: { flex: 1, minWidth: 0 },
  feature: {
    position: "relative",
    marginTop: 12,
    overflow: "hidden",
    borderRadius: gamesTokens.radius.feature,
    borderWidth: 2,
    borderColor: gamesTokens.color.surface,
    backgroundColor: gamesTokens.color.tealSoft,
    shadowColor: gamesTokens.shadow.color,
    shadowOpacity: gamesTokens.shadow.opacity,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  featureWide: { flexDirection: "row", alignItems: "stretch" },
  featureArt: {
    position: "relative",
    width: "100%",
    overflow: "hidden",
    backgroundColor: "#53C7EE",
  },
  featureArtWide: { width: "66%", flexShrink: 0 },
  featureImage: { width: "100%", height: "100%" },
  completedBadge: {
    alignSelf: "flex-start",
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    borderRadius: gamesTokens.radius.round,
    backgroundColor: gamesTokens.color.green,
    marginBottom: 8,
  },
  featurePanel: {
    minHeight: 86,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 14,
    paddingRight: 10,
    paddingVertical: 10,
    backgroundColor: gamesTokens.color.surface,
  },
  featurePanelWide: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    flexDirection: "column",
    alignItems: "stretch",
    justifyContent: "center",
    paddingHorizontal: 26,
    paddingVertical: 24,
  },
  featureCopy: { flex: 1, minWidth: 0 },
  featureUrdu: { marginBottom: -3, flexShrink: 1 },
  featureUrduWide: { marginBottom: 3 },
  featurePlay: {
    width: 50,
    height: 50,
    flexShrink: 0,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 2,
    backgroundColor: gamesTokens.color.yellow,
    borderBottomWidth: 4,
    borderColor: "#D99809",
  },
  featurePlayWide: {
    width: "100%",
    height: 52,
    marginTop: 22,
    flexDirection: "row",
    gap: 8,
    borderRadius: 16,
  },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionCount: { flexShrink: 1, textAlign: "right" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  tile: {
    position: "relative",
    padding: 10,
    overflow: "hidden",
    borderRadius: gamesTokens.radius.tile,
    borderWidth: 1,
    borderColor: "#2A28531F",
    shadowColor: gamesTokens.shadow.color,
    shadowOpacity: 0.1,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  tileHorizontal: { minHeight: 118 },
  tileBody: { flex: 1 },
  tileBodyHorizontal: { flexDirection: "row", alignItems: "center" },
  tileArt: {
    width: "100%",
    aspectRatio: gamesTokens.size.thumbnailAspectRatio,
    overflow: "hidden",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFFB8",
  },
  tileArtHorizontal: { width: "48%" },
  tileCopy: { paddingTop: 5 },
  tileCopyHorizontal: { flex: 1, paddingLeft: 14, paddingTop: 0 },
  tileUrdu: { marginBottom: -2, flexShrink: 1 },
  tileTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tileTitle: { flex: 1, minWidth: 0, lineHeight: 19 },
  tilePlay: {
    flexShrink: 0,
    width: gamesTokens.size.touch,
    height: gamesTokens.size.touch,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 2,
    backgroundColor: gamesTokens.color.surface,
  },
  tileCompleted: { position: "absolute", right: 8, top: 8, zIndex: 2 },
  thumbnailCanvas: { width: "100%", height: "100%", position: "relative" },
  thumbnailImage: { width: "100%", height: "100%" },
  previewRow: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  wordRow: { flexDirection: "row-reverse", gap: 3 },
  wordTile: {
    width: 27,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: gamesTokens.color.surface,
  },
  wordTileBlank: { borderWidth: 2, borderStyle: "dashed", borderColor: "#8C6CD0", backgroundColor: "#FFFFFF8F" },
  letterTile: {
    width: 44,
    height: 48,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: gamesTokens.color.surface,
  },
  matchLink: { width: 25, flexDirection: "row", alignItems: "center" },
  linkDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#8C6CD0" },
  linkLine: { flex: 1, height: 2, backgroundColor: "#9C88D0" },
  previewObject: { width: 58, height: 58 },
  pictureCard: {
    width: 57,
    height: 65,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: gamesTokens.color.surface,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  memoryMiniCard: {
    width: 48,
    height: 61,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: gamesTokens.color.surface,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  hiddenMiniCard: { backgroundColor: "#8B6CCC" },
  stateWrap: { flex: 1, minHeight: 520, alignItems: "center", justifyContent: "center", paddingVertical: 28 },
  stateIcon: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: gamesTokens.color.purpleSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  stateTitle: { textAlign: "center", marginTop: 12 },
  stateMessage: { maxWidth: 430, textAlign: "center", marginTop: 6 },
  stateAction: { marginTop: 20, minWidth: 210 },
  skeletonFeature: {
    width: "100%",
    height: 220,
    marginTop: 20,
    borderRadius: gamesTokens.radius.feature,
    backgroundColor: gamesTokens.color.quiet,
  },
  skeletonRow: { width: "100%", flexDirection: "row", gap: 12, marginTop: 12 },
  skeletonTile: {
    flex: 1,
    height: 190,
    borderRadius: gamesTokens.radius.tile,
    backgroundColor: gamesTokens.color.quiet,
  },
});
