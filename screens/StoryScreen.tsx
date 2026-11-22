import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import {
  AudioPoemPlayer,
  StoryPager,
  VideoStoryPlayer,
} from "../components/StoryReaders";
import { Icon, Screen, ScreenHeader } from "../components/ui";
import { useApp } from "../context/AppContext";
import { getStoryById } from "../data/stories";
import { storyTokens } from "../theme";
import { appAudio } from "../audio/app-audio";

export default function StoryScreen() {
  const { route, complete } = useApp();
  const story = getStoryById(route.params?.id);
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const current = story.pages[page] ?? story.pages[0];
  const isPoem = story.kind === "RHYME";
  const accent = storyTokens.color.media;

  // Compact Android windows can be short without rotating the full display.
  const immersivePoem =
    isPoem && !(Platform.OS === "android" && (height < 500 || (width > height && height < 650)));

  useEffect(() => setPage(0), [story.id]);

  const previous = () => { appAudio.play("page-turn"); setPage((value) => Math.max(0, value - 1)); };
  const next = () => {
    if (page < story.pages.length - 1) {
      appAudio.play("page-turn");
      setPage((value) => value + 1);
      return;
    }
    complete(`story-${story.id}`, story.title, 3);
  };

  return (
    <Screen
      background={storyTokens.color.canvas}
      scroll={!immersivePoem}
      contentStyle={immersivePoem ? styles.immersiveScreenContent : styles.screenContent}
    >
      <View style={[styles.content, immersivePoem && styles.immersiveContent]}>
        {isPoem ? (
          <ScreenHeader title={story.title} titleColor={storyTokens.color.media} />
        ) : (
          <ScreenHeader
            title={story.title}
            titleColor={storyTokens.color.media}
            subtitle="VIDEO STORY"
            right={
              <View
                accessibilityLabel="Video story"
                style={[styles.headerIcon, { backgroundColor: `${accent}12` }]}
              >
                <Icon name="play-circle" size={21} color={accent} />
              </View>
            }
          />
        )}

        {isPoem ? (
          <AudioPoemPlayer
            source={story.mediaSource}
            story={story}
            onFinished={() => complete(`story-${story.id}`, story.title, 3)}
            immersive={immersivePoem}
          />
        ) : (
          <>
            <VideoStoryPlayer
              key={story.id}
              source={story.mediaSource}
              story={story}
              page={current}
              onFinished={story.video ? () => complete(`story-${story.id}`, story.title, 3) : undefined}
            />
            {current && (
              <StoryPager
                page={page}
                total={story.pages.length}
                onPrevious={previous}
                onNext={next}
              />
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: { paddingTop: 18, paddingBottom: 24 },
  immersiveScreenContent: {
    flex: 1,
    paddingTop: 18,
    paddingBottom: 14,
    gap: 12,
  },
  content: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
    gap: storyTokens.space.md,
  },
  immersiveContent: { flex: 1, maxWidth: 680 },
  headerIcon: {
    width: 44,
    height: 44,
    flexShrink: 0,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
