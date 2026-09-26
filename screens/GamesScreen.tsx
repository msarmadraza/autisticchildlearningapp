import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Screen,
  ScreenHeader,
  TextLabel,
  Tap,
  Icon,
  Mascot,
  SectionTitle,
} from "../components/ui";
import { useApp } from "../context/AppContext";
import Picture from "../components/Picture";

const balloonPreview = [
  { letter: "ا", color: "#F5B52E", rotate: "-7deg", lift: 10 },
  { letter: "ب", color: "#EF5F7B", rotate: "5deg", lift: 33 },
  { letter: "پ", color: "#7767D9", rotate: "-3deg", lift: 4 },
] as const;

const letterMatchPreview = [
  {
    letter: "ا",
    image: require("../assets/letter-match/objects/pomegranate.png"),
    tint: "#FFF3E8",
  },
  {
    letter: "ب",
    image: require("../assets/letter-match/objects/cat.png"),
    tint: "#EEF8FF",
  },
  {
    letter: "پ",
    image: require("../assets/letter-match/objects/kite.png"),
    tint: "#F3F0FF",
  },
] as const;

export default function GamesScreen() {
  const { navigate, progress } = useApp();
  return (
    <Screen>
      <View>
        <View style={{ marginBottom: 22 }}>
          <ScreenHeader
            title="A little playtime"
            subtitle="So much fun. A little learning, too."
          />
        </View>
        <LinearGradient colors={["#FFF0D5", "#FFE9D8"]} style={s.hero}>
          <View style={{ flex: 1 }}>
            <TextLabel size={11} weight="extra" color="#C79540">
              PLAY, WONDER, GROW
            </TextLabel>
            <TextLabel
              size={26}
              weight="black"
              color="#745C3D"
              style={{ marginTop: 7 }}
            >
              Ready, little{"\n"}superstar?
            </TextLabel>
            <View style={s.tag}>
              <Icon name="heart" size={13} color="#D68D67" />
              <TextLabel size={12} color="#AA7F59">
                Play at your own pace
              </TextLabel>
            </View>
          </View>
          <Mascot mood="happy" size={132} />
        </LinearGradient>
        <View style={{ marginBottom: 17 }}>
          <SectionTitle
            title="Pick your play"
            subtitle="Big buttons. Happy discoveries."
          />
        </View>
        <Tap
          label="Play Urdu Balloon Pop"
          onPress={() => navigate("balloonPop")}
          style={[s.featuredCard, { shadowColor: "#3E88A0" }]}
        >
          <LinearGradient
            colors={["#DCF7FF", "#FFF0C9"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.gameTop}>
            <View style={[s.pill, { backgroundColor: "#FFFFFFD9" }]}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Icon name="balloon" size={14} color="#2386A6" />
                <TextLabel size={10} weight="extra" color="#2386A6">
                  FIND THE URDU LETTER
                </TextLabel>
              </View>
            </View>
            {progress.completed.includes("game-balloon-pop") && (
              <Icon name="checkmark-circle" size={24} color="#53AD7B" />
            )}
          </View>
          <View style={[s.featureArt, s.balloonFeatureArt]}>
            <Image
              source={require("../assets/balloon-pop/sky-playground-background.png")}
              resizeMode="cover"
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              pointerEvents="none"
              colors={["#FFFFFF00", "#235A7130"]}
              style={StyleSheet.absoluteFill}
            />
            <View pointerEvents="none" style={s.balloonPreviewRow}>
              {balloonPreview.map((item) => (
                <View
                  key={item.letter}
                  style={{
                    alignItems: "center",
                    marginTop: item.lift,
                    transform: [{ rotate: item.rotate }],
                  }}
                >
                  <View
                    style={[s.cardBalloon, { backgroundColor: item.color }]}
                  >
                    <View style={s.cardBalloonShine} />
                    <TextLabel urdu size={36} color="#FFFFFF">
                      {item.letter}
                    </TextLabel>
                  </View>
                  <View
                    style={[s.cardBalloonKnot, { borderTopColor: item.color }]}
                  />
                  <View style={s.cardBalloonString} />
                </View>
              ))}
            </View>
          </View>
          <View style={s.gameBottom}>
            <View style={{ flex: 1 }}>
              <TextLabel urdu size={27} color="#255B72">
                حرفوں کے غبارے
              </TextLabel>
              <TextLabel size={13} color="#648493" weight="bold">
                Find the letter. Pop the balloon.
              </TextLabel>
            </View>
            <View style={[s.play, { backgroundColor: "#F0A92F" }]}>
              <Icon name="play" size={25} color="#FFF" />
            </View>
          </View>
        </Tap>
        <Tap
          label="Play Find the Missing Letter"
          onPress={() => navigate("jorTor")}
          style={[s.featuredCard, { shadowColor: "#6F66A5" }]}
        >
          <LinearGradient
            colors={["#E7F9FF", "#F5EEFF", "#FFF7DF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.gameTop}>
            <View style={[s.pill, { backgroundColor: "#FFFFFFD9" }]}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Icon name="search" size={14} color="#7052AB" />
                <TextLabel size={10} weight="extra" color="#7052AB">
                  FIND THE MISSING LETTER
                </TextLabel>
              </View>
            </View>
            {progress.completed.includes("game-jor-tor") && (
              <Icon name="checkmark-circle" size={24} color="#53AD7B" />
            )}
          </View>
          <View style={[s.featureArt, s.missingFeatureArt]}>
            <View style={s.missingPicturePod}>
              <Picture value="letter-art:18" size={82} />
            </View>
            <View style={s.missingPreviewRight}>
              <View style={s.missingWordRow}>
                {["س", "؟", "ب"].map((letter, index) => (
                  <View
                    key={`${letter}-${index}`}
                    style={[
                      s.missingWordTile,
                      index === 1 && s.missingWordBlank,
                    ]}
                  >
                    <TextLabel
                      urdu
                      size={27}
                      color={index === 1 ? "#8B70C6" : "#4D4072"}
                    >
                      {letter}
                    </TextLabel>
                  </View>
                ))}
              </View>
              <View style={s.missingChoices}>
                {["ش", "ی", "ن"].map((letter, index) => (
                  <View
                    key={letter}
                    style={[
                      s.missingChoice,
                      {
                        backgroundColor: ["#F6B845", "#59BE8B", "#9676D8"][
                          index
                        ],
                      },
                    ]}
                  >
                    <TextLabel urdu size={22} color="#FFFFFF">
                      {letter}
                    </TextLabel>
                  </View>
                ))}
              </View>
            </View>
            <View style={s.missingSparkle}>
              <Icon name="sparkles" size={23} color="#F1B538" />
            </View>
          </View>
          <View style={s.gameBottom}>
            <View style={{ flex: 1 }}>
              <TextLabel urdu size={27} color="#594483">
                حرف ڈھونڈو
              </TextLabel>
              <TextLabel size={13} color="#7A6E94" weight="bold">
                Find the missing Urdu letter.
              </TextLabel>
            </View>
            <View style={[s.play, { backgroundColor: "#8061C6" }]}>
              <Icon name="play" size={25} color="#FFF" />
            </View>
          </View>
        </Tap>
        <Tap
          label="Play Urdu Letter Match"
          onPress={() => navigate("letterMatch")}
          style={[s.featuredCard, { shadowColor: "#6F66A5" }]}
        >
          <LinearGradient
            colors={["#F3EFFF", "#EAF9F4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.gameTop}>
            <View style={[s.pill, { backgroundColor: "#FFFFFFD9" }]}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Icon name="git-compare-outline" size={14} color="#6856A5" />
                <TextLabel size={10} weight="extra" color="#6856A5">
                  MATCH URDU LETTERS
                </TextLabel>
              </View>
            </View>
            {progress.completed.includes("game-letter-match") && (
              <Icon name="checkmark-circle" size={24} color="#53AD7B" />
            )}
          </View>
          <View style={[s.featureArt, s.letterMatchFeatureArt]}>
            <View style={s.letterMatchStack}>
              {letterMatchPreview.map((item, index) => (
                <View
                  key={item.letter}
                  style={[s.letterMatchRow, index === 1 && { marginLeft: 22 }]}
                >
                  <View style={s.letterMatchLetter}>
                    <TextLabel urdu size={30} color="#5B478E">
                      {item.letter}
                    </TextLabel>
                  </View>
                  <View style={s.letterMatchLink}>
                    <View style={s.letterMatchLinkDot} />
                    <View style={s.letterMatchLinkLine} />
                    <View style={s.letterMatchLinkDot} />
                  </View>
                  <View
                    style={[
                      s.letterMatchObject,
                      { backgroundColor: item.tint },
                    ]}
                  >
                    <Image
                      source={item.image}
                      resizeMode="contain"
                      style={s.letterMatchImage}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View style={s.gameBottom}>
            <View style={{ flex: 1 }}>
              <TextLabel urdu size={27} color="#54417F">
                حرف ملاؤ
              </TextLabel>
              <TextLabel size={13} color="#7B7196" weight="bold">
                Urdu Letter Match · Pair each letter with its picture.
              </TextLabel>
            </View>
            <View style={[s.play, { backgroundColor: "#765FC3" }]}>
              <Icon name="play" size={25} color="#FFF" />
            </View>
          </View>
        </Tap>
        <Tap
          label="Play Picture Pals"
          onPress={() => navigate("game", { type: "match" })}
          style={[s.gameCard, { backgroundColor: "#E4F3E9" }]}
        >
          <View style={s.gameTop}>
            <View style={s.pill}>
              <TextLabel size={10} weight="extra" color="#5C977C">
                LOOK & MATCH
              </TextLabel>
            </View>
            {progress.completed.includes("game-match") && (
              <Icon name="checkmark-circle" size={22} color="#56AA8B" />
            )}
          </View>
          <View style={s.matchArt}>
            <View style={[s.smallCard, { transform: [{ rotate: "-12deg" }] }]}>
              <Picture value="🍎" size={74} />
            </View>
            <View style={s.dashedLine}>
              <Icon name="heart" size={18} color="#75B795" />
            </View>
            <View style={[s.smallCard, { transform: [{ rotate: "10deg" }] }]}>
              <Picture value="🍎" size={74} />
              <View style={s.star}>
                <Icon name="star" size={24} color="#F4C355" />
              </View>
            </View>
          </View>
          <View style={s.gameBottom}>
            <View style={{ flex: 1 }}>
              <TextLabel size={25} weight="black" color="#3C675A">
                Picture pals
              </TextLabel>
              <TextLabel size={14} color="#719085" style={{ marginTop: 3 }}>
                Find the picture’s little twin.
              </TextLabel>
            </View>
            <View style={[s.play, { backgroundColor: "#67AD8D" }]}>
              <Icon name="play" size={25} color="#FFF" />
            </View>
          </View>
        </Tap>
        <Tap
          label="Play Peekaboo Pairs"
          onPress={() => navigate("game", { type: "memory" })}
          style={[s.gameCard, { backgroundColor: "#EEE8FA" }]}
        >
          <View style={s.gameTop}>
            <View style={s.pill}>
              <TextLabel size={10} weight="extra" color="#8C74B6">
                PEEK & REMEMBER
              </TextLabel>
            </View>
            {progress.completed.includes("game-memory") && (
              <Icon name="checkmark-circle" size={22} color="#9B7DCA" />
            )}
          </View>
          <View style={s.matchArt}>
            <View style={[s.smallCard, { transform: [{ rotate: "-10deg" }] }]}>
              <Picture value="🐰" size={74} />
            </View>
            <View
              style={[
                s.smallCard,
                {
                  backgroundColor: "#B29DD6",
                  transform: [{ rotate: "6deg" }],
                  marginLeft: -12,
                },
              ]}
            >
              <Icon name="paw" size={43} color="#EDE2FF" />
            </View>
            <View
              style={[
                s.smallCard,
                { transform: [{ rotate: "16deg" }], marginLeft: -12 },
              ]}
            >
              <Picture value="🐰" size={74} />
            </View>
          </View>
          <View style={s.gameBottom}>
            <View style={{ flex: 1 }}>
              <TextLabel size={25} weight="black" color="#705A94">
                Peekaboo pairs
              </TextLabel>
              <TextLabel size={14} color="#9683AC" style={{ marginTop: 3 }}>
                Who’s hiding? Find two friends!
              </TextLabel>
            </View>
            <View style={[s.play, { backgroundColor: "#A189C9" }]}>
              <Icon name="play" size={25} color="#FFF" />
            </View>
          </View>
        </Tap>
        <View style={s.gentle}>
          <Icon name="infinite" size={21} color="#89A69D" />
          <TextLabel size={12} color="#879A92">
            No timers. No losing. Just learning.
          </TextLabel>
        </View>
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  hero: {
    borderRadius: 28,
    padding: 21,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 27,
  },
  tag: { flexDirection: "row", gap: 5, alignItems: "center", marginTop: 12 },
  gameCard: {
    borderRadius: 29,
    padding: 21,
    marginBottom: 17,
    borderWidth: 2,
    borderColor: "#FFF",
    shadowColor: "#839887",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  featuredCard: {
    overflow: "hidden",
    borderRadius: 30,
    padding: 18,
    marginBottom: 17,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#477587",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 4,
  },
  featureArt: {
    height: 205,
    marginTop: 12,
    marginHorizontal: -6,
    borderRadius: 23,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  balloonFeatureArt: {
    justifyContent: "center",
    alignItems: "stretch",
  },
  letterMatchFeatureArt: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFEFB",
  },
  letterMatchStack: {
    width: "82%",
    gap: 8,
  },
  letterMatchRow: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  letterMatchObject: {
    width: 62,
    height: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  letterMatchImage: { width: 47, height: 47 },
  letterMatchLink: {
    width: 74,
    flexDirection: "row",
    alignItems: "center",
  },
  letterMatchLinkDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#8A76CB",
  },
  letterMatchLinkLine: {
    flex: 1,
    height: 3,
    backgroundColor: "#B7A9E2",
  },
  letterMatchLetter: {
    width: 62,
    height: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6F3FF",
    borderWidth: 2,
    borderColor: "#E3DCF7",
  },
  missingFeatureArt: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
    paddingHorizontal: 22,
    backgroundColor: "#F8FCFF",
  },
  missingPicturePod: {
    width: 118,
    height: 118,
    borderRadius: 39,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF0F5",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#7E668C",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  missingPreviewRight: { alignItems: "center", gap: 14 },
  missingWordRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 7,
  },
  missingWordTile: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2EDFF",
    borderWidth: 2,
    borderColor: "#DDD3F4",
  },
  missingWordBlank: {
    backgroundColor: "#FFFFFFA8",
    borderColor: "#9B7FD2",
    borderStyle: "dashed",
  },
  missingChoices: { flexDirection: "row", gap: 10 },
  missingChoice: {
    width: 46,
    height: 46,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFFB8",
    shadowColor: "#4C526D",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  missingSparkle: { position: "absolute", top: 18, right: 22 },
  balloonPreviewRow: {
    position: "absolute",
    left: 22,
    right: 22,
    top: 13,
    bottom: 4,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "flex-start",
  },
  cardBalloon: {
    width: 68,
    height: 79,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#FFFFFFB8",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#244F62",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 4,
  },
  cardBalloonShine: {
    position: "absolute",
    width: 12,
    height: 25,
    borderRadius: 12,
    backgroundColor: "#FFFFFF9E",
    left: 12,
    top: 11,
    transform: [{ rotate: "24deg" }],
  },
  cardBalloonKnot: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 11,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: -1,
  },
  cardBalloonString: {
    width: 2,
    height: 39,
    borderRadius: 2,
    backgroundColor: "#486A7185",
  },
  gameTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pill: {
    backgroundColor: "#FFFFFF9A",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  matchArt: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 124,
  },
  smallCard: {
    width: 83,
    height: 92,
    borderRadius: 20,
    backgroundColor: "#FFFFFFE6",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFF",
    shadowColor: "#806F54",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  gameEmoji: { fontSize: 49 },
  dashedLine: { width: 65, alignItems: "center" },
  star: { position: "absolute", bottom: -8, right: -7 },
  gameBottom: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  play: {
    height: 57,
    width: 57,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 3,
    borderBottomWidth: 4,
    borderColor: "#00000012",
  },
  gentle: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginVertical: 18,
  },
});
