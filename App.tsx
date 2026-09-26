import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { AppProvider, useApp } from "./context/AppContext";
import { RouteName } from "./context/types";
import { colors } from "./theme";
import Brand from "./components/Brand";
import { Icon, Mascot, Tap, TextLabel } from "./components/ui";
import ParentGate from "./components/ParentGate";
import SessionReminder from "./components/SessionReminder";
import HomeScreen from "./screens/HomeScreen";
import OnboardingScreen from "./screens/OnboardingScreen";
import LearnScreen from "./screens/LearnScreen";
import LessonScreen from "./screens/LessonScreen";
import TraceScreen from "./screens/TraceScreen";
import GamesScreen from "./screens/GamesScreen";
import GameScreen from "./screens/GameScreen";
import BalloonPopGameScreen from "./screens/BalloonPopGameScreen";
import JorTorGameScreen from "./screens/JorTorGameScreen";
import LetterMatchGameScreen from "./screens/LetterMatchGameScreen";
import SpeakScreen from "./screens/SpeakScreen";
import StoriesScreen from "./screens/StoriesScreen";
import StoryScreen from "./screens/StoryScreen";
import GardenScreen from "./screens/GardenScreen";
import ProfileScreen from "./screens/ProfileScreen";
import ParentsScreen from "./screens/ParentsScreen";
import CelebrationScreen from "./screens/CelebrationScreen";
import SleepScreen from "./screens/SleepScreen";
import { isLandscapeActivity } from "./data/activity-layout";
import useActivityOrientation from "./components/useActivityOrientation";
import ActivityStage from "./components/ActivityStage";

const screens: Record<RouteName, React.ComponentType> = {
  home: HomeScreen,
  learn: LearnScreen,
  lesson: LessonScreen,
  trace: TraceScreen,
  games: GamesScreen,
  game: GameScreen,
  balloonPop: BalloonPopGameScreen,
  jorTor: JorTorGameScreen,
  letterMatch: LetterMatchGameScreen,
  speak: SpeakScreen,
  stories: StoriesScreen,
  story: StoryScreen,
  garden: GardenScreen,
  profile: ProfileScreen,
  parents: ParentsScreen,
  celebration: CelebrationScreen,
  sleep: SleepScreen,
};
const navigation: { route: RouteName; label: string; icon: any }[] = [
  { route: "home", label: "My world", icon: "home" },
  { route: "learn", label: "Discover", icon: "shapes" },
  { route: "trace", label: "Magic pencil", icon: "pencil" },
  { route: "games", label: "Play time", icon: "game-controller" },
  { route: "stories", label: "Story meadow", icon: "book" },
  { route: "speak", label: "Say hello", icon: "mic" },
  { route: "garden", label: "My garden", icon: "flower" },
];
function Shell() {
  const { route, navigate, back, progress, updateProgress } = useApp();
  const { width } = useWindowDimensions();
  const activity = progress.onboarded && isLandscapeActivity(route.name);
  useActivityOrientation(activity);
  const desktop = width >= 900;
  const [unlocked, setUnlocked] = useState(false);
  const [hint, setHint] = useState("");
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (route.name !== "parents") setUnlocked(false);
    fade.setValue(progress.motion ? 0 : 1);
    Animated.timing(fade, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [route.name]);
  useEffect(
    () => () => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
    },
    [],
  );
  const showHint = (text: string) => {
    setHint(text);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(""), 2600);
  };
  if (!progress.onboarded)
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <OnboardingScreen />
      </SafeAreaView>
    );
  const gated = route.name === "parents" && !unlocked;
  const Current = gated ? HomeScreen : screens[route.name];
  const selected =
    route.name === "lesson"
      ? "learn"
      : route.name === "game"
        ? "games"
        : route.name === "balloonPop"
          ? "games"
          : route.name === "jorTor"
            ? "games"
            : route.name === "letterMatch"
              ? "games"
              : route.name === "story"
                ? "stories"
                : route.name;
  if (activity)
    return (
      <View style={{ flex: 1 }}>
        <StatusBar hidden />
        <ActivityStage
          theme={
            route.name === "trace"
              ? "trace"
              : route.name === "balloonPop"
                ? "balloon-pop"
                : route.name === "jorTor"
                  ? "jor-tor"
                  : route.name === "letterMatch"
                    ? "letter-match"
                    : route.params?.category || "alphabets"
          }
        >
          <Current key={`${route.name}-${route.params?.category || ""}`} />
        </ActivityStage>
      </View>
    );
  return (
    <SafeAreaView
      style={{ flex: 1, flexDirection: "row", backgroundColor: "#FFFFFF" }}
    >
      <StatusBar style="dark" hidden={false} />
      {desktop && (
        <View style={s.sidebar}>
          <View
            style={{ paddingHorizontal: 12, paddingBottom: 40, paddingTop: 13 }}
          >
            <Brand />
          </View>
          <TextLabel
            size={10}
            color="#A4AEA3"
            weight="extra"
            style={{ letterSpacing: 1.7, marginLeft: 18, marginBottom: 13 }}
          >
            YOUR HAPPY PLACE
          </TextLabel>
          <View style={{ gap: 8 }}>
            {navigation.map((n) => (
              <Tap
                key={n.route}
                label={n.label}
                onPress={() => navigate(n.route)}
                style={[
                  s.navItem,
                  selected === n.route && { backgroundColor: "#F3EDFF" },
                ]}
              >
                <View style={{ width: 36, alignItems: "center" }}>
                  <Icon
                    name={n.icon}
                    size={23}
                    color={selected === n.route ? colors.purple : "#98A79A"}
                  />
                </View>
                <TextLabel
                  size={14}
                  color={selected === n.route ? colors.purple : "#718379"}
                  weight={selected === n.route ? "extra" : "bold"}
                >
                  {n.label}
                </TextLabel>
                {selected === n.route && (
                  <View
                    style={{
                      marginLeft: "auto",
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: colors.purple,
                    }}
                  />
                )}
              </Tap>
            ))}
          </View>
          <View style={{ flex: 1, minHeight: 35 }} />
          <View style={s.buddyCard}>
            <Mascot
              mood="gentle"
              size={117}
              style={{ alignSelf: "center", marginTop: -57 }}
            />
            <TextLabel size={15} weight="extra" style={{ textAlign: "center" }}>
              You're doing beautifully.
            </TextLabel>
            <TextLabel
              size={12}
              color="#8D9A83"
              style={{ textAlign: "center", marginTop: 5 }}
            >
              One little discovery at a time.
            </TextLabel>
            <View style={{ alignSelf: "center", marginTop: 12 }}>
              <Icon name="heart" size={16} color="#E9AC85" />
            </View>
          </View>
          <Tap
            label="Parent corner"
            onPress={() => navigate("parents")}
            style={[s.navItem, { marginTop: 20 }]}
          >
            <Icon name="shield-checkmark-outline" color="#91A194" size={20} />
            <TextLabel size={13} color="#819285">
              Parent corner
            </TextLabel>
            <Icon name="lock-closed-outline" size={13} color="#A8B4A9" />
          </Tap>
          <TextLabel
            size={10}
            color="#B3BCAE"
            style={{ textAlign: "center", marginTop: 15 }}
          >
            MADE FOR LITTLE WONDERS
          </TextLabel>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <View
          style={[
            s.topbar,
            { paddingHorizontal: desktop ? 34 : 20, height: desktop ? 77 : 68 },
          ]}
        >
          {desktop ? (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 7 }}
            >
              <Icon name="leaf" size={16} color={colors.teal} />
              <TextLabel size={13} color="#8C9E91" weight="semibold">
                A beautiful day to discover
              </TextLabel>
            </View>
          ) : (
            <Brand compact />
          )}
          <View style={{ flexDirection: "row", gap: 9, alignItems: "center" }}>
            <Tap
              label={`${progress.stars} stars. Open your garden`}
              onPress={() => navigate("garden")}
              style={s.starPill}
            >
              <Icon name="star" size={19} color="#E9B541" />
              <TextLabel size={14} color="#AA8539" weight="extra">
                {progress.stars}
              </TextLabel>
              {desktop && (
                <TextLabel size={12} color="#B09966">
                  happy stars
                </TextLabel>
              )}
            </Tap>
            <Tap
              label={
                progress.sound
                  ? "Turn sound preference off"
                  : "Turn sound preference on"
              }
              onPress={() => {
                updateProgress({ sound: !progress.sound });
                showHint(
                  progress.sound
                    ? "Sound preference off"
                    : "Sound preference on · voice recordings coming later",
                );
              }}
              style={s.roundIcon}
            >
              <Icon
                name={
                  progress.sound ? "volume-high-outline" : "volume-mute-outline"
                }
                size={21}
                color="#73938B"
              />
            </Tap>
            <Tap
              label="Parent corner"
              onPress={() => navigate("parents")}
              style={s.roundIcon}
            >
              <Icon name="shield-checkmark-outline" size={20} color="#73938B" />
            </Tap>
          </View>
        </View>
        <Animated.View
          key={`${route.name}-${route.params?.category || route.params?.id || ""}`}
          style={{ flex: 1, opacity: fade }}
        >
          <Current />
        </Animated.View>
        {!desktop && (
          <View style={s.bottomNav}>
            {[navigation[0], navigation[1], navigation[3], navigation[6]].map(
              (n) => (
                <Tap
                  key={n.route}
                  label={n.label}
                  onPress={() => navigate(n.route)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 66,
                    gap: 3,
                    backgroundColor:
                      selected === n.route ? "#F3EDFF" : "transparent",
                    borderRadius: 18,
                  }}
                >
                  <Icon
                    name={n.icon}
                    size={24}
                    color={selected === n.route ? colors.purple : "#A2B1A5"}
                  />
                  <TextLabel
                    size={10}
                    weight="extra"
                    color={selected === n.route ? colors.purple : "#8D9C91"}
                  >
                    {n.label}
                  </TextLabel>
                </Tap>
              ),
            )}
          </View>
        )}
      </View>
      {hint !== "" && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            bottom: desktop ? 25 : 90,
            left: desktop ? 260 : 20,
            right: 20,
            alignItems: "center",
          }}
        >
          <View
            style={{
              backgroundColor: colors.ink,
              padding: 14,
              borderRadius: 17,
              maxWidth: 420,
            }}
          >
            <TextLabel size={13} color="#fff" style={{ textAlign: "center" }}>
              {hint}
            </TextLabel>
          </View>
        </View>
      )}
      {gated && (
        <ParentGate onClose={back} onUnlock={() => setUnlocked(true)} />
      )}
    </SafeAreaView>
  );
}
export default function App() {
  const [loaded, error] = useFonts({
    Nunito_400Regular: require("@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf"),
    Nunito_600SemiBold: require("@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf"),
    Nunito_700Bold: require("@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf"),
    Nunito_800ExtraBold: require("@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf"),
    Nunito_900Black: require("@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf"),
    NotoNaskhArabic_700Bold: require("@expo-google-fonts/noto-naskh-arabic/700Bold/NotoNaskhArabic_700Bold.ttf"),
  });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
        <AppProvider>
          {loaded || error ? (
            <>
              <Shell />
              <SessionReminder />
            </>
          ) : (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                gap: 15,
              }}
            >
              <Mascot mood="thinking" size={180} />
              <TextLabel>Getting a little magic ready…</TextLabel>
            </View>
          )}
        </AppProvider>
      </View>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  sidebar: {
    width: 235,
    backgroundColor: "#fff",
    borderRightWidth: 1,
    borderRightColor: "#EDEFE5",
    padding: 20,
    paddingTop: 21,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 13,
    minHeight: 54,
    borderRadius: 16,
  },
  buddyCard: {
    marginTop: 43,
    backgroundColor: "#F8F8EE",
    borderRadius: 24,
    padding: 15,
    paddingTop: 12,
  },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#ECEEE3",
    backgroundColor: "#FFFEFA",
  },
  starPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 13,
    height: 42,
    borderRadius: 16,
    backgroundColor: "#FFF6DD",
  },
  roundIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#fff",
    borderColor: "#EAEDE3",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomNav: {
    flexDirection: "row",
    paddingHorizontal: 15,
    paddingTop: 7,
    paddingBottom: 7,
    gap: 5,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#EAECE3",
  },
});
