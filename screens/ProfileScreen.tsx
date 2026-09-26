import React, { useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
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
  SectionTitle,
  ProgressBar,
} from "../components/ui";
import { colors, fonts } from "../theme";
import { stickerArt } from "./GardenScreen";
import Picture from "../components/Picture";

const avatars = [
  { id: "bear", label: "Bhalu", emoji: "🧸", color: "#FFF0CB" },
  { id: "bird", label: "Little bird", emoji: "🐦", color: "#E3F3FC" },
  { id: "flower", label: "Sunny flower", emoji: "🌻", color: "#F8F0CF" },
  { id: "star", label: "Little star", emoji: "⭐", color: "#EDE7F8" },
];

export default function ProfileScreen() {
  const { progress, updateProgress, navigate } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(progress.name);
  const [saved, setSaved] = useState(false);
  const avatar =
    avatars.find((item) => item.id === progress.avatar) || avatars[0];
  const cards = [
    {
      icon: "star" as const,
      value: progress.stars,
      label: "happy stars",
      color: "#D6A13B",
      background: "#FFF3D7",
    },
    {
      icon: "checkmark-circle" as const,
      value: progress.completed.length,
      label: "adventures",
      color: colors.teal,
      background: colors.mint,
    },
    {
      icon: "leaf" as const,
      value: progress.stickers.length,
      label: "garden friends",
      color: "#7BA168",
      background: "#EDF3DF",
    },
  ];
  const categories = [
    {
      label: "Little lessons",
      emoji: "📚",
      route: "learn" as const,
      count: progress.completed.filter((id) => id.startsWith("lesson-")).length,
    },
    {
      label: "Drawing adventures",
      emoji: "✏️",
      route: "trace" as const,
      count: progress.completed.filter((id) => id.startsWith("trace-")).length,
    },
    {
      label: "Story moments",
      emoji: "📖",
      route: "stories" as const,
      count: progress.completed.filter((id) => id.startsWith("story-")).length,
    },
  ];
  const save = () => {
    if (!name.trim()) return;
    updateProgress({ name: name.trim().slice(0, 24) });
    setEditing(false);
    setSaved(true);
  };
  return (
    <Screen>
      <View style={styles.content}>
        <ScreenHeader
          title="My happy little world"
          subtitle="LITTLE EXPLORER"
          right={
            <Tap
              label="Grown-up settings"
              onPress={() => navigate("parents")}
              style={styles.settings}
            >
              <Icon name="settings-outline" size={23} color={colors.tealDark} />
            </Tap>
          }
        />
        <View style={styles.hero}>
          <View style={styles.spark1}>
            <Icon name="sparkles" size={24} color="#E7B251" />
          </View>
          <View style={styles.spark2}>
            <Icon name="leaf" size={23} color="#8DB77A" />
          </View>
          <View style={[styles.avatar, { backgroundColor: avatar.color }]}>
            {avatar.id === "bear" ? (
              <Mascot mood="happy" size={123} />
            ) : (
              <Picture value={avatar.emoji} size={87} />
            )}
          </View>
          <Tap
            onPress={() => {
              setName(progress.name);
              setEditing((value) => !value);
            }}
            label="Edit explorer name"
            style={styles.nameRow}
          >
            <TextLabel
              size={27}
              weight="black"
              style={{ textAlign: "center", flexShrink: 1 }}
            >
              {progress.name}
            </TextLabel>
            <Icon name="pencil" color={colors.tealDark} size={17} />
          </Tap>
          <View style={styles.badge}>
            <Icon name="compass" color={colors.tealDark} size={14} />
            <TextLabel size={12} weight="extra" color={colors.tealDark}>
              {progress.completed.length >= 10
                ? "Wonderful Word Explorer"
                : progress.completed.length >= 3
                  ? "Curious Little Explorer"
                  : "A Little Adventure Begins"}
            </TextLabel>
          </View>
          <View style={styles.stats}>
            {cards.map((card) => (
              <View key={card.label} style={styles.stat}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: card.background },
                  ]}
                >
                  <Icon name={card.icon} color={card.color} size={20} />
                </View>
                <TextLabel size={25} weight="black">
                  {card.value}
                </TextLabel>
                <TextLabel size={10} color={colors.muted}>
                  {card.label}
                </TextLabel>
              </View>
            ))}
          </View>
        </View>
        {editing && (
          <View style={styles.editCard}>
            <TextLabel size={17} weight="extra">
              Your explorer name
            </TextLabel>
            <TextInput
              value={name}
              onChangeText={setName}
              maxLength={24}
              placeholder="Little Explorer"
              accessibilityLabel="Explorer name"
              style={styles.input}
              onSubmitEditing={save}
              returnKeyType="done"
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button
                  title="Cancel"
                  secondary
                  icon="close"
                  onPress={() => setEditing(false)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  title="Save"
                  icon="checkmark"
                  onPress={save}
                  disabled={!name.trim()}
                />
              </View>
            </View>
          </View>
        )}
        <SpeechBubble
          text={
            saved
              ? `Hello, ${progress.name}! Ready for a little adventure?`
              : "Every little try is something to be proud of!"
          }
          mood="gentle"
          compact
        />
        <SectionTitle
          title="Pick your little picture"
          subtitle="Tap the one that feels like you."
        />
        <View style={styles.avatars}>
          {avatars.map((item) => (
            <Tap
              key={item.id}
              label={`Choose ${item.label} avatar`}
              onPress={() => updateProgress({ avatar: item.id })}
              style={[
                styles.avatarPick,
                {
                  backgroundColor: item.color,
                  borderColor:
                    progress.avatar === item.id ? colors.teal : "#FFFFFF",
                },
              ]}
            >
              <Picture value={item.emoji} size={48} />
              {progress.avatar === item.id && (
                <View style={styles.check}>
                  <Icon name="checkmark" size={11} color="#FFFFFF" />
                </View>
              )}
            </Tap>
          ))}
        </View>
        <SectionTitle title="Look how you’re growing" />
        <View style={styles.activityCard}>
          {categories.map((item, index) => (
            <Tap
              key={item.label}
              onPress={() => navigate(item.route)}
              label={`Explore ${item.label}`}
              style={[
                styles.activity,
                index < categories.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.line,
                },
              ]}
            >
              <View style={{ width: 34, alignItems: "center" }}>
                <Icon
                  name={
                    index === 0
                      ? "school-outline"
                      : index === 1
                        ? "pencil-outline"
                        : "book-outline"
                  }
                  size={27}
                  color={index === 1 ? colors.purple : colors.teal}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextLabel size={16} weight="extra">
                  {item.label}
                </TextLabel>
                <TextLabel size={12} color={colors.muted}>
                  {item.count
                    ? `${item.count} completed · Keep exploring`
                    : "Your first adventure is waiting"}
                </TextLabel>
              </View>
              <Icon name="chevron-forward" color={colors.muted} size={18} />
            </Tap>
          ))}
        </View>
        <Tap
          onPress={() => navigate("garden")}
          label="Open my sticker garden"
          style={styles.gardenCard}
        >
          <View style={{ flex: 1 }}>
            <TextLabel size={20} weight="extra">
              Your little garden
            </TextLabel>
            <TextLabel size={13} color={colors.muted} style={{ marginTop: 4 }}>
              {progress.stickers.length
                ? "All your lovely discoveries live here."
                : "A whole world waiting to bloom."}
            </TextLabel>
            <View style={styles.stickerPreview}>
              {progress.stickers.slice(0, 4).map((id) => (
                <Picture
                  key={id}
                  value={stickerArt[id]?.emoji || "🌱"}
                  size={32}
                />
              ))}
              {!progress.stickers.length && <Picture value="🌱" size={36} />}
            </View>
          </View>
          <Icon name="arrow-forward-circle" color={colors.teal} size={36} />
        </Tap>
        <Button
          title="A little break with Bhalu"
          secondary
          icon="moon-outline"
          onPress={() => navigate("sleep")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 24 },
  settings: {
    width: 46,
    height: 46,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  hero: {
    backgroundColor: "#EDF5E9",
    borderRadius: 30,
    paddingTop: 23,
    paddingBottom: 18,
    paddingHorizontal: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2EBD9",
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 43,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#FFFFFF",
    overflow: "hidden",
  },
  spark1: { position: "absolute", left: "18%", top: 36 },
  spark2: { position: "absolute", right: "18%", top: 72 },
  nameRow: {
    flexDirection: "row",
    gap: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 13,
  },
  badge: {
    backgroundColor: "#FFFFFFB8",
    borderRadius: 20,
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    marginTop: 7,
    paddingVertical: 6,
    paddingHorizontal: 11,
  },
  stats: {
    flexDirection: "row",
    width: "100%",
    marginTop: 23,
    backgroundColor: "#FFFFFFDA",
    borderRadius: 23,
    paddingVertical: 15,
  },
  stat: { flex: 1, alignItems: "center", gap: 1 },
  statIcon: {
    width: 35,
    height: 35,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  editCard: {
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 15,
  },
  input: {
    minHeight: 54,
    borderRadius: 17,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.line,
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.ink,
    paddingHorizontal: 16,
  },
  avatars: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -7,
  },
  avatarPick: {
    width: 65,
    height: 65,
    borderRadius: 23,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  check: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  activityCard: {
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 17,
  },
  activity: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
    gap: 12,
  },
  gardenCard: {
    flexDirection: "row",
    backgroundColor: "#EAF2DF",
    borderRadius: 26,
    padding: 21,
    alignItems: "center",
    gap: 14,
  },
  stickerPreview: { flexDirection: "row", gap: 5, marginTop: 10 },
});
