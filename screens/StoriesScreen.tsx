import React from "react";
import { View, StyleSheet, Image } from "react-native";
import { useApp } from "../context/AppContext";
import {
  Screen,
  ScreenHeader,
  TextLabel,
  Tap,
  Icon,
  Mascot,
  SpeechBubble,
  SectionTitle,
} from "../components/ui";
import { colors } from "../theme";
import { stories } from "../data/stories";
import Picture from "../components/Picture";

export function StoryScene({
  object = "🌻",
  background = "#DDF2EE",
  mood = "happy",
  compact = false,
  illustrated = false,
}: {
  object?: string;
  background?: string;
  mood?: "happy" | "gentle" | "curious" | "sleepy" | "celebrating" | "thinking";
  compact?: boolean;
  illustrated?: boolean;
}) {
  if (illustrated)
    return (
      <View style={[styles.scene, compact && { height: 205 }]}>
        <Image
          source={require("../assets/art/story-garden.png")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </View>
    );
  return (
    <View
      style={[
        styles.scene,
        { backgroundColor: background },
        compact && { height: 155 },
      ]}
    >
      <View style={styles.sun} />
      <View style={styles.cloud} />
      <View
        style={[
          styles.cloud,
          { top: 59, right: 25, left: undefined, width: 62, height: 20 },
        ]}
      />
      <View style={styles.hillBack} />
      <View style={styles.hillFront} />
      <View style={{ position: "absolute", bottom: 21, left: 16 }}>
        <Picture value="🌻" size={compact ? 21 : 35} />
      </View>
      <View style={{ position: "absolute", bottom: 38, right: 22 }}>
        <Picture value="🌻" size={compact ? 19 : 29} />
      </View>
      <View
        style={{ position: "absolute", bottom: compact ? -2 : 10, left: "6%" }}
      >
        <Mascot mood={mood} size={compact ? 138 : 207} />
      </View>
      <View
        style={[
          styles.objectBubble,
          compact && { width: 74, height: 74, right: 28, bottom: 23 },
        ]}
      >
        <Picture value={object} size={compact ? 59 : 87} />
      </View>
      {!compact && (
        <View style={{ position: "absolute", right: 31, top: 54 }}>
          <Icon name="sparkles" size={23} color="#E8B85E" />
        </View>
      )}
    </View>
  );
}

export default function StoriesScreen() {
  const { navigate, progress } = useApp();
  return (
    <Screen>
      <View style={styles.content}>
        <ScreenHeader
          title="A little story magic"
          subtitle="STORIES & RHYMES"
        />
        <View style={styles.intro}>
          <SpeechBubble text="Come, get cosy with me!" mood="gentle" compact />
        </View>
        <SectionTitle
          title="Once upon a little adventure…"
          subtitle="Tap a picture. Let’s turn the pages together."
        />
        {stories.map((story, index) => {
          const done = progress.completed.includes(`story-${story.id}`);
          return (
            <Tap
              key={story.id}
              label={`Read ${story.title}`}
              onPress={() => navigate("story", { id: story.id })}
              style={[styles.storyCard, { backgroundColor: story.color }]}
            >
              <View style={styles.storyArt}>
                <StoryScene
                  object={story.icon}
                  background={story.pages[0].sky}
                  mood={index === 2 ? "sleepy" : "curious"}
                  compact
                  illustrated={index === 0}
                />
                <View style={styles.kind}>
                  <Icon
                    name={story.kind === "RHYME" ? "musical-notes" : "book"}
                    size={12}
                    color={story.accent}
                  />
                  <TextLabel size={10} weight="extra" color={story.accent}>
                    {story.kind}
                  </TextLabel>
                </View>
                {done && (
                  <View style={styles.done}>
                    <Icon name="checkmark" size={17} color="white" />
                  </View>
                )}
              </View>
              <View style={styles.cardFoot}>
                <View style={{ flex: 1 }}>
                  <TextLabel size={20} weight="extra">
                    {story.title}
                  </TextLabel>
                  <TextLabel
                    size={13}
                    color={colors.muted}
                    style={{ marginTop: 4 }}
                  >
                    {story.subtitle}
                  </TextLabel>
                </View>
                <View style={[styles.play, { backgroundColor: story.accent }]}>
                  <Icon name="play" size={21} color="white" />
                </View>
              </View>
            </Tap>
          );
        })}
        <View style={styles.note}>
          <Icon name="heart-outline" size={19} color={colors.teal} />
          <TextLabel size={12} color={colors.muted} style={{ flex: 1 }}>
            Made for little laps and big imaginations. Read together, at your
            own pace.
          </TextLabel>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 20 },
  intro: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  storyCard: {
    borderRadius: 27,
    padding: 8,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: "#53705B",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  storyArt: { borderRadius: 22, overflow: "hidden" },
  kind: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#FFFFFFEF",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  done: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: colors.teal,
    width: 25,
    height: 25,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cardFoot: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingHorizontal: 9,
    paddingTop: 15,
    paddingBottom: 13,
  },
  play: {
    width: 46,
    height: 46,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    marginTop: 15,
  },
  scene: {
    height: 290,
    borderRadius: 27,
    overflow: "hidden",
    position: "relative",
  },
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
});
