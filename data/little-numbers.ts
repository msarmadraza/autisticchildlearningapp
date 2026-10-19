import type { LearningItem } from "./learning";
import audioTimingData from "./little-number-audio-timings.json";

export type LittleNumber = LearningItem & {
  id: string;
  value: number;
  digit: string;
  letter: string;
  urduNumeral: string;
  accent: string;
  artIndex: number;
  objectSingular: string;
  objectPlural: string;
};

export type LittleNumberAudioTiming = {
  countStartsMs: number[];
  durationMs: number;
};

export const littleNumberAudioTimings =
  audioTimingData as LittleNumberAudioTiming[];

export function countedNumberAtTime(index: number, elapsedMs: number): number {
  const timing = littleNumberAudioTimings[index];
  if (!timing || !Number.isFinite(elapsedMs)) return 0;
  const time = Math.max(0, elapsedMs);
  return timing.countStartsMs.reduce(
    (count, start) => count + (time >= start ? 1 : 0),
    0,
  );
}

const entries = [
  ["۱", "ایک", "Aik", "One", "#F25444", 18, "apple", "apples"],
  ["۲", "دو", "Do", "Two", "#F4AE21", 1, "mango", "mangoes"],
  ["۳", "تین", "Teen", "Three", "#F26684", 4, "butterfly", "butterflies"],
  ["۴", "چار", "Chaar", "Four", "#A13CE2", 3, "kite", "kites"],
  ["۵", "پانچ", "Paanch", "Five", "#EF9B21", 31, "fish", "fish"],
  ["۶", "چھ", "Chhe", "Six", "#81B835", 22, "parrot", "parrots"],
  ["۷", "سات", "Saat", "Seven", "#F36B86", 25, "balloon", "balloons"],
  ["۸", "آٹھ", "Aath", "Eight", "#159CD9", 7, "aeroplane", "aeroplanes"],
  ["۹", "نو", "Nau", "Nine", "#F27387", 36, "flower", "flowers"],
  ["۱۰", "دس", "Das", "Ten", "#EEC421", 30, "lemon", "lemons"],
] as const;

export const littleNumbers: LittleNumber[] = entries.map(
  (
    [
      urduNumeral,
      urdu,
      roman,
      english,
      accent,
      artIndex,
      objectSingular,
      objectPlural,
    ],
    index,
  ) => ({
    id: `number-${index + 1}`,
    value: index + 1,
    digit: String(index + 1),
    letter: urduNumeral,
    urduNumeral,
    urdu,
    roman,
    english,
    accent,
    artIndex,
    objectSingular,
    objectPlural,
    picture: `number-count:${index + 1}`,
  }),
);

// Shift the whole window at either end so every available card stays filled.
export function numberWindow(index: number, visibleCount = 10): number[] {
  const active = Math.min(
    littleNumbers.length - 1,
    Math.max(0, Number.isFinite(index) ? Math.trunc(index) : 0),
  );
  const count = Math.max(
    1,
    Math.min(
      littleNumbers.length,
      Number.isFinite(visibleCount)
        ? Math.trunc(visibleCount)
        : littleNumbers.length,
    ),
  );
  const start = Math.max(
    0,
    Math.min(active - Math.floor(count / 2), littleNumbers.length - count),
  );
  return Array.from({ length: count }, (_, slot) => start + slot);
}

export function numberActivityLayout(width: number, height: number) {
  const short = height < 440;
  const compact = height < 800;
  const edge = short ? 10 : compact ? 18 : 24;
  const contentWidth = Math.max(0, Math.min(width - edge * 2, 1420));
  const gap = short ? 8 : compact ? 12 : 24;
  const boardWidth = Math.max(
    0,
    Math.min(
      contentWidth * (short ? 0.92 : compact ? 0.86 : 0.84),
      height * (short ? 1.9 : compact ? 1.23 : 1.26),
      1160,
    ),
  );
  const guideWidth = Math.min(
    short ? 160 : compact ? 200 : 250,
    contentWidth * (short ? 0.16 : 0.18),
  );
  const controlHeight = short ? 56 : compact ? 74 : 108;
  const tabsHeight = short ? 50 : compact ? 68 : 96;
  const tabsBoardGap = short ? 6 : compact ? 8 : 10;
  const tabGap = short ? 5 : 8;
  const menuWidth = Math.max(0, boardWidth - (short ? 8 : 12));
  const minTabWidth = short ? 44 : compact ? 54 : 64;
  const visibleCount = Math.max(
    1,
    Math.min(
      littleNumbers.length,
      Math.floor((menuWidth + tabGap) / (minTabWidth + tabGap)),
    ),
  );
  const tabWidth = Math.max(
    0,
    (menuWidth - tabGap * (visibleCount - 1)) / visibleCount,
  );
  const tabsWidth = tabWidth * visibleCount + tabGap * (visibleCount - 1);
  const boardHeight = Math.max(
    0,
    Math.min(
      height - edge * 2 - tabsHeight - tabsBoardGap - controlHeight - gap,
      boardWidth / (compact ? 2.05 : 1.9),
      540,
    ),
  );
  const boardPadding = short ? 12 : compact ? 18 : 26;
  const innerWidth = Math.max(0, boardWidth - boardPadding * 2);
  const innerHeight = Math.max(0, boardHeight - boardPadding * 2);
  const wordHeight = Math.min(
    innerHeight * 0.25,
    short ? 44 : compact ? 56 : 78,
  );
  const lessonWidth = Math.max(0, innerWidth - 2);

  return {
    short,
    compact,
    edge,
    gap,
    contentWidth,
    guideWidth,
    boardWidth,
    boardHeight,
    tabsHeight,
    tabsWidth,
    visibleCount,
    tabWidth,
    tabGap,
    tabsBoardGap,
    controlHeight,
    controlsHeight: controlHeight,
    sceneHeight: tabsHeight + tabsBoardGap + boardHeight + controlHeight + gap,
    boardPadding,
    numeralWidth: lessonWidth * 0.48,
    numeralHeight: innerHeight,
    countWidth: lessonWidth * 0.52,
    countHeight: Math.max(0, innerHeight - wordHeight),
    wordHeight,
    wordSize: short ? 28 : compact ? 36 : 46,
  };
}

// Five objects form the first row; a second row makes quantities 6–10 easy to count.
export function countingGrid(value: number, width: number, height: number) {
  const count = Math.min(
    littleNumbers.length,
    Math.max(0, Number.isFinite(value) ? Math.trunc(value) : 0),
  );
  const rows: number[][] = [];
  for (let start = 0; start < count; start += 5) {
    rows.push(
      Array.from({ length: Math.min(5, count - start) }, (_, n) => start + n),
    );
  }
  if (count === 0) return { rows, itemSize: 0, gap: 0 };

  const columns = Math.min(count, 5);
  const safeWidth = Math.max(0, width);
  const safeHeight = Math.max(0, height);
  const gap = Math.min(
    12,
    safeWidth / (columns * 12),
    safeHeight / (rows.length * 12),
  );
  const itemSize = Math.max(
    0,
    Math.min(
      (safeWidth - gap * (columns - 1)) / columns,
      (safeHeight - gap * (rows.length - 1)) / rows.length,
      220,
    ),
  );
  return { rows, itemSize, gap };
}
