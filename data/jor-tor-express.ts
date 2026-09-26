export type JorTorChoice = {
  id: string;
  character: string;
  spokenName: string;
};

export type JorTorPalette = {
  ink: string;
  pale: string;
  accent: string;
  edge: string;
};

export type JorTorRound = {
  id: string;
  word: string;
  roman: string;
  meaning: string;
  picture: string;
  /** Index in logical Unicode order; the word is displayed right-to-left. */
  missingIndex: number;
  /** Exactly three child-friendly choices, including the answer once. */
  choices: JorTorChoice[];
  palette: JorTorPalette;
  skill: "starter" | "middle" | "ending" | "aspirated";
};

export type JorTorAudioCue = {
  kind: "word" | "letter" | "success";
  text: string;
  roundId: string;
};

export type JorTorProgress = {
  currentRound: number;
  totalRounds: number;
  completedWords: number;
  placedLetters: number;
  targetLetters: number;
  mistakes: number;
  earnedStars: number;
};

export type JorTorResult = {
  completedWords: number;
  totalWords: number;
  mistakes: number;
  stars: number;
  masteredWordIds: string[];
};

const letterNames: Record<string, string> = {
  آ: "الف مد",
  ب: "بے",
  پ: "پے",
  ت: "تے",
  ٹ: "ٹے",
  د: "دال",
  ر: "رے",
  س: "سین",
  ش: "شین",
  ح: "حے",
  ف: "فے",
  ق: "قاف",
  ک: "کاف",
  گ: "گاف",
  ل: "لام",
  م: "میم",
  ن: "نون",
  و: "واو",
  ہ: "گول ہے",
  ھ: "دو چشمی ہے",
  ی: "چھوٹی یے",
  غ: "غین",
};

const choice = (
  character: string,
  roundId: string,
  index: number,
): JorTorChoice => ({
  id: `${roundId}-choice-${index}`,
  character,
  spokenName: letterNames[character] ?? character,
});

function makeRound({
  id,
  word,
  roman,
  meaning,
  picture,
  missingIndex,
  choices,
  palette,
  skill,
}: Omit<JorTorRound, "choices"> & { choices: string[] }): JorTorRound {
  const letters = Array.from(word);
  const answer = letters[missingIndex];
  if (!answer) throw new Error(`Missing-letter index is invalid for ${word}`);
  if (
    choices.length !== 3 ||
    choices.filter((item) => item === answer).length !== 1
  ) {
    throw new Error(
      `Round ${id} must include its answer exactly once in three choices`,
    );
  }
  return {
    id,
    word,
    roman,
    meaning,
    picture,
    missingIndex,
    choices: choices.map((character, index) => choice(character, id, index)),
    palette,
    skill,
  };
}

const palettes = {
  heart: {
    ink: "#8F355B",
    pale: "#FFF0F5",
    accent: "#F45F8D",
    edge: "#CD4772",
  },
  mango: {
    ink: "#8C5A10",
    pale: "#FFF5D6",
    accent: "#F3AB27",
    edge: "#D48718",
  },
  apple: {
    ink: "#8D3B45",
    pale: "#FFF0F1",
    accent: "#EF6C70",
    edge: "#CC4E55",
  },
  kitten: {
    ink: "#7C4C28",
    pale: "#FFF3E8",
    accent: "#EF8B48",
    edge: "#CC682C",
  },
  pen: {
    ink: "#315A93",
    pale: "#ECF3FF",
    accent: "#4B78D4",
    edge: "#3457A5",
  },
  water: {
    ink: "#236B91",
    pale: "#E8F8FF",
    accent: "#37A9DA",
    edge: "#217EAA",
  },
  book: {
    ink: "#62428C",
    pale: "#F5EEFF",
    accent: "#8B69D3",
    edge: "#6848A8",
  },
  flower: {
    ink: "#39704D",
    pale: "#EDF9EF",
    accent: "#55B878",
    edge: "#38955B",
  },
} satisfies Record<string, JorTorPalette>;

/**
 * An eight-round missing-letter journey. Early rounds use two-letter words, then
 * move to middle and ending letters before the final aspirated-letter contrast.
 */
export const jorTorRounds: JorTorRound[] = [
  makeRound({
    id: "dil",
    word: "دل",
    roman: "Dil",
    meaning: "Heart",
    picture: "jor-tor:dil",
    missingIndex: 0,
    choices: ["ر", "د", "و"],
    palette: palettes.heart,
    skill: "starter",
  }),
  makeRound({
    id: "aam",
    word: "آم",
    roman: "Aam",
    meaning: "Mango",
    picture: "jor-tor:aam",
    missingIndex: 1,
    choices: ["ن", "ب", "م"],
    palette: palettes.mango,
    skill: "ending",
  }),
  makeRound({
    id: "seb",
    word: "سیب",
    roman: "Seb",
    meaning: "Apple",
    picture: "jor-tor:seb",
    missingIndex: 1,
    choices: ["ش", "ی", "ن"],
    palette: palettes.apple,
    skill: "middle",
  }),
  makeRound({
    id: "billi",
    word: "بلی",
    roman: "Billi",
    meaning: "Cat",
    picture: "jor-tor:billi",
    missingIndex: 1,
    choices: ["د", "ر", "ل"],
    palette: palettes.kitten,
    skill: "middle",
  }),
  makeRound({
    id: "qalam",
    word: "قلم",
    roman: "Qalam",
    meaning: "Pen",
    picture: "jor-tor:qalam",
    missingIndex: 0,
    choices: ["ف", "ق", "ک"],
    palette: palettes.pen,
    skill: "starter",
  }),
  makeRound({
    id: "paani",
    word: "پانی",
    roman: "Paani",
    meaning: "Water",
    picture: "jor-tor:paani",
    missingIndex: 2,
    choices: ["ت", "ب", "ن"],
    palette: palettes.water,
    skill: "middle",
  }),
  makeRound({
    id: "kitaab",
    word: "کتاب",
    roman: "Kitaab",
    meaning: "Book",
    picture: "jor-tor:kitaab",
    missingIndex: 1,
    choices: ["پ", "ٹ", "ت"],
    palette: palettes.book,
    skill: "middle",
  }),
  makeRound({
    id: "phool",
    word: "پھول",
    roman: "Phool",
    meaning: "Flower",
    picture: "jor-tor:phool",
    missingIndex: 1,
    choices: ["ح", "ہ", "ھ"],
    palette: palettes.flower,
    skill: "aspirated",
  }),
];

export function jorTorStars(completedWords: number): number {
  if (completedWords >= jorTorRounds.length) return 3;
  if (completedWords >= 6) return 2;
  if (completedWords >= 3) return 1;
  return 0;
}

export function isCorrectJorTorChoice(
  round: JorTorRound,
  selected: JorTorChoice,
): boolean {
  return Array.from(round.word)[round.missingIndex] === selected.character;
}
