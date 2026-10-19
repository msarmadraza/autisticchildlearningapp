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
  ["angoor", "انگور", "Angoor", "Grapes", "learning-3d:grapes", "#8660AC"],
  ["anda", "انڈا", "Anda", "Egg", "learning-3d:egg", "#9F6A38"],
  ["seb", "سیب", "Seb", "Apple", "letter-art:18", "#C94F4B"],
  ["aam", "آم", "Aam", "Mango", "letter-art:1", "#AA761A"],
  ["kela", "کیلا", "Kela", "Banana", "learning-3d:banana", "#AA761A"],
  [
    "tarbooz",
    "تربوز",
    "Tarbooz",
    "Watermelon",
    "learning-3d:watermelon",
    "#448969",
  ],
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
