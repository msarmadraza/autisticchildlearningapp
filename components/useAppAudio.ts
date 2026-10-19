import { useLayoutEffect } from "react";
import { AppState, Platform } from "react-native";
import { setAudioModeAsync } from "expo-audio";
import { appAudio, installAppAudio } from "../audio/app-audio";

export default function useAppAudio(enabled: boolean, dashboard: boolean, routeKey: string) {
  useLayoutEffect(() => {
    const dispose = installAppAudio();
    void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false,
      interruptionMode: "duckOthers", allowsRecording: false }).catch(() => {});
    const syncForeground = () => appAudio.setForeground(
      AppState.currentState === "active" && (Platform.OS !== "web" || document.visibilityState !== "hidden"),
    );
    syncForeground();
    const subscription = AppState.addEventListener("change", syncForeground);
    const unlock = () => appAudio.unlock();
    if (Platform.OS === "web") {
      document.addEventListener("pointerdown", unlock, true);
      document.addEventListener("keydown", unlock, true);
      document.addEventListener("visibilitychange", syncForeground);
    }
    return () => {
      subscription.remove();
      if (Platform.OS === "web") {
        document.removeEventListener("pointerdown", unlock, true);
        document.removeEventListener("keydown", unlock, true);
        document.removeEventListener("visibilitychange", syncForeground);
      }
      dispose();
    };
  }, []);
  useLayoutEffect(() => { appAudio.setEnabled(enabled); }, [enabled]);
  useLayoutEffect(() => { appAudio.setDashboard(dashboard); }, [dashboard, routeKey]);
}
