import { useEffect, useRef } from "react";
import { AppState, NativeModules, Platform } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";

type AndroidOrientation = {
  setPreferredCompactOrientation(landscape: boolean): Promise<void>;
};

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
          if (Platform.OS === "android") {
            const controller = NativeModules.OrblySystemUI as
              | AndroidOrientation
              | undefined;
            // An older native preview has no window-mode guard, so leave its
            // orientation to Android until it is rebuilt.
            await controller?.setPreferredCompactOrientation?.(landscape);
          } else if (Platform.OS === "ios") {
            await ScreenOrientation.lockAsync(
              landscape
                ? ScreenOrientation.OrientationLock.LANDSCAPE
                : ScreenOrientation.OrientationLock.PORTRAIT_UP,
            );
          }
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
