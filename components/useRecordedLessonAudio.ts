import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { AppState } from "react-native";
import { appAudio, playAudioSafely } from "../audio/app-audio";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";

export function useRecordedLessonAudio(
  source: number | null,
  enabled: boolean,
  autoPlay = true,
  playKey: string | number | null = source,
  startDelayMs = 400,
) {
  const player = useAudioPlayer(null, { updateInterval: 40 });
  const status = useAudioPlayerStatus(player);
  const voiceOwner = useRef(Symbol("lesson-voice"));
  useEffect(() => {
    appAudio.narration(voiceOwner.current, status.playing);
    return () => appAudio.narration(voiceOwner.current, false);
  }, [status.playing]);
  const request = useRef(0);
  const active = useRef(false);
  const startTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingStart = useCallback(() => {
    request.current += 1;
    if (startTimer.current !== null) {
      clearTimeout(startTimer.current);
      startTimer.current = null;
    }
  }, []);

  // Layout cleanup runs before Expo releases its hook-managed player in
  // passive cleanup. Late timers and seek completions must not touch it.
  useLayoutEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      cancelPendingStart();
    };
  }, [cancelPendingStart]);

  const schedulePlay = useCallback(
    (playRequest: number) => {
      startTimer.current = setTimeout(() => {
        startTimer.current = null;
        if (active.current && playRequest === request.current) playAudioSafely(player);
      }, startDelayMs);
    },
    [player, startDelayMs],
  );

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "duckOthers",
      allowsRecording: false,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    cancelPendingStart();
    const playRequest = request.current;
    player.pause();
    if (source !== null) {
      player.replace(source);
      if (enabled && autoPlay) schedulePlay(playRequest);
    }
    return () => {
      cancelPendingStart();
    };
  }, [
    autoPlay,
    cancelPendingStart,
    enabled,
    player,
    playKey,
    schedulePlay,
    source,
  ]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (active.current && state !== "active") {
        cancelPendingStart();
        player.pause();
      }
    });
    return () => subscription.remove();
  }, [cancelPendingStart, player]);

  const stop = useCallback(() => {
    cancelPendingStart();
    if (active.current) player.pause();
  }, [cancelPendingStart, player]);
  const replay = useCallback(async () => {
    if (!active.current || !enabled || source === null) return;
    cancelPendingStart();
    const playRequest = request.current;
    player.pause();
    try {
      await player.seekTo(0);
      if (active.current && playRequest === request.current) schedulePlay(playRequest);
    } catch {}
  }, [cancelPendingStart, enabled, player, schedulePlay, source]);

  return { player, status, stop, replay };
}
