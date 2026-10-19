import type { LearningItem } from "./learning";

export type LetterCue = "letter" | "word" | "spelling";
export type LetterAudioCue = { lessonId: string; kind: LetterCue };
export type LittleLetter = LearningItem & {
  id: string;
  name: string;
  letter: string;
  art: number;
};

// Includes madd, noon ghunna, do-chashmi he and hamza as separate lessons.
// Non-initial forms use a word containing the form, not an invented initial word.
const entries = [
  ["alif", "Alif", "ا", "انار", "Anaar", "Pomegranate"],
  ["alif-madd", "Alif madd", "آ", "آم", "Aam", "Mango"],
  ["bay", "Bay", "ب", "بلی", "Billi", "Cat"],
  ["pay", "Pay", "پ", "پتنگ", "Patang", "Kite"],
  ["tay", "Tay", "ت", "تتلی", "Titli", "Butterfly"],
  ["ttay", "Ttay", "ٹ", "ٹماٹر", "Tamatar", "Tomato"],
  ["say", "Say", "ث", "ثمر", "Samar", "Fruit"],
  ["jeem", "Jeem", "ج", "جہاز", "Jahaaz", "Aeroplane"],
  ["chay", "Chay", "چ", "چمچ", "Chamach", "Spoon"],
  ["hay", "Hay", "ح", "حوض", "Hauz", "Pool"],
  ["khay", "Khay", "خ", "خرگوش", "Khargosh", "Rabbit"],
  ["daal", "Daal", "د", "درخت", "Darakht", "Tree"],
  ["ddaal", "Ddaal", "ڈ", "ڈھول", "Dhol", "Drum"],
  ["zaal", "Zaal", "ذ", "ذخیرہ", "Zakheera", "Stored provisions"],
  ["ray", "Ray", "ر", "رسی", "Rassi", "Rope"],
  ["rray", "Rray", "ڑ", "پہاڑ", "Pahaar", "Mountain"],
  ["zay", "Zay", "ز", "زرافہ", "Zaraafa", "Giraffe"],
  ["zhay", "Zhay", "ژ", "ژالہ", "Zhaala", "Hail"],
  ["seen", "Seen", "س", "سیب", "Seb", "Apple"],
  ["sheen", "Sheen", "ش", "شیر", "Sher", "Lion"],
  ["suad", "Suad", "ص", "صابن", "Saabun", "Soap"],
  ["zuad", "Zuad", "ض", "ضعیف", "Zaeef", "Elderly"],
  ["toay", "Toay", "ط", "طوطا", "Tota", "Parrot"],
  ["zoay", "Zoay", "ظ", "ظرف", "Zarf", "Vessel"],
  ["ain", "Ain", "ع", "عینک", "Ainak", "Glasses"],
  ["ghain", "Ghain", "غ", "غبارہ", "Ghubbaara", "Balloon"],
  ["fay", "Fay", "ف", "فوارہ", "Fawwaara", "Fountain"],
  ["qaaf", "Qaaf", "ق", "قلم", "Qalam", "Pen"],
  ["kaaf", "Kaaf", "ک", "کتاب", "Kitaab", "Book"],
  ["gaaf", "Gaaf", "گ", "گلاب", "Gulaab", "Rose"],
  ["laam", "Laam", "ل", "لیموں", "Lemoon", "Lemon"],
  ["meem", "Meem", "م", "مچھلی", "Machhli", "Fish"],
  ["noon", "Noon", "ن", "ناریل", "Naariyal", "Coconut"],
  ["noon-ghunna", "Noon ghunna", "ں", "ماں", "Maa", "Mother"],
  ["wao", "Wao", "و", "وین", "Van", "Van"],
  ["he", "Choti he", "ہ", "ہاتھی", "Haathi", "Elephant"],
  ["do-chashmi-he", "Do-chashmi he", "ھ", "پھول", "Phool", "Flower"],
  ["hamza", "Hamza", "ء", "آئینہ", "Aaina", "Mirror"],
  ["choti-ye", "Choti ye", "ی", "یخ", "Yakh", "Ice"],
  ["bari-ye", "Bari ye", "ے", "تکیے", "Takiye", "Pillows"],
] as const;

export const littleLetters: LittleLetter[] = entries.map(
  ([id, name, letter, urdu, roman, english], art) => ({
    id,
    name,
    letter,
    urdu,
    roman,
    english,
    art,
    picture: `letter-art:${art}`,
  }),
);

export function nextLetterCue(cue: LetterCue | null): LetterCue {
  return cue === "letter" ? "word" : cue === "word" ? "spelling" : "letter";
}

export function letterWindow(index: number, visibleCount: number): number[] {
  const active = Math.max(
    0,
    Math.min(littleLetters.length - 1, Math.trunc(index)),
  );
  const count = Math.max(
    1,
    Math.min(littleLetters.length, Math.trunc(visibleCount)),
  );
  const start = Math.max(
    0,
    Math.min(active - Math.floor(count / 2), littleLetters.length - count),
  );
  return Array.from({ length: count }, (_, slot) => start + slot);
}

// A few Urdu silhouettes sit visually below their SVG box's midpoint. Lift
// them within the Letters lesson so the teaching board and menu tabs show the
// complete form, including the lower strokes, on short landscape phones.
const lowLetterLift: Record<string, number> = {
  tay: 0.14,
  ttay: 0.14,
  say: 0.14,
  seen: 0.18,
  "choti-ye": 0.22,
  "bari-ye": 0.3,
};

export function letterLessonGlyphOffset(
  id: string,
  size: number,
  placement: "board" | "tab",
  platform = "android",
): number {
  if (platform === "web") return 0;
  const ratio = lowLetterLift[id];
  if (!ratio) return 0;
  return -size * (placement === "tab" ? 0.4 : ratio);
}

export function littleLetterLayout(width: number, height: number) {
  const short = height < 400;
  const compact = height < 550;
  const edge = short ? 12 : 24;
  const contentWidth = Math.max(240, Math.min(width - edge * 2, 1420));
  const gap = short ? 10 : 18;
  const guideWidth = contentWidth * 0.23;
  const boardWidth = contentWidth - guideWidth - gap;
  const controlHeight = short ? 56 : compact ? 68 : 92;
  const tabsHeight = short ? 48 : compact ? 58 : 78;
  const tabGap = short ? 5 : 8;
  const tabsWidth = boardWidth - 24;
  const visibleCount = Math.max(
    1,
    Math.min(
      10,
      Math.floor((tabsWidth + tabGap) / ((short ? 48 : 64) + tabGap)),
    ),
  );
  const tabWidth = (tabsWidth - tabGap * (visibleCount - 1)) / visibleCount;
  const boardHeight = Math.max(
    100,
    Math.min(
      height - edge * 2 - tabsHeight - controlHeight - gap,
      boardWidth / 1.6,
      540,
    ),
  );
  const wordHeight = Math.min(
    boardHeight * 0.3,
    short ? 52 : compact ? 66 : 92,
  );
  const pictureSize = Math.min(
    boardHeight - 28 - wordHeight,
    boardWidth * 0.43,
    330,
  );
  return {
    short,
    compact,
    edge,
    gap,
    contentWidth,
    guideWidth,
    boardWidth,
    boardHeight,
    controlHeight,
    tabsHeight,
    tabsWidth,
    tabWidth,
    tabGap,
    visibleCount,
    wordHeight,
    pictureSize: Math.max(32, pictureSize),
    letterSize: Math.min(boardHeight - 40, boardWidth * 0.44, 380),
    wordSize: Math.min(wordHeight * 0.7, short ? 32 : compact ? 40 : 54),
    sceneHeight: tabsHeight + boardHeight + controlHeight + gap,
  };
}
