import type { LearningItem } from "./learning";
import { littleLetters } from "./little-letters";

export type WordCue = "word" | "spelling";
export type WordAudioCue = {
  lessonId: string;
  kind: WordCue;
  /** Letter IDs in spoken (right-to-left reading) order. */
  letterIds: string[];
};
export type LittleWord = LearningItem & {
  id: string;
  accent: string;
  letters: { id: string; letter: string; name: string }[];
};

const entries = [
  ["anda", "انڈا", "Anda", "Egg", "🥚", "#9F6A38"],
  ["seb", "سیب", "Seb", "Apple", "letter-art:18", "#C94F4B"],
  ["aam", "آم", "Aam", "Mango", "letter-art:1", "#AA761A"],
  ["kela", "کیلا", "Kela", "Banana", "🍌", "#AA761A"],
  ["angoor", "انگور", "Angoor", "Grapes", "🍇", "#8660AC"],
  ["tarbooz", "تربوز", "Tarbooz", "Watermelon", "🍉", "#448969"],
  ["billi", "بلی", "Billi", "Cat", "letter-art:2", "#B66A4F"],
  ["titli", "تتلی", "Titli", "Butterfly", "letter-art:4", "#C6538B"],
  ["kitaab", "کتاب", "Kitaab", "Book", "letter-art:28", "#477BB4"],
  ["gulaab", "گلاب", "Gulaab", "Rose", "letter-art:29", "#C84E67"],
  ["machhli", "مچھلی", "Machhli", "Fish", "letter-art:31", "#3287A0"],
  ["phool", "پھول", "Phool", "Flower", "letter-art:36", "#A25EAF"],
] as const;

export const littleWords: LittleWord[] = entries.map(
  ([id, urdu, roman, english, picture, accent]) => ({
    id,
    urdu,
    roman,
    english,
    picture,
    accent,
    // Keep logical Unicode order; the UI lays these boxes out row-reverse.
    letters: Array.from(urdu).map((character) => {
      const letter = littleLetters.find((entry) => entry.letter === character);
      if (!letter) throw new Error(`Missing teaching letter: ${character}`);
      return { id: letter.id, letter: letter.letter, name: letter.name };
    }),
  }),
);

export function nextWordCue(cue: WordCue | null): WordCue {
  return cue === "word" ? "spelling" : "word";
}

export function wordAudioCue(item: LittleWord, kind: WordCue): WordAudioCue {
  return {
    lessonId: item.id,
    kind,
    letterIds: item.letters.map((letter) => letter.id),
  };
}

export function spellingFocusSequence(letterCount: number): number[] {
  const count = Number.isFinite(letterCount)
    ? Math.max(0, Math.trunc(letterCount))
    : 0;
  return Array.from({ length: count }, (_, index) => index);
}

export function wordActivityLayout(
  width: number,
  height: number,
  letterCount: number,
) {
  const short = height < 400;
  const compact = height < 550;
  const edge = short ? 8 : compact ? 16 : 30;
  const gap = short ? 7 : compact ? 11 : 16;
  const contentWidth = Math.max(0, Math.min(width - edge * 2, 1440));
  // The lesson cards form one calm, centered teaching column. The mascot is
  // staged independently at the lower-left instead of pushing that column off
  // centre or forcing it to stretch across the whole screen.
  const boardWidth = Math.max(
    0,
    short ? contentWidth : Math.min(contentWidth * (compact ? 0.82 : 0.7), 860),
  );
  const centeredBoardLeft = Math.max(0, (contentWidth - boardWidth) / 2);
  const boardShift = short
    ? 0
    : Math.min(compact ? 20 : 44, (contentWidth - boardWidth) * 0.16);
  const boardLeft = Math.min(
    contentWidth - boardWidth,
    centeredBoardLeft + boardShift,
  );
  const guideWidth = short ? 0 : Math.min(360, contentWidth * 0.29);
  const sceneHeight = Math.max(0, height - edge * 2);
  const controlHeight = short ? 48 : compact ? 58 : 68;
  const cardsHeight = Math.max(0, sceneHeight - controlHeight - gap * 2);
  const boardHeight = Math.max(
    0,
    Math.min(cardsHeight * 0.72, boardWidth * 0.47, short ? 150 : 480),
  );
  const letterPanelHeight = Math.max(0, cardsHeight - boardHeight);
  const padding = short ? 10 : compact ? 16 : 24;
  const innerWidth = Math.max(0, boardWidth - padding * 2);
  const topHeight = Math.max(0, boardHeight - padding * 2);
  const letterPadding = short ? 5 : compact ? 10 : 16;
  const letterInnerWidth = Math.max(0, boardWidth - letterPadding * 2);
  const tileGap = short ? 5 : compact ? 8 : 12;
  const tileSize = Math.max(
    0,
    Math.min(
      short ? 52 : compact ? 76 : 104,
      letterPanelHeight - letterPadding * 2,
      (letterInnerWidth - tileGap * (letterCount - 1)) / letterCount,
    ),
  );
  const pictureWidth = innerWidth * 0.42;
  const wordWidth = innerWidth - pictureWidth - gap;
  const wordHeight = topHeight;
  const navigationButtonWidth = Math.min(
    boardWidth * (short ? 0.29 : 0.24),
    214,
  );
  return {
    short,
    compact,
    edge,
    gap,
    contentWidth,
    guideWidth,
    boardWidth,
    boardLeft,
    boardShift,
    boardHeight,
    letterPanelHeight,
    controlHeight,
    padding,
    innerWidth,
    letterPadding,
    letterInnerWidth,
    tileGap,
    tileSize,
    topHeight,
    pictureWidth,
    pictureSize: Math.min(pictureWidth * 0.9, topHeight * 0.9, 340),
    wordWidth,
    wordHeight,
    navigationButtonWidth,
    wordSize: Math.min(wordHeight * 0.76, wordWidth * 0.44, 142),
    sceneHeight,
  };
}
