import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  DimensionValue,
  Image,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { Story } from "../data/stories";
import { colors, storyTokens } from "../theme";
import { Icon, Mascot, Tap, TextLabel } from "./ui";
import Picture from "./Picture";

export type StoryLibraryState = "ready" | "loading" | "empty" | "error";

export function StoryScene({
  object = "🌻",
  background = "#DDF2EE",
  mood = "happy",
  compact = false,
  illustrated = false,
  aspectRatio,
  height,
  style,
}: {
  object?: string;
  background?: string;
  mood?: "happy" | "gentle" | "curious" | "sleepy" | "celebrating" | "thinking";
  compact?: boolean;
  illustrated?: boolean;
  aspectRatio?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const sizeStyle = aspectRatio
    ? { aspectRatio }
    : { height: height ?? (compact ? 155 : 290) };

  if (illustrated)
    return (
      <View style={[styles.scene, sizeStyle, style]}>
        <Image
          source={require("../assets/art/story-garden.webp")}
          style={styles.sceneImage}
          resizeMode="cover"
          accessible
          accessibilityLabel="Bhalu watering a flower with a little bird nearby"
        />
      </View>
    );

  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.scene, sizeStyle, { backgroundColor: background }, style]}
    >
      <View style={styles.sun} />
      <View style={styles.cloud} />
      <View style={[styles.cloud, styles.cloudSmall]} />
      <View style={styles.hillBack} />
      <View style={styles.hillFront} />
      <View style={styles.flowerLeft}>
        <Picture value="🌻" size={compact ? 21 : 35} />
      </View>
      <View style={styles.flowerRight}>
        <Picture value="🌻" size={compact ? 19 : 29} />
      </View>
      <View style={[styles.sceneMascot, { bottom: compact ? -2 : 10 }]}>
        <Mascot mood={mood} size={compact ? 138 : 207} />
      </View>
      <View
        style={[styles.objectBubble, compact && styles.objectBubbleCompact]}
      >
        <Picture value={object} size={compact ? 59 : 87} />
      </View>
      {!compact && (
        <View style={styles.sparkle}>
          <Icon name="sparkles" size={23} color="#B68100" />
        </View>
      )}
    </View>
  );
}

function MediaSectionHeading({
  kind,
  title,
  count,
}: {
  kind: "video" | "audio";
  title: string;
  count: number;
}) {
  const isVideo = kind === "video";
  const itemName = isVideo
    ? count === 1
      ? "story"
      : "stories"
    : count === 1
      ? "poem"
      : "poems";
  return (
    <View style={styles.sectionHeading}>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[
          styles.sectionIcon,
          {
            backgroundColor: storyTokens.color.mediaSoft,
          },
        ]}
      >
        <Icon
          name="play-circle"
          size={22}
          color={storyTokens.color.media}
        />
      </View>
      <TextLabel size={20} weight="black" color={storyTokens.color.media} style={styles.sectionHeadingCopy}>
        {title}
      </TextLabel>
      <View
        style={styles.countPill}
        accessibilityLabel={`${count} ${itemName}`}
      >
        <TextLabel size={12} weight="extra" color={colors.navy}>
          {count}
        </TextLabel>
      </View>
    </View>
  );
}

function VideoStoryCard({
  story,
  done,
  width,
  onPress,
}: {
  story: Story;
  done: boolean;
  width: DimensionValue;
  onPress: () => void;
}) {
  const mediaLength = story.video?.duration ?? `${story.pages.length} pages`;
  const content = (
    <>
      <View
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <View style={styles.videoMedia}>
          {story.comingSoon ? (
            <ComingSoonBanner story={story} aspectRatio={16 / 9} />
          ) : (
            <>
              {story.video ? (
                <Image source={story.video.poster} style={styles.videoThumbnail} resizeMode="cover" />
              ) : (
                <StoryScene
                  object={story.icon}
                  background={story.pages[0]?.sky}
                  mood="curious"
                  compact
                  illustrated={story.id === "little-seed"}
                  aspectRatio={16 / 9}
                  style={styles.videoScene}
                />
              )}
              <View style={styles.durationBadge}>
                <TextLabel size={10} weight="extra" color={colors.navy}>
                  {mediaLength}
                </TextLabel>
              </View>
              {done && (
                <View style={styles.doneBadge}>
                  <Icon name="checkmark" size={16} color="#FFFFFF" />
                </View>
              )}
              <View style={styles.videoPlay}>
                <Icon name="play" size={23} color="#FFFFFF" />
              </View>
            </>
          )}
        </View>
        <View style={styles.videoCopy}>
          <TextLabel size={15} weight="black" color={storyTokens.color.media} style={styles.videoEnglishTitle}>
            {story.title}
          </TextLabel>
          <TextLabel
            urdu
            accessibilityLanguage="ur-PK"
            size={19}
            color={storyTokens.color.media}
            style={styles.videoUrduTitle}
          >
            {story.urdu}
          </TextLabel>
        </View>
      </View>
    </>
  );

  if (story.comingSoon)
    return (
      <View
        testID={`video-story-${story.id}`}
        accessible
        accessibilityRole="text"
        accessibilityLabel={`${story.title}. Coming soon.`}
        style={[styles.videoCard, { width }]}
      >
        {content}
      </View>
    );

  return (
    <Tap
      testID={`video-story-${story.id}`}
      label={`Open video story ${story.title}. ${mediaLength}.`}
      accessibilityHint="Opens the story reader"
      onPress={onPress}
      style={[styles.videoCard, { width }]}
    >
      {content}
    </Tap>
  );
}

function AudioPoemCard({
  story,
  done,
  width,
  onPress,
}: {
  story: Story;
  done: boolean;
  width: DimensionValue;
  onPress: () => void;
}) {
  const content = story.comingSoon ? (
    <ComingSoonBanner story={story} aspectRatio={4 / 5} />
  ) : (
    <PoemPoster story={story} aspectRatio={4 / 5} done={done} />
  );

  if (story.comingSoon)
    return (
      <View
        testID={`audio-poem-${story.id}`}
        accessible
        accessibilityRole="text"
        accessibilityLabel={`${story.title}. Coming soon.`}
        style={[styles.audioCard, { width }]}
      >
        {content}
      </View>
    );

  return (
    <Tap
      testID={`audio-poem-${story.id}`}
      label={`Play audio poem ${story.title}`}
      accessibilityHint="Opens the audio player"
      onPress={onPress}
      style={[styles.audioCard, { width }]}
    >
      {content}
    </Tap>
  );
}

export function PoemPoster({
  story,
  aspectRatio = 4 / 5,
  done = false,
  showTitle = true,
  style,
}: {
  story: Story;
  aspectRatio?: number;
  done?: boolean;
  showTitle?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isBandar = story.id === "bandar-miyaan-ka-dhoka";
  const artwork = isBandar
    ? require("../assets/poems/bandar-miyaan-cover.webp")
    : require("../assets/poems/baarish-cover.webp");

  return (
    <View
      style={[styles.poemPoster, { aspectRatio }, style]}
    >
      <Image
        source={artwork}
        resizeMode="stretch"
        style={[StyleSheet.absoluteFillObject, { width: "100%", height: "100%" }]}
        accessible={false}
      />
      <LinearGradient
        colors={["#10152A00", "#10152A18", "#10152AE0"]}
        locations={[0, 0.56, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      {showTitle && (
        <View style={styles.posterTitleBlock}>
          <TextLabel
            size={story.title.length > 18 ? 14 : 17}
            weight="black"
            color="#FFFFFF"
            style={styles.posterTitle}
          >
            {story.title}
          </TextLabel>
          <TextLabel
            urdu
            accessibilityLanguage="ur-PK"
            size={13}
            weight="bold"
            color="#FFFFFFE8"
            style={styles.posterUrdu}
          >
            {story.urdu}
          </TextLabel>
        </View>
      )}
      {done && (
        <View style={styles.poemDone}>
          <Icon name="checkmark" size={14} color="#FFFFFF" />
        </View>
      )}
    </View>
  );
}

function ComingSoonBanner({
  story,
  aspectRatio,
}: {
  story: Story;
  aspectRatio: number;
}) {
  return (
    <View style={[styles.comingSoonBanner, { aspectRatio }]}>
      <Image
        source={require("../assets/art/story-garden.webp")}
        blurRadius={13}
        resizeMode="cover"
        style={[StyleSheet.absoluteFillObject, { width: "100%", height: "100%" }]}
        accessible={false}
      />
      <LinearGradient
        colors={["#514B7899", "#302E5BCC", "#22284EE8"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.comingSoonTitleBlock}>
        <TextLabel size={10} weight="extra" color="#E7E3FF" style={styles.comingSoonEyebrow}>
          COMING SOON
        </TextLabel>
        <TextLabel size={story.title.length > 23 ? 13 : 15} weight="black" color="#FFFFFF" style={styles.comingSoonTitle}>
          {story.title}
        </TextLabel>
      </View>
    </View>
  );
}

function HorizontalPoemShelf({
  stories,
  completed,
  cardWidth,
  onOpen,
}: {
  stories: Story[];
  completed: string[];
  cardWidth: number;
  onOpen: (story: Story) => void;
}) {
  return (
    <ScrollView
      horizontal
      testID="audio-poems-carousel"
      accessibilityLabel="Poems carousel"
      accessibilityHint="Swipe left to hear more poems"
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToAlignment="start"
      snapToInterval={cardWidth + storyTokens.space.md}
      contentContainerStyle={styles.poemShelfContent}
    >
      {stories.map((story) => (
        <AudioPoemCard
          key={story.id}
          story={story}
          done={completed.includes(`story-${story.id}`)}
          width={cardWidth}
          onPress={() => onOpen(story)}
        />
      ))}
    </ScrollView>
  );
}

export function StoryMediaState({
  state,
  onRetry,
  section,
}: {
  state: Exclude<StoryLibraryState, "ready">;
  onRetry?: () => void;
  section?: "video" | "audio";
}) {
  const content = {
    loading: {
      title: "Getting story time ready",
      message: "Bhalu is opening the media shelf.",
      icon: "sparkles" as const,
    },
    empty: {
      title:
        section === "audio"
          ? "Poems are coming soon"
          : "Stories are coming soon",
      message:
        section === "audio"
          ? "New audio poems will appear in this section."
          : "New video stories will appear in this section.",
      icon: "play-circle" as const,
    },
    error: {
      title: "We could not open the media shelf",
      message: "Check the files and try this section again.",
      icon: "refresh" as const,
    },
  }[state];

  return (
    <View
      testID={`story-media-${state}-state`}
      accessibilityRole={state === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={styles.stateCard}
    >
      <View style={styles.stateIcon}>
        {state === "loading" ? (
          <ActivityIndicator color={storyTokens.color.media} />
        ) : (
          <Icon name={content.icon} size={23} color={storyTokens.color.media} />
        )}
      </View>
      <View style={styles.stateCopy}>
        <TextLabel size={16} weight="extra" color={storyTokens.color.media}>
          {content.title}
        </TextLabel>
        <TextLabel size={13} weight="semibold" color={colors.muted}>
          {content.message}
        </TextLabel>
      </View>
      {state === "error" && onRetry && (
        <Tap
          label="Try loading stories again"
          onPress={onRetry}
          style={styles.retryButton}
        >
          <TextLabel size={13} weight="extra" color="#FFFFFF">
            Try again
          </TextLabel>
        </Tap>
      )}
    </View>
  );
}

export function StoryMediaLibrary({
  items,
  completed,
  onOpen,
  state = "ready",
  onRetry,
}: {
  items: Story[];
  completed: string[];
  onOpen: (story: Story) => void;
  state?: StoryLibraryState;
  onRetry?: () => void;
}) {
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(360);
  const videoStories = useMemo(
    () => items.filter((item) => item.kind === "STORY"),
    [items],
  );
  const audioPoems = useMemo(
    () =>
      items
        .filter((item) => item.kind === "RHYME")
        .sort((left, right) => Number(left.comingSoon) - Number(right.comingSoon)),
    [items],
  );
  const storyColumns =
    width >= storyTokens.breakpoint.twoColumns &&
    fontScale < storyTokens.breakpoint.largeFontScale
      ? 2
      : 1;
  const storyCardWidth =
    storyColumns === 2 ? (width - storyTokens.space.md) / 2 : "100%";
  const poemCardWidth =
    fontScale >= storyTokens.breakpoint.largeFontScale
      ? Math.min(width * 0.72, 240)
      : width >= storyTokens.breakpoint.twoColumns
        ? storyTokens.size.poemCardTablet
        : Math.max(
            storyTokens.size.poemCardMin,
            Math.min(
              storyTokens.size.poemCardMax,
              (width - storyTokens.space.md * 2) /
                storyTokens.size.poemPeekDivisor,
            ),
          );

  if (state !== "ready")
    return <StoryMediaState state={state} onRetry={onRetry} />;

  if (items.length === 0) return <StoryMediaState state="empty" />;

  return (
    <View
      testID="story-media-library"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={styles.library}
    >
      <View style={styles.section}>
        <MediaSectionHeading
          kind="audio"
          title="Poems"
          count={audioPoems.length}
        />
        {audioPoems.length === 0 ? (
          <StoryMediaState state="empty" section="audio" />
        ) : (
          <HorizontalPoemShelf
            stories={audioPoems}
            completed={completed}
            cardWidth={poemCardWidth}
            onOpen={onOpen}
          />
        )}
      </View>

      <View style={styles.section}>
        <MediaSectionHeading
          kind="video"
          title="Stories"
          count={videoStories.length}
        />
        {videoStories.length === 0 ? (
          <StoryMediaState state="empty" section="video" />
        ) : (
          <View style={styles.cardGrid}>
            {videoStories.map((story) => (
              <VideoStoryCard
                key={story.id}
                story={story}
                done={completed.includes(`story-${story.id}`)}
                width={storyCardWidth}
                onPress={() => onOpen(story)}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  library: { width: "100%", gap: storyTokens.space.xl },
  section: { width: "100%", gap: storyTokens.space.sm },
  sectionHeading: {
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: storyTokens.space.sm,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    flexShrink: 0,
    borderRadius: storyTokens.radius.sectionIcon,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeadingCopy: { flex: 1, minWidth: 0 },
  countPill: {
    minWidth: 31,
    height: 28,
    borderRadius: storyTokens.radius.pill,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: storyTokens.color.line,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
  },
  poemShelfContent: {
    gap: storyTokens.space.md,
    paddingRight: storyTokens.space.lg,
  },
  cardGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    gap: storyTokens.space.md,
  },
  videoCard: {
    minWidth: 0,
    overflow: "hidden",
    borderRadius: storyTokens.radius.card,
    backgroundColor: storyTokens.color.surface,
    borderWidth: 1,
    borderColor: storyTokens.color.line,
    shadowColor: storyTokens.shadow.color,
    shadowOpacity: storyTokens.shadow.opacity,
    shadowRadius: storyTokens.shadow.radius,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  videoMedia: { position: "relative", margin: 6 },
  videoThumbnail: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: storyTokens.radius.media,
  },
  videoScene: { borderRadius: storyTokens.radius.media },
  durationBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    minHeight: 28,
    borderRadius: storyTokens.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#FFFFFFF2",
    justifyContent: "center",
  },
  doneBadge: {
    position: "absolute",
    left: 10,
    top: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: storyTokens.color.success,
  },
  videoPlay: {
    position: "absolute",
    right: 10,
    bottom: 10,
    width: storyTokens.size.storyPlay,
    height: storyTokens.size.storyPlay,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: storyTokens.color.media,
    shadowColor: "#4A199E",
    shadowOpacity: 0.26,
    shadowRadius: 7,
    elevation: 3,
  },
  videoCopy: {
    minHeight: 54,
    paddingHorizontal: 14,
    paddingTop: 3,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  videoEnglishTitle: {
    flex: 1.35,
    minWidth: 0,
    flexShrink: 1,
  },
  videoUrduTitle: {
    flex: 1,
    minWidth: 0,
    textAlign: "right",
    writingDirection: "rtl",
    flexShrink: 1,
  },
  audioCard: {
    minWidth: 0,
    backgroundColor: "transparent",
  },
  poemPoster: {
    width: "100%",
    overflow: "hidden",
    borderRadius: storyTokens.radius.media,
    position: "relative",
  },
  posterTitleBlock: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 8,
    gap: 3,
  },
  posterTitle: {
    textAlign: "left",
    lineHeight: 20,
    textShadowColor: "#11182799",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  posterUrdu: {
    textAlign: "left",
    lineHeight: 20,
    textShadowColor: "#11182799",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  comingSoonBanner: {
    width: "100%",
    overflow: "hidden",
    borderRadius: storyTokens.radius.media,
    justifyContent: "center",
    position: "relative",
    backgroundColor: "#5E5A82",
  },
  comingSoonTitleBlock: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 9,
    alignItems: "center",
    gap: 3,
  },
  comingSoonEyebrow: { letterSpacing: 1.1, textAlign: "center" },
  comingSoonTitle: { textAlign: "center", lineHeight: 19 },
  poemDone: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: storyTokens.color.success,
    alignItems: "center",
    justifyContent: "center",
  },
  stateCard: {
    width: "100%",
    minHeight: 104,
    padding: storyTokens.space.md,
    borderRadius: storyTokens.radius.card,
    backgroundColor: storyTokens.color.mediaSoft,
    borderWidth: 1,
    borderColor: storyTokens.color.videoLine,
    flexDirection: "row",
    alignItems: "center",
    gap: storyTokens.space.sm,
  },
  stateIcon: {
    width: 46,
    height: 46,
    flexShrink: 0,
    borderRadius: 23,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  stateCopy: { flex: 1, minWidth: 0 },
  retryButton: {
    minHeight: 44,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: storyTokens.color.media,
    alignItems: "center",
    justifyContent: "center",
  },
  scene: {
    width: "100%",
    borderRadius: 27,
    overflow: "hidden",
    position: "relative",
  },
  sceneImage: { width: "100%", height: "100%" },
  sun: {
    position: "absolute",
    top: 22,
    right: 35,
    width: 48,
    height: 48,
    borderRadius: 30,
    backgroundColor: "#FFE1A0",
    borderWidth: 6,
    borderColor: "#FFEBBE",
  },
  cloud: {
    position: "absolute",
    top: 31,
    left: 32,
    width: 89,
    height: 24,
    borderRadius: 30,
    backgroundColor: "#FFFFFFAD",
  },
  cloudSmall: { top: 59, right: 25, left: undefined, width: 62, height: 20 },
  hillBack: {
    position: "absolute",
    width: "130%",
    height: 110,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 180,
    backgroundColor: "#C4DDB5",
    bottom: -25,
    right: -70,
    transform: [{ rotate: "-7deg" }],
  },
  hillFront: {
    position: "absolute",
    width: "150%",
    height: 100,
    borderTopLeftRadius: 220,
    borderTopRightRadius: 230,
    backgroundColor: "#DBE9B8",
    bottom: -44,
    left: -80,
    transform: [{ rotate: "8deg" }],
  },
  flowerLeft: { position: "absolute", bottom: 21, left: 16 },
  flowerRight: { position: "absolute", bottom: 38, right: 22 },
  sceneMascot: { position: "absolute", left: "6%" },
  objectBubble: {
    position: "absolute",
    width: 115,
    height: 115,
    bottom: 51,
    right: 30,
    borderRadius: 40,
    backgroundColor: "#FFFFFFDD",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "7deg" }],
    shadowColor: "#667647",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  objectBubbleCompact: { width: 74, height: 74, right: 28, bottom: 23 },
  sparkle: { position: "absolute", right: 31, top: 54 },
});
