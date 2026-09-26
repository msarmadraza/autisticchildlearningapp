import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import {
  Screen,
  ScreenHeader,
  TextLabel,
  Tap,
  Button,
  Icon,
  Mascot,
  SpeechBubble,
} from "../components/ui";
import { useApp } from "../context/AppContext";
import Picture from "../components/Picture";

const words = [
  { urdu: "سلام", roman: "Salaam", english: "Hello", picture: "👋" },
  { urdu: "شکریہ", roman: "Shukriya", english: "Thank you", picture: "💛" },
  { urdu: "امی", roman: "Ammi", english: "Mum", picture: "🌷" },
  { urdu: "پانی", roman: "Paani", english: "Water", picture: "💧" },
];
export default function SpeakScreen() {
  const { complete, progress } = useApp();
  const [index, setIndex] = useState(0);
  const [practicing, setPracticing] = useState(false);
  const [practiced, setPracticed] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
      pulse.stopAnimation();
    },
    [],
  );
  useEffect(() => {
    if (!progress.motion) {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [progress.motion, pulse]);
  const practice = () => {
    if (practicing) return;
    setPracticing(true);
    setPracticed(false);
    if (progress.motion)
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.13,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1.13,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ]).start();
    timeout.current = setTimeout(() => {
      setPracticing(false);
      setPracticed(true);
    }, 2100);
  };
  const change = (n: number) => {
    if (timeout.current) clearTimeout(timeout.current);
    pulse.stopAnimation();
    pulse.setValue(1);
    setIndex(n);
    setPracticing(false);
    setPracticed(false);
  };
  const word = words[index];
  return (
    <Screen background="#FCFBFF">
      <View style={{ width: "100%", maxWidth: 650, alignSelf: "center" }}>
        <View style={{ marginBottom: 22 }}>
          <ScreenHeader
            title="Little voices, big joy"
            subtitle="Let’s try a happy word together"
          />
        </View>
        <View style={s.preview}>
          <Icon name="chatbubble-ellipses-outline" size={15} color="#9987B0" />
          <TextLabel size={11} color="#9987B0" weight="bold">
            CAPTION PRACTICE · MIC OFF
          </TextLabel>
        </View>
        <View style={s.wordCard}>
          <View style={s.sun}>
            <Picture value={word.picture} size={80} />
          </View>
          <TextLabel urdu size={49} color="#665080">
            {word.urdu}
          </TextLabel>
          <TextLabel size={25} weight="extra" color="#665080">
            {word.roman}
          </TextLabel>
          <TextLabel size={14} color="#9E90AC" style={{ marginTop: 4 }}>
            {word.english}
          </TextLabel>
        </View>
        <View style={{ marginTop: 16, marginBottom: 5 }}>
          <SpeechBubble
            mood={practiced ? "happy" : practicing ? "gentle" : "curious"}
            text={
              practicing
                ? `${word.roman}… your little voice’s turn!`
                : practiced
                  ? "It’s lovely practicing together! Try it with your grown-up."
                  : `I say “${word.roman}”. Shall we try it together?`
            }
          />
        </View>
        <View style={s.micArea}>
          <Animated.View style={[s.micHalo, { transform: [{ scale: pulse }] }]}>
            <Tap
              label="Start a speaking practice pause. Microphone is off."
              onPress={practice}
              style={s.mic}
            >
              <Icon
                name={practicing ? "chatbubble-ellipses" : "mic"}
                size={42}
                color="#FFF"
              />
            </Tap>
          </Animated.View>
          <TextLabel
            size={17}
            weight="extra"
            color="#8C70B0"
            style={{ marginTop: 13 }}
          >
            {practicing ? "Your turn to say it…" : "Tap, then say it!"}
          </TextLabel>
          <View style={s.soundDots}>
            {[11, 18, 27, 18, 11].map((height, n) => (
              <View
                key={n}
                style={{
                  height: practicing ? height : 5,
                  width: 5,
                  borderRadius: 4,
                  backgroundColor: practicing ? "#B79CCE" : "#DFD3EB",
                }}
              />
            ))}
          </View>
        </View>
        <TextLabel
          size={13}
          weight="extra"
          color="#807387"
          style={{ marginBottom: 12 }}
        >
          A few happy words
        </TextLabel>
        <View style={s.wordRow}>
          {words.map((w, n) => (
            <Tap
              key={w.roman}
              label={`Practice ${w.roman}, ${w.english}`}
              onPress={() => change(n)}
              style={[
                s.wordChoice,
                index === n && {
                  borderColor: "#AF96CB",
                  backgroundColor: "#F0E8FA",
                },
              ]}
            >
              <Picture value={w.picture} size={45} />
              <TextLabel
                size={11}
                color="#9886AB"
                weight="bold"
                style={{ marginTop: 5 }}
              >
                {w.roman}
              </TextLabel>
            </Tap>
          ))}
        </View>
        {practiced && (
          <View style={{ marginTop: 23 }}>
            <Button
              title="I practiced!"
              icon="star"
              color="#A28AC8"
              onPress={() =>
                complete(
                  `speak-${word.roman.toLowerCase()}`,
                  "My little voice",
                  2,
                )
              }
            />
          </View>
        )}
        <View style={s.parentNote}>
          <Icon name="heart-outline" size={18} color="#A898B2" />
          <TextLabel size={11} color="#A898B2" style={{ flex: 1 }}>
            Grown-up note: this is a caption demo. No sound is recorded or
            scored. Read the word aloud together.
          </TextLabel>
        </View>
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  preview: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    marginBottom: 18,
  },
  wordCard: {
    backgroundColor: "#F0EAF7",
    borderRadius: 30,
    padding: 20,
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFF",
  },
  sun: {
    width: 89,
    height: 79,
    borderRadius: 50,
    backgroundColor: "#FFFFFFAA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  friend: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 5,
  },
  micArea: { alignItems: "center", paddingVertical: 12 },
  micHalo: {
    height: 113,
    width: 113,
    borderRadius: 70,
    backgroundColor: "#EAE0F5",
    alignItems: "center",
    justifyContent: "center",
  },
  mic: {
    height: 86,
    width: 86,
    borderRadius: 48,
    backgroundColor: "#A187C6",
    borderBottomWidth: 5,
    borderColor: "#8B6DAE",
    justifyContent: "center",
    alignItems: "center",
  },
  soundDots: {
    height: 30,
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    marginTop: 7,
  },
  wordRow: { flexDirection: "row", gap: 8 },
  wordChoice: {
    flex: 1,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#EAE3EF",
    borderRadius: 19,
    paddingVertical: 13,
    alignItems: "center",
  },
  parentNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 26,
    paddingHorizontal: 3,
    marginBottom: 8,
  },
});
