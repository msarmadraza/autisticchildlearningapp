import type { SoundEffectId } from "../data/sound-effect-sources";

export type AudioPort = {
  volume: number;
  loop: boolean;
  play: () => void | Promise<void>;
  pause: () => void;
  seekTo: (seconds: number) => Promise<void>;
  remove: () => void;
};
type Options = Record<SoundEffectId, { volume: number; loop: boolean }>;
type Entry = { player: AudioPort; token: number; started: boolean };
const feedback = new Set<SoundEffectId>([
  "answer-correct", "try-again", "hint-reveal", "trace-step", "star-collect",
  "lesson-complete", "level-up", "drop-snap", "balloon-pop",
]);

/** Owns bounded, reusable players. Invalidated seeks cannot restart muted or exited audio. */
export function createAudioController(
  makePlayer: (source: number) => AudioPort,
  sources: Record<SoundEffectId, number | null>,
  options: Options,
  musicSource: number | null,
  requiresGesture = false,
) {
  const entries = new Map<string, Entry>();
  const voices = new Set<symbol>();
  const lanes = new Map<string, SoundEffectId>();
  let enabled = true, foreground = true, dashboard = false, disposed = false;
  let unlocked = !requiresGesture;
  let lastId = "", lastAt = -Infinity, levelUntil = 0;
  const allowed = () => !disposed && enabled && foreground && unlocked;
  const entry = (id: string, source: number) => {
    let value = entries.get(id);
    if (!value) {
      value = { player: makePlayer(source), token: 0, started: false };
      entries.set(id, value);
    }
    return value;
  };
  const stop = (id: string) => {
    const value = entries.get(id);
    if (value) { value.token++; value.player.pause(); }
  };
  const start = (id: string, value: Entry, rewind: boolean) => {
    const token = ++value.token;
    const play = () => {
      if (token !== value.token || !allowed() || (id === "music" && !dashboard)) return;
      try { Promise.resolve(value.player.play()).catch(() => {}); } catch {}
    };
    if (rewind && value.started) {
      value.player.pause();
      void value.player.seekTo(0).then(play).catch(() => {});
    } else play();
    value.started = true;
  };
  const refreshVolumes = () => {
    for (const [id, value] of entries) {
      value.player.volume = id === "music" ? (voices.size ? 0.15 : 0.65)
        : options[id as SoundEffectId].volume * (voices.size ? 0.3 : 1);
    }
  };
  const syncMusic = () => {
    if (musicSource == null || !allowed() || !dashboard) { stop("music"); return; }
    const value = entry("music", musicSource);
    value.player.loop = true;
    value.player.volume = voices.size ? 0.15 : 0.65;
    start("music", value, false);
  };
  const stopEffects = () => {
    for (const id of entries.keys()) if (id !== "music") stop(id);
    lanes.clear();
    lastId = "";
    levelUntil = 0;
  };
  return {
    play(id: SoundEffectId) {
      const source = sources[id];
      if (source == null || !allowed() || (id === "pencil-loop" && voices.size)) return;
      const now = Date.now();
      if (feedback.has(id) && now < levelUntil && id !== "level-up") return;
      if (id === "level-up") levelUntil = now + 1050;
      if (lastId === id && now - lastAt < 70) return;
      lastId = id; lastAt = now;
      const lane = id === "pencil-loop" ? "pencil" : feedback.has(id) ? "feedback" : "interface";
      const previous = lanes.get(lane);
      if (previous && previous !== id) stop(previous);
      lanes.set(lane, id);
      const value = entry(id, source);
      value.player.loop = options[id].loop;
      value.player.volume = options[id].volume * (voices.size ? 0.3 : 1);
      // Repeated pointer-move events must not restart a pencil loop.
      if (id === "pencil-loop" && previous === id) return;
      start(id, value, true);
    },
    stop(id: SoundEffectId) {
      stop(id);
      for (const [lane, current] of lanes) if (current === id) lanes.delete(lane);
    },
    setEnabled(value: boolean) {
      enabled = value;
      if (!value) { stopEffects(); stop("music"); }
      else syncMusic();
    },
    setForeground(value: boolean) {
      foreground = value;
      if (!value) { stopEffects(); stop("music"); }
      else syncMusic();
    },
    setDashboard(value: boolean) { dashboard = value; syncMusic(); },
    unlock() { if (!unlocked) { unlocked = true; syncMusic(); } },
    leaveRoute() { dashboard = false; stopEffects(); stop("music"); },
    narration(owner: symbol, playing: boolean) {
      if (playing) { voices.add(owner); stop("pencil-loop"); lanes.delete("pencil"); }
      else voices.delete(owner);
      refreshVolumes();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const [id, value] of entries) { stop(id); value.player.remove(); }
      entries.clear(); voices.clear(); lanes.clear();
    },
  };
}
