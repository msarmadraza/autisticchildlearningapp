import { useEffect } from "react";
import { AppState, NativeModules, Platform } from "react-native";

type ImmersiveSystemUI = { hideSystemBars(): Promise<void> };

/** Own Android system-bar policy once, including font/loading/error screens. */
export default function useImmersiveSystemUI() {
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const controller = NativeModules.OrblySystemUI as
      ImmersiveSystemUI | undefined;
    if (typeof controller?.hideSystemBars !== "function") {
      console.error(
        "Android immersive mode requires a rebuilt Orbly native app; OrblySystemUI is unavailable.",
      );
      return;
    }

    let disposed = false;
    let currentState = AppState.currentState;
    let applying = false;
    let reapplyRequested = false;

    const hideSystemBars = async () => {
      if (disposed || (currentState !== null && currentState !== "active"))
        return;
      if (applying) {
        reapplyRequested = true;
        return;
      }
      applying = true;
      try {
        await controller.hideSystemBars();
      } catch (error) {
        console.error("Unable to apply Android immersive mode.", error);
      } finally {
        applying = false;
        if (reapplyRequested && !disposed) {
          reapplyRequested = false;
          void hideSystemBars();
        }
      }
    };

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (disposed) return;
      const previousState = currentState;
      currentState = nextState;
      if (nextState === "active" && previousState !== "active")
        void hideSystemBars();
    });
    void hideSystemBars();

    return () => {
      disposed = true;
      reapplyRequested = false;
      subscription.remove();
    };
  }, []);
}
