import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BackHandler, Platform } from "react-native";
import type { AppContextValue, Progress, Route, RouteName } from "./types";
import {
  finishActivity,
  initialProgress,
  restoreProgress,
} from "../data/progress";
import useStoredRecord from "./useStoredRecord";
import StorageRecovery from "../components/StorageRecovery";
import { appAudio } from "../audio/app-audio";
import { getLevelStatus } from "../data/level";

const Context = createContext<AppContextValue | null>(null);
const STORAGE_KEY = "urdu-kids-progress-v1";
function decodeSavedProgress(raw: string): Progress {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new Error("Saved progress is unavailable");
  return restoreProgress(parsed);
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const saved = useStoredRecord(
    STORAGE_KEY,
    initialProgress,
    decodeSavedProgress,
  );
  const progress = saved.value;
  const [stack, setStack] = useState<Route[]>([{ name: "home" }]);
  const [routeRevision, setRouteRevision] = useState(0);
  const progressRef = saved.valueRef;
  const updateProgress = (patch: Partial<Progress>) => {
    if (patch.sound !== undefined && patch.sound !== progressRef.current.sound) {
      appAudio.setEnabled(patch.sound);
      if (patch.sound) appAudio.play("toggle-switch");
    } else if (patch.motion !== undefined && patch.motion !== progressRef.current.motion) {
      appAudio.play("toggle-switch");
    }
    const next = { ...progressRef.current, ...patch };
    if (getLevelStatus(next.completed.length).level > getLevelStatus(progressRef.current.completed.length).level)
      appAudio.play("level-up");
    saved.setValue(next);
  };
  const navigate = (name: RouteName, params?: Record<string, any>) => {
    appAudio.leaveRoute();
    appAudio.play(["game", "balloonPop", "jorTor", "letterMatch", "lesson", "trace"].includes(name)
      ? "play-start" : name === "home" ? "navigate-back" : "navigate-next");
    setRouteRevision((revision) => revision + 1);
    setStack((prev) =>
      [
        "home",
        "learn",
        "games",
        "stories",
        "garden",
        "profile",
        "speak",
      ].includes(name)
        ? [{ name, params }]
        : [...prev, { name, params }],
    );
  };
  const back = () => {
    appAudio.leaveRoute();
    appAudio.play("navigate-back");
    setRouteRevision((revision) => revision + 1);
    setStack((prev) =>
      prev.length > 1 ? prev.slice(0, -1) : [{ name: "home" }],
    );
  };
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (stack.length > 1 || stack[0].name !== "home") {
        back();
        return true;
      }
      return false;
    });
    return () => listener.remove();
  }, [stack]);
  const complete = (id: string, label: string, stars = 3) => {
    const old = progressRef.current;
    const next = finishActivity(old, id, stars);
    if (!saved.setValue(next)) return;
    navigate("celebration", {
      id,
      label,
      stars: next.stars - old.stars,
      sticker: next.stickers.find((s) => !old.stickers.includes(s)),
      replay: stack[stack.length - 1],
      levelUp: getLevelStatus(next.completed.length).level > getLevelStatus(old.completed.length).level,
    });
  };
  const resetProgress = () => {
    appAudio.leaveRoute();
    const fresh = { ...initialProgress, onboarded: true };
    if (!saved.setValue(fresh)) return;
    setStack([{ name: "home" }]);
    setRouteRevision((revision) => revision + 1);
    AsyncStorage.removeItem("urdu-kids-garden-v1").catch(() => {});
  };
  return (
    <Context.Provider
      value={{
        route: stack[stack.length - 1],
        routeRevision,
        navigate,
        back,
        progress,
        updateProgress,
        complete,
        resetProgress,
      }}
    >
      {saved.status === "ready" ? (
        children
      ) : (
        <StorageRecovery
          fullScreen
          loading={saved.status === "loading"}
          onRetry={() => {
            void saved.retry();
          }}
        />
      )}
    </Context.Provider>
  );
}
export function useApp() {
  const c = useContext(Context);
  if (!c) throw new Error("useApp must be inside AppProvider");
  return c;
}
