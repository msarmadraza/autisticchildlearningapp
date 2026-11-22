import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { AppProvider, useApp } from "./context/AppContext";
import { RouteName } from "./context/types";
import { colors, dashboardTokens } from "./theme";
import Brand from "./components/Brand";
import { Icon, Mascot, Tap, TextLabel } from "./components/ui";
import ParentGate from "./components/ParentGate";
import SessionReminder from "./components/SessionReminder";
import HomeScreen from "./screens/HomeScreen";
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
import useImmersiveSystemUI from "./components/useImmersiveSystemUI";
import ActivityStage from "./components/ActivityStage";
import { LevelProfileButton } from "./components/LevelAvatar";
import { DashboardStateCard } from "./components/Dashboard";
import { getLevelStatus } from "./data/level";
import ActivityLoadingScreen from "./components/ActivityLoadingScreen";
import PreAppLoadingScreen from "./components/PreAppLoadingScreen";
import RouteTransition from "./components/RouteTransition";
import { isPreloadRoute, preloadActivityRoute } from "./data/activity-preload";
import { categories } from "./data/learning";
import { getStoryById } from "./data/stories";
import useAppAudio from "./components/useAppAudio";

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
  { route: "garden", label: "My garden", icon: "flower" },
];
function Shell() {
  const { route, routeRevision, navigate, back, progress, updateProgress } = useApp();
  const { width, height } = useWindowDimensions();
  const [showLaunchLoader, setShowLaunchLoader] = useState(true);
  const activity = showLaunchLoader || isLandscapeActivity(route.name);
  const preferLandscape =
    activity ||
    route.name === "home" ||
    (route.name === "story" && getStoryById(route.params?.id).kind === "STORY");
  useActivityOrientation(preferLandscape);
  const homeBackdrop = route.name === "home";
  const landscape = width > height;
  const tabletSized = Math.min(width, height) >= 600;
  const desktop =
    !landscape &&
    (width >= 900 || tabletSized) &&
    (Platform.OS !== "android" || (width >= 720 && height >= 740));
  const [menuOpen, setMenuOpen] = useState(false);
  const levelStatus = getLevelStatus(progress.completed.length);
  const [unlocked, setUnlocked] = useState(false);
  const [hint, setHint] = useState("");
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const routeKey = `${route.name}:${JSON.stringify(route.params || {})}:${routeRevision}`;
  const routeNeedsPreload = isPreloadRoute(route);
  const [preparedRouteKey, setPreparedRouteKey] = useState("");
  const [assetProgress, setAssetProgress] = useState(0);
  const loadingName =
    route.name === "lesson"
      ? categories.find((category) => category.id === route.params?.category)?.title || "Your lesson"
      : route.name === "trace"
        ? "Trace & Write"
        : route.name === "game"
          ? route.params?.type === "memory" ? "Peekaboo Pairs" : "Picture Pals"
          : route.name === "balloonPop"
            ? "Urdu Balloon Pop"
            : route.name === "jorTor"
              ? "Harf Dhundo"
              : route.name === "letterMatch"
                ? "Urdu Letter Match"
                : "Your activity";
  const routeLoading = routeNeedsPreload && preparedRouteKey !== routeKey;
  const playDashboardMusic =
    progress.dashboardMusic && !showLaunchLoader && !routeLoading && route.name === "home";
  useAppAudio(progress.sound, playDashboardMusic, routeKey);

  useEffect(() => {
    if (!landscape) setMenuOpen(false);
  }, [landscape]);

  useEffect(() => {
    let cancelled = false;
    if (!routeNeedsPreload) {
      setPreparedRouteKey(routeKey);
      setAssetProgress(1);
      return () => {
        cancelled = true;
      };
    }

    setPreparedRouteKey("");
    setAssetProgress(0);
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    const minimumDisplayTime = new Promise<void>((resolve) => {
      minimumTimer = setTimeout(resolve, 650);
    });
    void Promise.all([
      preloadActivityRoute(route, (value) => {
        if (!cancelled) setAssetProgress(value);
      }),
      minimumDisplayTime,
    ]).then(() => {
      if (!cancelled) setPreparedRouteKey(routeKey);
    });

    return () => {
      cancelled = true;
      if (minimumTimer) clearTimeout(minimumTimer);
    };
  }, [routeKey, routeNeedsPreload, route.name, route.params]);

  useEffect(() => {
    if (route.name !== "parents") setUnlocked(false);
  }, [route.name, routeRevision]);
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
  if (showLaunchLoader)
    return (
      <View style={{ flex: 1 }}>
        {Platform.OS !== "android" && <StatusBar hidden />}
        <PreAppLoadingScreen
          motion={progress.motion}
          onFinish={() => {
            if (!progress.onboarded) updateProgress({ onboarded: true });
            setShowLaunchLoader(false);
          }}
        />
      </View>
    );
  if (routeLoading) {
    const loader = (
      <ActivityLoadingScreen progress={assetProgress} activityName={loadingName} responsive={route.name === "lesson"} />
    );
    if (activity)
      return (
        <View style={{ flex: 1 }}>
          {Platform.OS !== "android" && <StatusBar hidden />}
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
            {loader}
          </ActivityStage>
        </View>
      );
    return (
      <SafeAreaView style={{ flex: 1 }}>
        {Platform.OS !== "android" && <StatusBar hidden />}
        {loader}
      </SafeAreaView>
    );
  }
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
        {Platform.OS !== "android" && <StatusBar hidden />}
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
      {Platform.OS !== "android" && <StatusBar style="dark" />}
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
                selected={selected === n.route}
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
        {!homeBackdrop && (
          <View
            testID="dashboard-topbar"
            style={[
              s.topbar,
              {
                paddingHorizontal: desktop
                  ? 34
                  : width < dashboardTokens.breakpoint.narrow
                    ? 12
                    : 20,
                minHeight: desktop ? 78 : dashboardTokens.size.topbar,
              },
            ]}
          >
            {landscape ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Tap
                  label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                  sound={menuOpen ? "panel-close" : "panel-open"}
                  onPress={() => setMenuOpen(!menuOpen)}
                  style={s.roundIcon}
                >
                  <Icon name={menuOpen ? "close" : "menu"} size={22} color={colors.purple} />
                </Tap>
                <Brand compact mini />
              </View>
            ) : !desktop ? (
              <View testID="dashboard-topbar-brand">
                <Brand compact mini={width < dashboardTokens.breakpoint.narrow} />
              </View>
            ) : <View />}
            <View
              testID="dashboard-topbar-actions"
              style={[
                s.topbarActions,
                { gap: width < dashboardTokens.breakpoint.narrow ? 6 : 8 },
              ]}
            >
              <Tap
                label="Parent corner"
                onPress={() => navigate("parents")}
                style={s.roundIcon}
              >
                <Icon name="shield-checkmark-outline" size={20} color="#73938B" />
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
                      : "Sound on",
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
              <LevelProfileButton
                avatar={progress.avatar}
                progress={levelStatus.progress}
                level={levelStatus.level}
                showLabelBeside={desktop}
                onPress={() => navigate("profile")}
              />
            </View>
          </View>
        )}
        <RouteTransition
          key={routeKey}
          motion={progress.motion}
        >
          <Current />
        </RouteTransition>
        {!homeBackdrop && (!tabletSized || (!landscape && !desktop)) && (
          <View style={s.bottomNav}>
            {[navigation[0], navigation[1], navigation[3], navigation[5]].map(
              (n) => (
                <Tap
                  key={n.route}
                  label={n.label}
                  selected={selected === n.route}
                  onPress={() => navigate(n.route)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 62,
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
                    size={11}
                    weight="extra"
                    color={selected === n.route ? colors.purple : "#667A6C"}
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
      {menuOpen && landscape && (
        <View style={s.mobileMenuOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close navigation menu"
            onPress={() => setMenuOpen(false)}
            style={s.mobileMenuBackdrop}
          />
          <View style={s.mobileMenuCard}>
            <TextLabel
              size={10}
              color="#A4AEA3"
              weight="extra"
              style={{ letterSpacing: 1.7, marginLeft: 15, marginBottom: 10 }}
            >
              YOUR HAPPY PLACE
            </TextLabel>
            <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 18 }}>
              {navigation.map((n) => (
                <Tap
                  key={n.route}
                  label={n.label}
                  selected={selected === n.route}
                  onPress={() => {
                    navigate(n.route);
                    setMenuOpen(false);
                  }}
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
                </Tap>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
      {gated && (
        <ParentGate onClose={back} onUnlock={() => setUnlocked(true)} />
      )}
    </SafeAreaView>
  );
}
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean; message: string }
> {
  state = { failed: false, message: "" };

  static getDerivedStateFromError(error: Error) {
    return {
      failed: true,
      message: `${error.name}: ${error.message}`.slice(0, 300),
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("App render failed", error, info.componentStack);
  }

  render() {
    if (this.state.failed)
      return (
        <View style={s.fullScreenState}>
          <DashboardStateCard
            variant="error"
              title="App couldn't open · 1.0.15 (16)"
            message={this.state.message || "Please send a screenshot of this error."}
            actionLabel="Try again"
            onAction={() => this.setState({ failed: false, message: "" })}
          />
        </View>
      );
    return this.props.children;
  }
}

export default function App() {
  useImmersiveSystemUI();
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
      {Platform.OS !== "android" && <StatusBar style="dark" />}
      <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
        <AppProvider>
          {loaded || error ? (
            <AppErrorBoundary>
              <Shell />
              <SessionReminder />
            </AppErrorBoundary>
          ) : (
            <View style={s.fullScreenState}>
              <DashboardStateCard variant="loading" />
            </View>
          )}
        </AppProvider>
      </View>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  fullScreenState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#FFFFFF",
  },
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
  topbarActions: { flexDirection: "row", alignItems: "center" },
  roundIcon: {
    width: dashboardTokens.size.touch,
    height: dashboardTokens.size.touch,
    borderRadius: dashboardTokens.radius.control,
    backgroundColor: "#fff",
    borderColor: "#EAEDE3",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomNav: {
    flexDirection: "row",
    minHeight: dashboardTokens.size.bottomNav,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 6,
    gap: 5,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#EAECE3",
  },
  mobileMenuOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    flexDirection: "row",
  },
  mobileMenuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#17203366",
  },
  mobileMenuCard: {
    width: 260,
    alignSelf: "stretch",
    paddingHorizontal: 14,
    paddingTop: 22,
    backgroundColor: "#FFFFFF",
    borderRightWidth: 1,
    borderRightColor: "#EDEFE5",
  },
});
