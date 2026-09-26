import React, { useEffect, useRef, useState } from "react";
import { Animated, View, StyleSheet } from "react-native";
import { useApp } from "../context/AppContext";
import { Screen, TextLabel, Tap, Icon, Mascot, Button } from "../components/ui";
import { colors } from "../theme";

export default function SleepScreen() {
  const { navigate, progress } = useApp();
  const [hug, setHug] = useState(false);
  const [hugCount, setHugCount] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState(0);
  const [rounds, setRounds] = useState(0);
  const breathe = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!breathing) {
      breathe.setValue(1);
      setPhase(0);
      return;
    }
    let count = 0;
    const interval = setInterval(() => {
      count += 1;
      setPhase(count % 2);
      setRounds(Math.floor(count / 2));
      if (count >= 6) {
        setBreathing(false);
        setHug(true);
      }
    }, 3000);
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: progress.motion ? 1.12 : 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => {
      clearInterval(interval);
      animation.stop();
    };
  }, [breathing, progress.motion]);
  return (
    <Screen background="#F4F2FA">
      <View style={styles.content}>
        <View style={styles.top}>
          <Tap
            label="Go home"
            onPress={() => navigate("home")}
            style={styles.home}
          >
            <Icon name="home-outline" size={22} color="#75648E" />
          </Tap>
          <View style={styles.goodnight}>
            <Icon name="moon" color="#AE92CB" size={15} />
            <TextLabel size={11} weight="extra" color="#9180A4">
              A COSY LITTLE PAUSE
            </TextLabel>
          </View>
        </View>
        <View style={styles.night}>
          {[
            { x: 12, y: 49, size: 17 },
            { x: 29, y: 25, size: 10 },
            { x: 79, y: 76, size: 17 },
            { x: 88, y: 141, size: 9 },
            { x: 19, y: 173, size: 10 },
            { x: 65, y: 26, size: 11 },
            { x: 9, y: 109, size: 7 },
          ].map((star, i) => (
            <TextLabel
              key={i}
              size={star.size}
              color="#F6DAAA"
              style={{ position: "absolute", left: `${star.x}%`, top: star.y }}
            >
              ✦
            </TextLabel>
          ))}
          <View style={styles.moon}>
            <Icon name="moon" color="#F9DCA4" size={59} />
          </View>
          <View style={styles.hill} />
          <Animated.View
            style={{
              transform: [{ scale: breathe }],
              alignItems: "center",
              justifyContent: "center",
              position: "absolute",
              bottom: 19,
            }}
          >
            <View style={styles.glow} />
            <Mascot mood={hug ? "gentle" : "sleepy"} size={237} />
          </Animated.View>
          <View style={styles.cloud} />
          <View
            style={[
              styles.cloud,
              {
                right: -17,
                left: undefined,
                bottom: 14,
                width: 144,
                height: 44,
                backgroundColor: "#D8D3E8",
              },
            ]}
          />
        </View>
        <View style={styles.heading}>
          <TextLabel urdu size={35} color="#75628D">
            پھر ملیں گے!
          </TextLabel>
          <TextLabel
            size={30}
            weight="black"
            color="#57466B"
            style={{ textAlign: "center" }}
          >
            {hug
              ? [
                  "A big, cosy bear hug.",
                  "One more little cuddle.",
                  "A warm hug, just for you.",
                ][hugCount % 3]
              : "Little minds need little rests."}
          </TextLabel>
          <TextLabel
            size={16}
            color="#95889F"
            style={{ textAlign: "center", lineHeight: 25, marginTop: 12 }}
          >
            {hug
              ? "Your garden and your stars will be right here. See you for another lovely adventure."
              : "Stretch your paws, cuddle up, and take a little break with Bhalu."}
          </TextLabel>
        </View>
        <View style={styles.breatheCard}>
          <View style={styles.breatheIcon}>
            <Icon
              name={breathing ? "cloud" : "leaf-outline"}
              color="#9A83B4"
              size={25}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextLabel size={18} weight="extra" color="#645170">
              {breathing
                ? phase === 0
                  ? "Smell a little flower…"
                  : "Blow a little cloud…"
                : rounds >= 3
                  ? "Soft and slow. Lovely."
                  : "A soft breath together"}
            </TextLabel>
            <TextLabel size={12} color="#95889F" style={{ marginTop: 3 }}>
              {breathing
                ? "No rush. Follow the gentle bear."
                : "Just a little moment to feel cosy."}
            </TextLabel>
          </View>
          <Tap
            label={
              breathing ? "Stop breathing exercise" : "Start gentle breathing"
            }
            onPress={() => {
              setRounds(0);
              setBreathing((value) => !value);
            }}
            style={styles.breathePlay}
          >
            <Icon
              name={breathing ? "pause" : "play"}
              size={21}
              color="#8A72A5"
            />
          </Tap>
        </View>
        <Button
          title={hug ? "Another little hug" : "Goodnight hug"}
          icon="heart-outline"
          color="#A48ABC"
          onPress={() => {
            if (hug) setHugCount((value) => value + 1);
            setHug(true);
          }}
        />
        <Button
          title="Back to my little world"
          secondary
          icon="home-outline"
          onPress={() => navigate("home")}
        />
        <TextLabel
          size={12}
          color="#A297AC"
          style={{ textAlign: "center", lineHeight: 19 }}
        >
          Come back whenever you’re ready.{"\n"}Your lovely discoveries are
          always yours.
        </TextLabel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 24 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  home: {
    width: 45,
    height: 45,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E0EC",
  },
  goodnight: { flexDirection: "row", gap: 7, alignItems: "center" },
  night: {
    height: 331,
    borderRadius: 36,
    overflow: "hidden",
    backgroundColor: "#74678C",
    alignItems: "center",
    position: "relative",
  },
  moon: {
    position: "absolute",
    top: 22,
    right: 42,
    transform: [{ rotate: "-13deg" }],
  },
  hill: {
    position: "absolute",
    bottom: -97,
    left: -27,
    right: -27,
    height: 207,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
    backgroundColor: "#A496BA",
  },
  glow: {
    position: "absolute",
    width: 208,
    height: 208,
    borderRadius: 110,
    backgroundColor: "#9382A959",
    bottom: 12,
  },
  cloud: {
    position: "absolute",
    bottom: -2,
    left: -10,
    width: 161,
    height: 49,
    borderRadius: 60,
    backgroundColor: "#C6BDD8",
  },
  heading: { alignItems: "center", marginTop: -7 },
  breatheCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#E8E1EE",
  },
  breatheIcon: {
    width: 45,
    height: 45,
    borderRadius: 17,
    backgroundColor: "#F1ECF7",
    alignItems: "center",
    justifyContent: "center",
  },
  breathePlay: {
    width: 43,
    height: 43,
    borderRadius: 17,
    backgroundColor: "#F1ECF7",
    alignItems: "center",
    justifyContent: "center",
  },
});
