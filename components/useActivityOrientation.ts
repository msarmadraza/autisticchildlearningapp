import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";

export default function useActivityOrientation(landscape: boolean) {
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (Platform.OS === "web") return;
    let active = true;
    const lock = () => {
      // Serialize native requests so a quick back press cannot leave a stale lock.
      queue.current = queue.current
        .then(async () => {
          if (!active) return;
          await ScreenOrientation.lockAsync(
            landscape
              ? ScreenOrientation.OrientationLock.LANDSCAPE
              : ScreenOrientation.OrientationLock.PORTRAIT_UP,
          );
        })
        .catch((error) =>
          console.warn("Unable to set screen orientation", error),
        );
    };
    lock();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") lock();
    });
    return () => {
      active = false;
      listener.remove();
    };
  }, [landscape]);
}
