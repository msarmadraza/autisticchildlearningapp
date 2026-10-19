import React, { useState } from "react";
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Button, Icon, Mascot, Tap, TextLabel } from "../components/ui";
import Brand from "../components/Brand";
import ToyArt from "../components/ToyArt";
import Picture from "../components/Picture";
import { colors, fonts } from "../theme";
import { useApp } from "../context/AppContext";

export default function OnboardingScreen() {
  const { updateProgress, progress } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("bear");
  const [age, setAge] = useState("3–4");
  const { width } = useWindowDimensions();
  const finish = () =>
    updateProgress({
      onboarded: true,
      name: name.trim() || "Little Explorer",
      avatar,
      age,
    });
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <View
        style={{
          maxWidth: 1080,
          width: "100%",
          alignSelf: "center",
          paddingHorizontal: 24,
          paddingTop: 18,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Brand />
        <Tap
          label={step ? "Previous welcome page" : "Explore the app"}
          onPress={() => (step ? setStep(step - 1) : finish())}
          style={{
            minHeight: 48,
            justifyContent: "center",
            paddingHorizontal: 15,
          }}
        >
          {step ? (
            <Icon name="arrow-back" />
          ) : (
            <TextLabel size={13} color={colors.muted}>
              Explore first{" "}
              <Icon name="arrow-forward" size={14} color={colors.muted} />
            </TextLabel>
          )}
        </Tap>
      </View>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingVertical: 25,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 900,
            alignSelf: "center",
            flexDirection: width > 850 ? "row" : "column",
            alignItems: "center",
            gap: width > 850 ? 60 : 22,
          }}
        >
          <View
            style={{
              width: width > 850 ? 420 : "100%",
              maxWidth: 430,
              aspectRatio: 1.15,
              borderRadius: 45,
              overflow: "hidden",
            }}
          >
            <ImageBackground
              source={require("../assets/art/meadow.webp")}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LinearGradient
                colors={["#EAF9F300", "#E9F6DBB0"]}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={{
                  position: "absolute",
                  top: 17,
                  zIndex: 5,
                  alignSelf: "center",
                  backgroundColor: "#fff",
                  paddingHorizontal: 20,
                  paddingVertical: 9,
                  borderRadius: 20,
                  borderBottomLeftRadius: 5,
                }}
              >
                <TextLabel urdu size={24} color={colors.tealDark}>
                  {step === 0
                    ? "السلام علیکم"
                    : step === 1
                      ? "آؤ کھیلیں"
                      : "میرے دوست!"}
                </TextLabel>
              </View>
              <Mascot
                mood={
                  step === 0 ? "happy" : step === 1 ? "curious" : "celebrating"
                }
                size={width > 850 ? 315 : 270}
                style={{ marginTop: 45 }}
              />
              {step === 1 && (
                <>
                  <View
                    style={{
                      position: "absolute",
                      left: 10,
                      top: 105,
                      transform: [{ rotate: "-10deg" }],
                    }}
                  >
                    <ToyArt kind="learn" size={82} />
                  </View>
                  <View
                    style={{
                      position: "absolute",
                      right: 7,
                      bottom: 30,
                      transform: [{ rotate: "8deg" }],
                    }}
                  >
                    <ToyArt kind="stories" size={80} />
                  </View>
                </>
              )}
            </ImageBackground>
          </View>
          <View style={{ width: "100%", maxWidth: 385, gap: 16 }}>
            <View
              style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}
            >
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={{
                    height: 7,
                    width: step === i ? 27 : 7,
                    borderRadius: 4,
                    backgroundColor: step === i ? colors.teal : "#DDE7DC",
                  }}
                />
              ))}
            </View>
            <TextLabel
              size={12}
              color={colors.teal}
              weight="extra"
              style={{ textAlign: "center", letterSpacing: 1.5 }}
            >
              {
                [
                  "A LITTLE HELLO",
                  "LEARNING FEELS LIKE PLAY",
                  "YOUR VERY OWN ADVENTURE",
                ][step]
              }
            </TextLabel>
            <TextLabel
              size={width > 850 ? 37 : 32}
              weight="black"
              style={{ textAlign: "center", lineHeight: 40 }}
            >
              {
                [
                  "Meet Bhalu.\nYour new Urdu buddy.",
                  "Little hands.\nWonderful discoveries.",
                  "Hello, little explorer!",
                ][step]
              }
            </TextLabel>
            {step === 0 && (
              <TextLabel
                size={16}
                weight="semibold"
                color={colors.muted}
                style={{ textAlign: "center", paddingHorizontal: 15 }}
              >
                A cozy world of first words, playful discoveries and happy
                little moments.
              </TextLabel>
            )}
            {step === 1 && (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-around",
                  marginVertical: 4,
                }}
              >
                {[
                  { kind: "learn", label: "Discover" },
                  { kind: "games", label: "Play" },
                  { kind: "garden", label: "Grow" },
                ].map((x) => (
                  <View key={x.kind} style={{ alignItems: "center" }}>
                    <ToyArt kind={x.kind as any} size={76} />
                    <TextLabel size={14}>{x.label}</TextLabel>
                  </View>
                ))}
              </View>
            )}
            {step === 2 && (
              <View style={{ gap: 13 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 12,
                  }}
                >
                  {[
                    { id: "bear", emoji: "🐻", color: colors.yellowLight },
                    { id: "bird", emoji: "🐦", color: colors.sky },
                    { id: "flower", emoji: "🌸", color: colors.pink },
                  ].map((a) => (
                    <Tap
                      key={a.id}
                      label={`Choose ${a.id} picture`}
                      onPress={() => setAvatar(a.id)}
                      style={{
                        width: 70,
                        height: 70,
                        borderRadius: 25,
                        backgroundColor: a.color,
                        borderWidth: 3,
                        borderColor:
                          avatar === a.id ? colors.teal : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Picture value={a.emoji} size={48} />
                    </Tap>
                  ))}
                </View>
                <TextInput
                  accessibilityLabel="Child's nickname, optional"
                  placeholder="A nickname? (optional)"
                  placeholderTextColor="#99A59B"
                  value={name}
                  onChangeText={setName}
                  maxLength={24}
                  style={{
                    height: 55,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: colors.line,
                    backgroundColor: "#fff",
                    fontFamily: fonts.bold,
                    paddingHorizontal: 18,
                    fontSize: 16,
                    color: colors.ink,
                    textAlign: "center",
                  }}
                />
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 10,
                  }}
                >
                  {["2–3", "3–4", "5–6"].map((a) => (
                    <Tap
                      key={a}
                      label={`Age ${a}`}
                      onPress={() => setAge(a)}
                      style={{
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                        minHeight: 46,
                        borderRadius: 15,
                        backgroundColor: age === a ? colors.mint : "#fff",
                        borderWidth: 1,
                        borderColor: age === a ? colors.teal : colors.line,
                      }}
                    >
                      <TextLabel
                        size={14}
                        color={age === a ? colors.teal : colors.muted}
                      >
                        {a} years
                      </TextLabel>
                    </Tap>
                  ))}
                </View>
              </View>
            )}
            <View style={{ marginTop: 8 }}>
              <Button
                title={
                  step === 0
                    ? "Let's be friends!"
                    : step === 1
                      ? "Show me the magic"
                      : "Let's explore!"
                }
                icon={step === 2 ? "play" : "arrow-forward"}
                onPress={() => (step < 2 ? setStep(step + 1) : finish())}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: 6,
                marginTop: 8,
              }}
            >
              <Icon name="heart-outline" color="#8BA798" size={15} />
              <TextLabel size={11} weight="semibold" color="#8BA798">
                Gentle learning. No pressure. Just a little joy.
              </TextLabel>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
