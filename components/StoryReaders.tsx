import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  GestureResponderEvent,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useEvent, useEventListener } from "expo";
import {
  useAudioPlayer,
  useAudioPlayerStatus,
  type AudioSource,
} from "expo-audio";
import { VideoView, useVideoPlayer, type VideoSource } from "expo-video";
import type { Story, StoryPage } from "../data/stories";
import { colors, storyTokens } from "../theme";
import { Icon, Tap, TextLabel } from "./ui";
import { PoemPoster, StoryScene } from "./StoryMedia";
import { appAudio, playAudioSafely } from "../audio/app-audio";
import { useApp } from "../context/AppContext";

export type ReaderState = "ready" | "loading" | "empty" | "error";

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function CompactMediaStatus({
  state,
  kind,
  message,
  onRetry,
}: {
  state: Exclude<ReaderState, "ready">;
  kind: "audio" | "video";
  message?: string;
  onRetry?: () => void;
}) {
  const isAudio = kind === "audio";
  const label = message ?? (
    state === "loading"
      ? "Loading media"
      : state === "error"
        ? "Media unavailable"
        : `Add ${isAudio ? "MP3" : "MP4"}`
  );

  if (state === "error" && onRetry) {
    return (
      <Tap
        label={`Retry ${kind}`}
        onPress={onRetry}
        style={styles.compactStatus}
      >
        <Icon name="refresh" size={15} color="#FFFFFF" />
        <TextLabel size={11} weight="extra" color="#FFFFFF">
          {label}
        </TextLabel>
      </Tap>
    );
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel={label}
      style={styles.compactStatus}
    >
      {state === "loading" ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Icon
          name="play-circle"
          size={15}
          color="#FFFFFF"
        />
      )}
      <TextLabel size={11} weight="extra" color="#FFFFFF">
        {label}
      </TextLabel>
    </View>
  );
}

export function VideoStoryPlayer({
  source,
  story,
  page,
  onFinished,
}: {
  source?: VideoSource;
  story: Story;
  page?: StoryPage;
  onFinished?: () => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const resumeTime = useRef(0);
  const completionReported = useRef(false);
  if (source == null) {
    return (
      <View
        accessibilityLabel={`${story.title} video. Add MP4 to enable playback.`}
        style={styles.videoShell}
      >
        <StoryScene
          object={page?.object}
          background={page?.sky}
          mood={page?.mood}
          illustrated={story.id === "little-seed"}
          aspectRatio={16 / 9}
          style={styles.videoPoster}
        />
        <View style={styles.videoShade} />
        <View style={styles.videoTopBadge}>
          <Icon name="play-circle" size={13} color="#FFFFFF" />
          <TextLabel size={10} weight="extra" color="#FFFFFF">
            STORY VIDEO
          </TextLabel>
        </View>
        <View style={styles.centerPlay}>
          <Icon name="play" size={29} color="#FFFFFF" />
        </View>
        <View style={styles.videoControlBar}>
          <Icon name="play" size={18} color="#FFFFFF" />
          <TextLabel size={10} weight="extra" color="#FFFFFF">
            0:00
          </TextLabel>
          <View style={styles.videoTrack}>
            <View style={styles.videoTrackStart} />
          </View>
          <Icon name="expand" size={17} color="#FFFFFF" />
        </View>
        <View style={styles.videoStatusPosition}>
          <CompactMediaStatus state="empty" kind="video" />
        </View>
      </View>
    );
  }

  return (
    <StreamingStoryVideo
      key={attempt}
      source={source}
      poster={story.video?.poster}
      startTime={resumeTime.current}
      onRetry={(position) => {
        resumeTime.current = position;
        setAttempt((current) => current + 1);
      }}
      onFinished={() => {
        if (completionReported.current) return;
        completionReported.current = true;
        onFinished?.();
      }}
    />
  );
}

function StreamingStoryVideo({
  source,
  poster,
  startTime,
  onRetry,
  onFinished,
}: {
  source: NonNullable<VideoSource>;
  poster?: number;
  startTime: number;
  onRetry: (position: number) => void;
  onFinished: () => void;
}) {
  const { progress: preferences } = useApp();
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = false;
    instance.staysActiveInBackground = false;
  });
  const { status } = useEvent(player, "statusChange", { status: player.status });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const [readyOnce, setReadyOnce] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const voiceOwner = useRef(Symbol("story-video"));
  const needsLoad = status === "loading" || status === "idle";
  const failed = status === "error" || (needsLoad && timedOut);

  useEffect(() => {
    player.muted = !preferences.sound;
  }, [player, preferences.sound]);

  useEffect(() => {
    const owner = voiceOwner.current;
    appAudio.narration(owner, isPlaying && preferences.sound);
    return () => appAudio.narration(owner, false);
  }, [isPlaying, preferences.sound]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") player.pause();
    });
    return () => subscription.remove();
  }, [player]);

  useEffect(() => {
    if (status !== "readyToPlay" || readyOnce) return;
    setReadyOnce(true);
    if (startTime > 0 && startTime < player.duration) player.currentTime = startTime;
  }, [player, status, readyOnce, startTime]);

  useEffect(() => {
    if (!needsLoad) {
      setTimedOut(false);
      return;
    }
    const timeout = setTimeout(() => setTimedOut(true), 25000);
    return () => clearTimeout(timeout);
  }, [needsLoad]);

  useEventListener(player, "playToEnd", onFinished);

  return (
    <View style={styles.videoShell}>
      <VideoView
        testID="video-story-player"
        player={player}
        nativeControls={readyOnce && !failed}
        contentFit="contain"
        fullscreenOptions={{ enable: true, orientation: Platform.OS === "android" ? "default" : "landscape" }}
        playsInline
        surfaceType="textureView"
        style={styles.videoView}
      />
      {!readyOnce && poster != null && (
        <Image
          source={poster}
          resizeMode="cover"
          style={styles.videoLoadingPoster}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      )}
      {needsLoad && !failed && (
        <View
          pointerEvents="none"
          style={[styles.videoOverlay, !readyOnce && styles.videoOverlayShade]}
        >
          <CompactMediaStatus
            state="loading"
            kind="video"
            message={readyOnce ? "Buffering…" : "Loading video…"}
          />
        </View>
      )}
      {failed && (
        <View style={[styles.videoOverlay, styles.videoOverlayShade]}>
          <TextLabel size={15} weight="extra" color="#FFFFFF">
            Video unavailable
          </TextLabel>
          <Tap
            label="Retry video"
            onPress={() => onRetry(player.currentTime || startTime)}
            style={styles.videoRetry}
          >
            <Icon name="refresh" size={17} color="#FFFFFF" />
            <TextLabel size={13} weight="extra" color="#FFFFFF">Try again</TextLabel>
          </Tap>
        </View>
      )}
    </View>
  );
}

export function StoryPager({
  page,
  total,
  onPrevious,
  onNext,
}: {
  page: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <View style={styles.storyPager}>
      <Tap
        label="Previous scene"
        sound={null}
        disabled={page === 0}
        onPress={onPrevious}
        style={styles.pagerButton}
      >
        <Icon name="play-skip-back" size={20} color={colors.ink} />
      </Tap>
      <View style={styles.pagerCopy}>
        <TextLabel size={13} weight="extra">
          Scene {page + 1} of {total}
        </TextLabel>
        <View
          style={styles.pagerDots}
          importantForAccessibility="no-hide-descendants"
        >
          {Array.from({ length: total }, (_, index) => (
            <View
              key={`story-page-${index}`}
              style={[styles.pagerDot, index === page && styles.pagerDotActive]}
            />
          ))}
        </View>
      </View>
      <Tap
        label={page === total - 1 ? "Finish story" : "Next scene"}
        sound={null}
        onPress={onNext}
        style={[styles.pagerButton, styles.pagerButtonPrimary]}
      >
        <Icon
          name={page === total - 1 ? "checkmark" : "play-skip-forward"}
          size={20}
          color="#FFFFFF"
        />
      </Tap>
    </View>
  );
}

export function AudioPoemPlayer({
  source,
  story,
  onFinished,
  immersive = false,
}: {
  source?: AudioSource;
  story: Story;
  onFinished?: () => void;
  immersive?: boolean;
}) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const player = useAudioPlayer(source ?? null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const { progress: preferences } = useApp();
  const voiceOwner = useRef(Symbol("poem-voice"));
  useEffect(() => {
    appAudio.narration(voiceOwner.current, status.playing);
    return () => appAudio.narration(voiceOwner.current, false);
  }, [status.playing]);
  useEffect(() => {
    player.muted = !preferences.sound;
    if (!preferences.sound) player.pause();
  }, [player, preferences.sound]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state !== "active") player.pause();
    });
    return () => subscription.remove();
  }, [player]);
  const [error, setError] = useState(false);
  const [trackWidth, setTrackWidth] = useState(1);
  const completionReported = useRef(false);
  const startedSource = useRef<AudioSource | null>(null);
  const hasSource = source != null;
  const duration = Math.max(status.duration || 0, 0);
  const progress =
    duration > 0 ? Math.min(status.currentTime / duration, 1) : 0;
  const playerState: ReaderState = !hasSource
    ? "empty"
    : error || status.playbackState === "error"
      ? "error"
      : !status.isLoaded || status.isBuffering
        ? "loading"
        : "ready";
  const immersiveArtworkWidth = Math.min(
    340,
    Math.max(
      180,
      Math.min(
        windowWidth - (windowWidth < 500 ? 76 : 120),
        (windowHeight - 254) * 0.8,
      ),
    ),
  );

  useEffect(() => {
    if (status.didJustFinish && !completionReported.current) {
      completionReported.current = true;
      onFinished?.();
    }
  }, [onFinished, status.didJustFinish]);

  useEffect(() => {
    if (!preferences.sound || !hasSource || startedSource.current === source) return;

    startedSource.current = source ?? null;
    try {
      playAudioSafely(player, () => setError(true));
    } catch {
      setError(true);
    }
  }, [hasSource, player, source, preferences.sound]);

  const seek = (seconds: number) => {
    if (!hasSource) return;
    setError(false);
    player
      .seekTo(Math.max(0, Math.min(seconds, duration || seconds)))
      .catch(() => setError(true));
  };

  const togglePlayback = () => {
    if (!hasSource || !preferences.sound) return;
    setError(false);
    try {
      if (status.playing) {
        player.pause();
      } else if (status.didJustFinish) {
        player.seekTo(0).then(() => playAudioSafely(player, () => setError(true))).catch(() => setError(true));
      } else {
        playAudioSafely(player, () => setError(true));
      }
    } catch {
      setError(true);
    }
  };

  const seekFromPress = (event: GestureResponderEvent) => {
    if (!duration) return;
    seek((event.nativeEvent.locationX / trackWidth) * duration);
  };

  return (
    <View
      style={[styles.spotifyCard, immersive && styles.spotifyCardImmersive]}
      testID="audio-poem-player"
    >
      <View style={[styles.spotifyTopRow, immersive && styles.spotifyTopRowImmersive]}>
        <View
          accessible
          accessibilityLabel={`${story.title} poster`}
          style={[
            styles.albumArt,
            immersive && {
              width: "100%",
              maxWidth: immersiveArtworkWidth,
              height: undefined,
              aspectRatio: 4 / 5,
            },
          ]}
        >
          <PoemPoster
            story={story}
            aspectRatio={4 / 5}
            showTitle={false}
            style={styles.albumScene}
          />
        </View>
      </View>

      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel="Poem playback position"
        accessibilityValue={{
          min: 0,
          max: Math.round(duration),
          now: Math.round(status.currentTime),
          text: `${formatTime(status.currentTime)} of ${formatTime(duration)}`,
        }}
        accessibilityActions={[
          { name: "decrement", label: "Back 10 seconds" },
          { name: "increment", label: "Forward 10 seconds" },
        ]}
        onAccessibilityAction={(event) =>
          seek(
            status.currentTime +
              (event.nativeEvent.actionName === "increment" ? 10 : -10),
          )
        }
        disabled={!hasSource || !duration}
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        onPress={seekFromPress}
        style={[styles.spotifyTrack, immersive && styles.spotifyTrackImmersive]}
      >
        <View
          style={[styles.spotifyTrackFill, { width: `${progress * 100}%` }]}
        />
      </Pressable>
      <View style={styles.spotifyTimeRow}>
        <TextLabel size={10} weight="extra" color="#B7BDD8">
          {formatTime(status.currentTime)}
        </TextLabel>
        <TextLabel size={10} weight="extra" color="#B7BDD8">
          {hasSource ? formatTime(duration) : "MP3 needed"}
        </TextLabel>
      </View>

      <View style={styles.spotifyControls}>
        <Tap
          label="Back 10 seconds"
          disabled={!preferences.sound || !hasSource || playerState === "loading"}
          onPress={() => seek(status.currentTime - 10)}
          style={styles.spotifySkipButton}
        >
          <Icon name="play-skip-back" size={22} color="#FFFFFF" />
        </Tap>
        <Tap
          label={
            hasSource
              ? status.playing
                ? "Pause poem"
                : "Play poem"
              : "MP3 not added yet"
          }
          accessibilityHint={
            hasSource
              ? "Controls poem playback"
              : "Add an MP3 source to enable playback"
          }
          disabled={!preferences.sound || !hasSource || playerState === "loading"}
          onPress={togglePlayback}
          style={styles.spotifyPlayButton}
        >
          {playerState === "loading" ? (
            <ActivityIndicator color={storyTokens.color.media} />
          ) : (
            <Icon
              name={status.playing ? "pause" : "play"}
              size={27}
              color={storyTokens.color.media}
            />
          )}
        </Tap>
        <Tap
          label="Forward 10 seconds"
          disabled={!preferences.sound || !hasSource || playerState === "loading"}
          onPress={() => seek(status.currentTime + 10)}
          style={styles.spotifySkipButton}
        >
          <Icon name="play-skip-forward" size={22} color="#FFFFFF" />
        </Tap>
      </View>
      {playerState === "error" && (
        <CompactMediaStatus
          state="error"
          kind="audio"
          onRetry={() => {
            setError(false);
            if (source != null) player.replace(source);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  compactStatus: {
    minHeight: 31,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#111632CC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  videoShell: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: storyTokens.radius.media,
    overflow: "hidden",
    backgroundColor: "#15152C",
    position: "relative",
  },
  videoView: { width: "100%", height: "100%" },
  videoLoadingPoster: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  videoOverlayShade: { backgroundColor: "#101226B8" },
  videoRetry: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
    backgroundColor: storyTokens.color.media,
  },
  videoPoster: { borderRadius: 0 },
  videoShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#10123520",
  },
  videoTopBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    minHeight: 28,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#241054D9",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  centerPlay: {
    position: "absolute",
    alignSelf: "center",
    top: "34%",
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: storyTokens.color.media,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 3,
  },
  videoControlBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 41,
    backgroundColor: "#101226E8",
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  videoTrack: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#FFFFFF5C",
  },
  videoTrackStart: {
    width: 5,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#F05A67",
  },
  videoStatusPosition: { position: "absolute", top: 9, right: 9 },
  storyPager: {
    minHeight: 64,
    borderRadius: storyTokens.radius.control,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: storyTokens.color.line,
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pagerButton: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: storyTokens.color.mediaSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  pagerButtonPrimary: { backgroundColor: storyTokens.color.media },
  pagerCopy: { flex: 1, minWidth: 0, alignItems: "center" },
  pagerDots: { flexDirection: "row", gap: 5, marginTop: 5 },
  pagerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: storyTokens.color.videoLine,
  },
  pagerDotActive: { width: 18, backgroundColor: storyTokens.color.media },
  spotifyCard: {
    width: "100%",
    borderRadius: storyTokens.radius.card,
    backgroundColor: "#171D43",
    padding: 16,
    shadowColor: storyTokens.shadow.color,
    shadowOpacity: 0.14,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 7 },
    elevation: 5,
  },
  spotifyCardImmersive: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  spotifyTopRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  spotifyTopRowImmersive: {
    flexDirection: "column",
    justifyContent: "center",
  },
  spotifySkipButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF18",
  },
  albumArt: {
    width: 116,
    height: 116,
    flexShrink: 0,
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
  },
  albumScene: { borderRadius: 20 },
  spotifyTrack: {
    width: "100%",
    height: 5,
    borderRadius: 999,
    backgroundColor: "#FFFFFF33",
    overflow: "hidden",
    marginTop: 16,
  },
  spotifyTrackImmersive: { marginTop: 24 },
  spotifyTrackFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: storyTokens.color.media,
  },
  spotifyTimeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  spotifyControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  spotifyPlayButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
});
