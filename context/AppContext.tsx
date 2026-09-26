import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BackHandler, Platform } from "react-native";
import type { AppContextValue, Progress, Route, RouteName } from "./types";
import {
  finishActivity,
  initialProgress,
  restoreProgress,
} from "../data/progress";

const Context = createContext<AppContextValue | null>(null);
const STORAGE_KEY = "urdu-kids-progress-v1";
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<Progress>(initialProgress);
  const [ready, setReady] = useState(false);
  const [stack, setStack] = useState<Route[]>([{ name: "home" }]);
  const progressRef = useRef(progress);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const next = restoreProgress(JSON.parse(raw));
          progressRef.current = next;
          setProgress(next);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) {
      const value = JSON.stringify(progress);
      queue.current = queue.current
        .then(() => AsyncStorage.setItem(STORAGE_KEY, value))
        .catch(() => {});
    }
  }, [progress, ready]);
  const updateProgress = (patch: Partial<Progress>) => {
    const next = { ...progressRef.current, ...patch };
    progressRef.current = next;
    setProgress(next);
  };
  const navigate = (name: RouteName, params?: Record<string, any>) => {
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
  const back = () =>
    setStack((prev) =>
      prev.length > 1 ? prev.slice(0, -1) : [{ name: "home" }],
    );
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
    progressRef.current = next;
    setProgress(next);
    navigate("celebration", {
      id,
      label,
      stars: next.stars - old.stars,
      sticker: next.stickers.find((s) => !old.stickers.includes(s)),
      replay: stack[stack.length - 1],
    });
  };
  const resetProgress = () => {
    const fresh = { ...initialProgress };
    progressRef.current = fresh;
    setProgress(fresh);
    setStack([{ name: "home" }]);
    AsyncStorage.removeItem("urdu-kids-garden-v1").catch(() => {});
  };
  return (
    <Context.Provider
      value={{
        route: stack[stack.length - 1],
        navigate,
        back,
        progress,
        updateProgress,
        complete,
        resetProgress,
      }}
    >
      {ready ? children : null}
    </Context.Provider>
  );
}
export function useApp() {
  const c = useContext(Context);
  if (!c) throw new Error("useApp must be inside AppProvider");
  return c;
}
