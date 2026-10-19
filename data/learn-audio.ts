import timingsJson from "./learn-audio-timings.json";

type LetterTiming = {
  wordStart: number;
  spellingStart?: number;
  finalWordStart?: number;
  durationMs: number;
};

type WordTiming = {
  spellingStart: number;
  letterStarts: number[];
  finalWordStart: number;
  durationMs: number;
};

type LearnAudioTimings = {
  letters: Record<string, LetterTiming>;
  words: Record<string, WordTiming>;
  colors: Record<string, { durationMs: number }>;
  animals: Record<string, { durationMs: number }>;
  body: Record<string, { durationMs: number }>;
  days: Record<string, { durationMs: number }>;
  months: Record<string, { durationMs: number }>;
};

export const learnAudioTimings = timingsJson as LearnAudioTimings;

export function letterCueAtTime(
  id: string,
  milliseconds: number,
): "letter" | "word" | "spelling" {
  const timing = learnAudioTimings.letters[id];
  if (!timing || !Number.isFinite(milliseconds) || milliseconds < 0)
    return "letter";
  if (timing.finalWordStart !== undefined && milliseconds >= timing.finalWordStart) return "word";
  if (timing.spellingStart !== undefined && milliseconds >= timing.spellingStart) return "spelling";
  if (milliseconds >= timing.wordStart) return "word";
  return "letter";
}

export function wordCueAtTime(
  id: string,
  milliseconds: number,
): "word" | "spelling" {
  const timing = learnAudioTimings.words[id];
  if (!timing || !Number.isFinite(milliseconds) || milliseconds < 0)
    return "word";
  return milliseconds >= timing.spellingStart &&
    milliseconds < timing.finalWordStart
    ? "spelling"
    : "word";
}

export function wordLetterAtTime(
  id: string,
  milliseconds: number,
): number | null {
  const timing = learnAudioTimings.words[id];
  if (
    !timing ||
    !Number.isFinite(milliseconds) ||
    milliseconds < timing.spellingStart ||
    milliseconds >= timing.finalWordStart
  )
    return null;
  let active: number | null = null;
  timing.letterStarts.forEach((start, index) => {
    if (milliseconds >= start) active = index;
  });
  return active;
}
