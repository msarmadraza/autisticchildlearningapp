import { useCallback, useState } from "react";
import { useRecordedLessonAudio } from "./useRecordedLessonAudio";

type CueState = {
  source: number | null;
  token: number;
};

export default function useRecordedGameAudio(enabled: boolean) {
  const [cue, setCue] = useState<CueState>({ source: null, token: 0 });
  const audio = useRecordedLessonAudio(
    cue.source,
    enabled,
    true,
    cue.token,
    80,
  );

  const play = useCallback((source: number) => {
    setCue((current) => ({ source, token: current.token + 1 }));
  }, []);

  return {
    play,
    stop: audio.stop,
    replay: audio.replay,
    status: audio.status,
  };
}
