import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Icon, Mascot, TextLabel } from "./ui";
import { colors } from "../theme";

export default function StorageRecovery({
  garden = false,
  loading = false,
  fullScreen = false,
  onRetry,
}: {
  garden?: boolean;
  loading?: boolean;
  fullScreen?: boolean;
  onRetry: () => void;
}) {
  const card = (
    <View
      style={styles.card}
      testID={garden ? "garden-storage-recovery" : "progress-storage-recovery"}
    >
      <View style={styles.mascot}>
        <Mascot mood="gentle" size={96} animated={false} accessible={false} />
        <View style={styles.badge}>
          <Icon
            name={garden ? "leaf-outline" : "heart-outline"}
            color={colors.tealDark}
            size={22}
          />
        </View>
      </View>
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <TextLabel
          size={22}
          weight="black"
          accessibilityRole="header"
          style={styles.center}
        >
          {loading
            ? garden
              ? "Opening your garden…"
              : "Opening your adventures…"
            : garden
              ? "Let’s open your garden again"
              : "Let’s open your adventures again"}
        </TextLabel>
        <TextLabel
          size={15}
          weight="semibold"
          color={colors.muted}
          style={styles.center}
        >
          {loading
            ? "Just a moment while we bring back your saved place."
            : garden
              ? "Your saved garden hasn’t been changed. Tap Try again to bring it back."
              : "Your saved adventures haven’t been changed. Tap Try again to bring them back."}
        </TextLabel>
      </View>
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.tealDark} size="small" />
          <TextLabel size={15} color={colors.tealDark}>
            One little moment
          </TextLabel>
        </View>
      ) : (
        <Button
          title="Try again"
          icon="refresh"
          color={colors.tealDark}
          onPress={onRetry}
        />
      )}
    </View>
  );
  if (!fullScreen) return card;
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {card}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sky },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    gap: 22,
  },
  mascot: { alignSelf: "center", position: "relative" },
  badge: {
    position: "absolute",
    right: -10,
    bottom: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: "white",
    backgroundColor: colors.sky,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { gap: 10 },
  center: { textAlign: "center" },
  loading: {
    minHeight: 58,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
});
