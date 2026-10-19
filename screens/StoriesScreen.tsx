import React from "react";
import { StyleSheet, View } from "react-native";
import { useApp } from "../context/AppContext";
import { Screen, ScreenHeader } from "../components/ui";
import { StoryMediaLibrary } from "../components/StoryMedia";
import { stories } from "../data/stories";
import { storyTokens } from "../theme";

export default function StoriesScreen() {
  const { navigate, progress } = useApp();

  return (
    <Screen background="#FAFBFF" contentStyle={styles.screen}>
      <View style={styles.content}>
        <ScreenHeader title="Stories & Poems" titleColor={storyTokens.color.media} />
        <StoryMediaLibrary
          items={stories}
          completed={progress.completed}
          onOpen={(story) => navigate("story", { id: story.id })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 18, paddingBottom: 24 },
  content: { width: "100%", maxWidth: 920, alignSelf: "center", gap: 18 },
});
