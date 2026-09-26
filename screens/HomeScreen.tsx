import React, { useState } from "react";
import { Image, ImageBackground, StyleSheet, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Button, Icon, Mascot, Screen, Tap, TextLabel } from "../components/ui";
import { useApp } from "../context/AppContext";
import { colors } from "../theme";
import { RouteName } from "../context/types";

const banners = [
  { title: "Learn", subtitle: "Fun lessons to\nbuild Urdu words.", route: "learn" as RouteName, tint: "#F4F9E7", ink: "#328B22", image: require("../assets/review-v2/mascots/learn-reading.png"), icon: require("../assets/review-v2/graphics/learn-tile.png") },
  { title: "Trace & Write", subtitle: "Trace letters and\nwrite with confidence.", route: "trace" as RouteName, tint: "#F6EEFF", ink: "#7026E9", image: require("../assets/review-v2/mascots/trace-pencil.png"), icon: require("../assets/review-v2/graphics/trace-pencil.png") },
  { title: "Games", subtitle: "Play games and\nlearn happily.", route: "games" as RouteName, tint: "#FFF4E5", ink: "#F16C18", image: require("../assets/review-v2/mascots/games-goggles.png"), icon: require("../assets/review-v2/graphics/games-controller.png") },
  { title: "Stories & Poems", subtitle: "Read, listen and\nenjoy Urdu rhymes.", route: "stories" as RouteName, tint: "#EDF6FF", ink: "#1459D6", image: require("../assets/review-v2/mascots/stories-book.png"), icon: require("../assets/review-v2/graphics/stories-book.png") },
];

export default function HomeScreen() {
  const { navigate, progress } = useApp();
  const { width } = useWindowDimensions();
  const compact = width < 390;
  const [celebrate, setCelebrate] = useState(false);

  const startLesson = () => {
    setCelebrate(true);
    setTimeout(() => setCelebrate(false), 900);
    navigate("lesson", { category: "alphabets" });
  };

  return (
    <Screen background="#FFFFFF">
      <View style={s.welcomeRow}>
        <View style={{ flex: 1 }}>
          <TextLabel size={13} color={colors.purple} weight="black" style={{ letterSpacing: 1.1 }}>
            ASSALAM-O-ALAIKUM 👋
          </TextLabel>
          <TextLabel size={compact ? 26 : 30} color={colors.navy} weight="black">
            Ready to learn, {progress.name}?
          </TextLabel>
        </View>
        <Tap label="Open profile" onPress={() => navigate("profile")} style={s.profileButton}>
          <Mascot size={58} animated={false} />
        </Tap>
      </View>

      <View style={s.languagePill}>
        <TextLabel urdu size={18} color={colors.coral}>اردو</TextLabel>
        <View style={s.pillDivider} />
        <TextLabel size={14} color={colors.purple} weight="extra">English</TextLabel>
      </View>

      <ImageBackground
        source={require("../assets/review-v2/scenes/garden-background.png")}
        imageStyle={s.heroImage}
        style={s.hero}
      >
        <LinearGradient colors={["#FFFFFFF7", "#FFFFFF38", "#FFFFFF00"]} style={StyleSheet.absoluteFill} />
        <View style={s.heroCopy}>
          <View style={s.heroBadge}>
            <Icon name="sparkles" size={14} color={colors.yellow} />
            <TextLabel size={11} color={colors.navy} weight="extra">TODAY'S ADVENTURE</TextLabel>
          </View>
          <TextLabel size={compact ? 25 : 30} color={colors.navy} weight="black" style={{ lineHeight: 34 }}>
            Let’s learn Urdu
          </TextLabel>
          <TextLabel size={13} color={colors.navy} weight="semibold" style={{ maxWidth: 190 }}>
            One tiny step, one big smile.
          </TextLabel>
          <Tap label="Start today's lesson" onPress={startLesson} style={s.heroButton}>
            <TextLabel size={14} color="#fff" weight="extra">Start learning</TextLabel>
            <Icon name="arrow-forward" size={18} color="#fff" />
          </Tap>
        </View>
        <View style={s.heroMascot}>
          <Mascot mood={celebrate ? "celebrating" : "happy"} size={compact ? 155 : 184} />
        </View>
      </ImageBackground>

      <View style={s.progressCard}>
        <View style={{ flex: 1 }}>
          <View style={s.progressTitleRow}>
            <TextLabel size={18} color="#fff" weight="black">Level 1</TextLabel>
            <TextLabel size={13} color="#EDE7FF" weight="semibold">Little Learner</TextLabel>
            <TextLabel size={13} color="#fff" weight="black" style={{ marginLeft: "auto" }}>{progress.stars} ★</TextLabel>
          </View>
          <View style={s.progressTrack}><View style={s.progressFill} /></View>
          <View style={s.progressMeta}>
            <TextLabel size={11} color="#EDE7FF" weight="semibold">3 tiny steps today</TextLabel>
            <TextLabel size={12} color="#fff" weight="black">60%</TextLabel>
          </View>
        </View>
        <Image source={require("../assets/review-v2/graphics/star-trophy.png")} style={s.trophy} resizeMode="contain" />
      </View>

      <View style={s.sectionHeading}>
        <View>
          <TextLabel size={22} color={colors.navy} weight="black">Pick a happy path</TextLabel>
          <TextLabel size={12} color={colors.muted} weight="semibold">Four playful ways to learn today</TextLabel>
        </View>
        <Mascot mood="curious" size={58} />
      </View>

      <View style={{ gap: 13 }}>
        {banners.map((item) => (
          <Tap key={item.title} label={item.title} onPress={() => navigate(item.route)} style={[s.banner, { backgroundColor: item.tint }]}>
            <View style={s.bannerIcon}>
              <Image source={item.icon} style={s.bannerIconImage} resizeMode="contain" />
            </View>
            <View style={s.bannerCopy}>
              <TextLabel size={compact ? 19 : 21} color={item.ink} weight="black">{item.title}</TextLabel>
              <TextLabel size={compact ? 12 : 13} color={colors.navy} weight="semibold">{item.subtitle}</TextLabel>
            </View>
            <View style={[s.bannerMascotFrame, { backgroundColor: item.tint }]}>
              <Image source={item.image} style={s.bannerMascot} resizeMode="contain" />
            </View>
            <View style={s.bannerArrow}><Icon name="arrow-forward" size={22} color="#fff" /></View>
          </Tap>
        ))}
      </View>

      <Button title="Start a tiny lesson" icon="play" color={colors.purple} onPress={startLesson} />
    </Screen>
  );
}

const s = StyleSheet.create({
  welcomeRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  profileButton: { width: 58, height: 58, borderRadius: 20, backgroundColor: "#FFF4D5", overflow: "hidden", alignItems: "center", justifyContent: "flex-end" },
  languagePill: { alignSelf: "flex-end", flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 17, height: 43, borderRadius: 24, borderWidth: 1.5, borderColor: "#F0D9F4", marginTop: -9 },
  pillDivider: { height: 21, width: 1, backgroundColor: "#D6CDE9" },
  hero: { height: 205, borderRadius: 27, overflow: "hidden", marginTop: -2 },
  heroImage: { borderRadius: 27 },
  heroCopy: { padding: 17, zIndex: 2 },
  heroBadge: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, backgroundColor: "#FFFFFFD9", marginBottom: 7 },
  heroButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 15, backgroundColor: colors.purple, marginTop: 13, shadowColor: "#4E1CB4", shadowOpacity: .25, shadowRadius: 5, elevation: 3 },
  heroMascot: { position: "absolute", right: -7, bottom: -4 },
  progressCard: { backgroundColor: colors.purple, borderRadius: 23, paddingHorizontal: 16, paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 10, shadowColor: colors.purple, shadowOpacity: .23, shadowRadius: 8, elevation: 4 },
  progressTitleRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  progressTrack: { height: 12, backgroundColor: "#FFFFFF55", borderRadius: 10, overflow: "hidden", marginTop: 8 },
  progressFill: { height: "100%", width: "60%", backgroundColor: colors.yellow, borderRadius: 10 },
  progressMeta: { flexDirection: "row", justifyContent: "space-between", marginTop: 5 },
  trophy: { width: 62, height: 62 },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: -5 },
  banner: { minHeight: 122, borderRadius: 24, padding: 10, flexDirection: "row", alignItems: "center", overflow: "hidden", borderWidth: 1.5, borderColor: "#FFFFFF", shadowColor: "#6A6484", shadowOpacity: .1, shadowRadius: 7, elevation: 2 },
  bannerIcon: { width: 63, height: 63, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFFB8" },
  bannerIconImage: { width: 55, height: 55 },
  bannerCopy: { flex: 1, minWidth: 0, paddingLeft: 9, zIndex: 2 },
  bannerMascotFrame: { width: 117, height: 116, alignSelf: "flex-end", justifyContent: "flex-end", overflow: "hidden", borderBottomLeftRadius: 25, borderBottomRightRadius: 25, marginLeft: -12 },
  bannerMascot: { width: 125, height: 125, marginLeft: -3, marginBottom: -8 },
  bannerArrow: { width: 44, height: 44, borderRadius: 23, backgroundColor: colors.navy, justifyContent: "center", alignItems: "center", marginLeft: -3 },
});
