import React from "react";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "../context/AppContext";
import { categories } from "../data/learning";
import { Icon, Mascot, Screen, Tap, TextLabel } from "../components/ui";
import { colors } from "../theme";

const art: Record<string, number> = {
  alphabets: require("../assets/user-art/cutouts/alphabet-easel-cutout.png"),
  numbers: require("../assets/user-art/cutouts/numbers-board-cutout.png"),
  words: require("../assets/user-art/cutouts/apple-word-cutout.png"),
  colors: require("../assets/user-art/cutouts/colors-palette-cutout.png"),
  body: require("../assets/user-art/cutouts/body-parts-cutout.png"),
  days: require("../assets/user-art/cutouts/days-cutout.png"),
  months: require("../assets/user-art/cutouts/months-cutout.png"),
  animals: require("../assets/user-art/cutouts/bird-cutout.png"),
};

export default function LearnScreen() {
  const { navigate, progress } = useApp();
  const { width } = useWindowDimensions();
  const columns = width > 900 ? 4 : width > 580 ? 3 : 2;
  return (
    <View style={s.root}>
      <LinearGradient
        pointerEvents="none"
        colors={["#FBF8FF", "#F2FAFF", "#FFF9EC"]}
        locations={[0, 0.56, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <Screen background="transparent">
        <View style={s.header}>
          <View>
            <TextLabel size={13} color={colors.purple} weight="black">
              HELLO 👋
            </TextLabel>
            <TextLabel size={29} color={colors.purple} weight="black">
              Little Learner
            </TextLabel>
          </View>
          <Tap
            label="Open settings"
            onPress={() => navigate("parents")}
            style={s.settings}
          >
            <Icon name="settings" color={colors.purple} size={25} />
          </Tap>
        </View>

        <View style={s.titleRow}>
          <View style={{ flex: 1 }}>
            <TextLabel size={29} color={colors.purple} weight="black">
              Choose a lesson
            </TextLabel>
            <TextLabel
              size={14}
              color={colors.muted}
              weight="semibold"
              style={{ marginTop: 2 }}
            >
              Pick a picture and Bhalu will guide you.
            </TextLabel>
          </View>
          <Mascot mood="curious" size={74} />
        </View>

        <View style={s.grid}>
          {categories.map((category) => {
            const done = progress.completed.includes(`lesson-${category.id}`);
            return (
              <Tap
                key={category.id}
                label={`Explore ${category.title}. ${category.description}`}
                onPress={() => navigate("lesson", { category: category.id })}
                style={[
                  s.card,
                  {
                    width: `${100 / columns - 2.1}%`,
                    backgroundColor: category.color,
                    borderColor: `${category.ink}20`,
                  },
                ]}
              >
                <View style={s.cardTop}>
                  <View style={[s.spark, { backgroundColor: category.ink }]} />
                  <View
                    style={[
                      s.statePill,
                      {
                        backgroundColor: done
                          ? "#FFFFFFD9"
                          : `${category.ink}12`,
                      },
                    ]}
                  >
                    <TextLabel size={12} color={category.ink} weight="extra">
                      {done ? "Done" : "Start"}
                    </TextLabel>
                    <Icon
                      name={done ? "checkmark-circle" : "arrow-forward-circle"}
                      size={20}
                      color={category.ink}
                    />
                  </View>
                </View>
                <View style={s.artFrame}>
                  <Image
                    source={art[category.id]}
                    style={s.art}
                    resizeMode="contain"
                  />
                </View>
                <TextLabel
                  size={16}
                  color={colors.navy}
                  weight="black"
                  style={{ textAlign: "center" }}
                >
                  {category.title}
                </TextLabel>
                <TextLabel
                  urdu
                  size={20}
                  color={category.ink}
                  style={{ textAlign: "center", marginTop: 1 }}
                >
                  {category.urdu}
                </TextLabel>
                <TextLabel
                  size={13}
                  color={colors.muted}
                  weight="semibold"
                  style={s.description}
                >
                  {category.description}
                </TextLabel>
              </Tap>
            );
          })}
        </View>

        <View style={s.footer}>
          <Icon name="heart" color={colors.coral} size={16} />
          <TextLabel size={13} color={colors.muted} weight="semibold">
            Eight little worlds, one friendly guide.
          </TextLabel>
        </View>
      </Screen>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settings: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E9DDFB",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFFE8",
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 7,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  card: {
    minHeight: 276,
    borderRadius: 25,
    padding: 12,
    borderWidth: 2,
    shadowColor: "#5D5880",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  spark: { width: 9, height: 9, borderRadius: 5, opacity: 0.85 },
  statePill: {
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  artFrame: {
    height: 146,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  art: { width: "100%", height: "100%", marginTop: 1 },
  description: { textAlign: "center", marginTop: 3, minHeight: 36 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 4,
  },
});
