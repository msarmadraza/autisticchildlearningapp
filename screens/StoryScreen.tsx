import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useApp } from "../context/AppContext";
import {
  Screen,
  ScreenHeader,
  TextLabel,
  Tap,
  Icon,
  Mascot,
  SpeechBubble,
  Button,
  ProgressBar,
} from "../components/ui";
import { colors } from "../theme";
import { stories } from "../data/stories";
import { StoryScene } from "./StoriesScreen";

export default function StoryScreen() {
  const { route, complete } = useApp();
  const story =
    stories.find((item) => item.id === route.params?.id) || stories[0];
  const [page, setPage] = useState(0);
  const [bubble, setBubble] = useState(story.pages[0].cue);
  const [showWord, setShowWord] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [replayVersion, setReplayVersion] = useState(0);
  const current = story.pages[page];
  useEffect(() => {
    setBubble(current.cue);
    setShowWord(false);
  }, [page]);
  useEffect(() => {
    if (!replaying) return;
    const timeout = setTimeout(() => setReplaying(false), 1800);
    return () => clearTimeout(timeout);
  }, [replaying]);
  const replay = () => {
    setBubble(current.urdu);
    setReplayVersion((value) => value + 1);
    setReplaying(true);
  };
  const next = () =>
    page < story.pages.length - 1
      ? setPage((value) => value + 1)
      : complete(`story-${story.id}`, story.title, 3);
  return (
    <Screen>
      <View style={styles.content}>
        <ScreenHeader
          title={story.title}
          subtitle={story.kind === "RHYME" ? "A LITTLE RHYME" : "STORY TIME"}
        />
        <View style={styles.topProgress}>
          <ProgressBar
            value={(page + 1) / story.pages.length}
            color={colors.teal}
          />
          <View style={styles.dots}>
            {story.pages.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i <= page && { backgroundColor: colors.teal },
                ]}
              />
            ))}
          </View>
        </View>
        <Tap
          onPress={() => {
            setShowWord((value) => !value);
            setBubble(`${current.wordUrdu} · ${current.word}`);
          }}
          label={`Discover ${current.word}`}
          style={{ marginTop: 22 }}
        >
          <StoryScene
            object={current.object}
            background={current.sky}
            mood={current.mood}
          />
          <View style={styles.touchCue}>
            <Icon name="hand-left" size={15} color={colors.tealDark} />
            <TextLabel size={11} weight="extra" color={colors.tealDark}>
              Tap to discover
            </TextLabel>
          </View>
        </Tap>
        {showWord && (
          <View style={styles.word}>
            <TextLabel urdu size={31} color={colors.tealDark}>
              {current.wordUrdu}
            </TextLabel>
            <TextLabel size={15} weight="extra" color={colors.tealDark}>
              {current.word}
            </TextLabel>
          </View>
        )}
        <View style={styles.storyText}>
          <TextLabel
            urdu
            size={28}
            style={{ textAlign: "center", lineHeight: 45 }}
          >
            {current.urdu}
          </TextLabel>
          <TextLabel
            size={17}
            style={{ textAlign: "center", lineHeight: 25, marginTop: 8 }}
            color={colors.muted}
          >
            {current.english}
          </TextLabel>
        </View>
        <View style={styles.bubbleRow}>
          <SpeechBubble
            key={`${page}-${bubble}-${replayVersion}`}
            text={bubble === current.urdu ? current.english : bubble}
            urdu={bubble === current.urdu ? current.urdu : undefined}
            mood={current.mood}
            compact
          />
        </View>
        <View style={styles.controls}>
          <Tap
            label="Previous page"
            onPress={() => setPage((value) => Math.max(0, value - 1))}
            disabled={page === 0}
            style={[styles.roundButton, page === 0 && { opacity: 0.4 }]}
          >
            <Icon name="arrow-back" color={colors.ink} size={23} />
          </Tap>
          <Tap
            label="Replay this page caption"
            onPress={replay}
            style={[
              styles.captionButton,
              replaying && { backgroundColor: colors.mint },
            ]}
          >
            <Icon
              name={replaying ? "chatbubble-ellipses" : "refresh"}
              size={20}
              color={colors.tealDark}
            />
            <TextLabel weight="extra" size={13} color={colors.tealDark}>
              {replaying ? "Bhalu says…" : "Say it again"}
            </TextLabel>
          </Tap>
          <Tap
            label={
              page === story.pages.length - 1 ? "Finish story" : "Next page"
            }
            onPress={next}
            style={[styles.roundButton, { backgroundColor: colors.teal }]}
          >
            <Icon
              name={
                page === story.pages.length - 1 ? "checkmark" : "arrow-forward"
              }
              color="white"
              size={25}
            />
          </Tap>
        </View>
        <TextLabel
          size={10}
          color={colors.muted}
          style={{ textAlign: "center", marginTop: 16 }}
        >
          Read-along captions · Recorded narration coming with your audio pack
        </TextLabel>
        {page === story.pages.length - 1 && (
          <View style={{ marginTop: 18 }}>
            <Button title="We did it!" icon="star" onPress={next} />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 12 },
  topProgress: { gap: 9, marginTop: 7 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.line },
  touchCue: {
    position: "absolute",
    right: 13,
    bottom: 13,
    backgroundColor: "#FFFFFFE8",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  storyText: { paddingHorizontal: 8, paddingTop: 21, paddingBottom: 9 },
  word: {
    marginTop: 13,
    borderRadius: 20,
    backgroundColor: colors.mint,
    padding: 11,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 18,
  },
  bubbleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 7,
    gap: 3,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 7,
  },
  roundButton: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.line,
  },
  captionButton: {
    flex: 1,
    height: 56,
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F6EF",
    borderRadius: 21,
  },
});
