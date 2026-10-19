import { Asset } from "expo-asset";
import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import { Platform } from "react-native";
import { soundEffectOptions, soundEffectSources } from "../data/sound-effect-sources";
import type { SoundEffectId } from "../data/sound-effect-sources";
import { createAudioController } from "./audio-controller";
import type { AudioPort } from "./audio-controller";

let controller: ReturnType<typeof createAudioController> | null = null;

/** Expo Audio 1.1.1's web play() discards its media promise. Observe the same
 * element directly so a quick pause/replace is a handled cancellation. Its
 * existing media event listeners still publish Expo's playback status. */
export function playAudioSafely(player: AudioPlayer, onError?: () => void) {
  const media = Platform.OS === "web"
    ? (player as unknown as { media?: HTMLAudioElement }).media : undefined;
  if (media) {
    void media.play().catch((error: { name?: string }) => {
      if (error.name !== "AbortError") onError?.();
    });
  } else {
    player.play();
  }
}

function makePlayer(source: number): AudioPort {
  // Expo's web play() drops the HTML media promise. Handle browser autoplay
  // rejections here, while native playback uses the platform audio player.
  if (Platform.OS === "web" && typeof Audio !== "undefined") {
    const media = new Audio(Asset.fromModule(source).uri);
    media.preload = "auto";
    return {
      get volume() { return media.volume; }, set volume(value) { media.volume = value; },
      get loop() { return media.loop; }, set loop(value) { media.loop = value; },
      play: () => media.play(), pause: () => media.pause(),
      seekTo: async seconds => { media.currentTime = seconds; },
      remove: () => { media.pause(); media.removeAttribute("src"); media.load(); },
    };
  }
  return createAudioPlayer(source);
}

export function installAppAudio() {
  const next = createAudioController(makePlayer, soundEffectSources, soundEffectOptions,
    require("../assets/compressed-audio/music/dashboard-soft-loop.mp3"), Platform.OS === "web");
  controller = next;
  return () => { if (controller === next) controller = null; next.dispose(); };
}
export const appAudio = {
  play: (id: SoundEffectId) => controller?.play(id),
  stop: (id: SoundEffectId) => controller?.stop(id),
  setEnabled: (enabled: boolean) => controller?.setEnabled(enabled),
  setForeground: (active: boolean) => controller?.setForeground(active),
  setDashboard: (active: boolean) => controller?.setDashboard(active),
  unlock: () => controller?.unlock(),
  leaveRoute: () => controller?.leaveRoute(),
  narration: (owner: symbol, playing: boolean) => controller?.narration(owner, playing),
};

/** Icon semantics are shared by lesson, game-header and tracing controls. */
export function controlSound(icon: string): SoundEffectId | null {
  if (/volume/.test(icon)) return null;
  if (/arrow-back|chevron-back|home|close/.test(icon)) return "navigate-back";
  if (/arrow-forward|chevron-forward|skip-forward/.test(icon)) return "navigate-next";
  if (/refresh|repeat|reload/.test(icon)) return "replay";
  if (/bulb|help|sparkles/.test(icon)) return "hint-reveal";
  if (/grid|apps|list/.test(icon)) return "panel-open";
  if (/play/.test(icon)) return "replay";
  return "button-tap";
}
