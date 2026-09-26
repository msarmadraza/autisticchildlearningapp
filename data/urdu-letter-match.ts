export type UrduLetterMatchObjectKey =
  | "pomegranate"
  | "cat"
  | "kite"
  | "butterfly"
  | "airplane"
  | "moon"
  | "tree"
  | "train"
  | "apple"
  | "rabbit"
  | "lion"
  | "elephant"
  | "parrot"
  | "duck"
  | "nose";

export type UrduLetterMatchPair = {
  /** Stable id for progress, React keys and analytics. */
  id: string;
  /** The selectable card id on the Urdu-letter side of the board. */
  letterId: string;
  /** The selectable card id on the picture-object side of the board. */
  objectId: string;
  letter: string;
  word: string;
  objectKey: UrduLetterMatchObjectKey;
  /** Concise English object name for screen-reader labels. */
  accessibilityName: string;
};

export type UrduLetterMatchPage = {
  id: string;
  stage: number;
  /** Brief Urdu stage label; the game may hide it in its minimal layout. */
  title: string;
  pairs: readonly UrduLetterMatchPair[];
};

export type UrduLetterMatchRandom = () => number;

const pair = (
  id: string,
  letter: string,
  word: string,
  objectKey: UrduLetterMatchObjectKey,
  accessibilityName: string,
): UrduLetterMatchPair => ({
  id,
  letterId: `letter-${id}`,
  objectId: `object-${id}`,
  letter,
  word,
  objectKey,
  accessibilityName,
});

/**
 * Five short stages keep each board readable for young children while
 * revisiting the same interaction without overloading the screen.
 */
export const urduLetterMatchPages: readonly UrduLetterMatchPage[] = [
  {
    id: "stage-one",
    stage: 1,
    title: "پہلا مرحلہ",
    pairs: [
      pair("alif-pomegranate", "ا", "انار", "pomegranate", "pomegranate"),
      pair("bay-cat", "ب", "بلی", "cat", "cat"),
      pair("pay-kite", "پ", "پتنگ", "kite", "kite"),
    ],
  },
  {
    id: "stage-two",
    stage: 2,
    title: "دوسرا مرحلہ",
    pairs: [
      pair("tay-butterfly", "ت", "تتلی", "butterfly", "butterfly"),
      pair("jeem-airplane", "ج", "جہاز", "airplane", "airplane"),
      pair("chay-moon", "چ", "چاند", "moon", "moon"),
    ],
  },
  {
    id: "stage-three",
    stage: 3,
    title: "تیسرا مرحلہ",
    pairs: [
      pair("daal-tree", "د", "درخت", "tree", "tree"),
      pair("ray-train", "ر", "ریل", "train", "train"),
      pair("seen-apple", "س", "سیب", "apple", "apple"),
    ],
  },
  {
    id: "stage-four",
    stage: 4,
    title: "چوتھا مرحلہ",
    pairs: [
      pair("khay-rabbit", "خ", "خرگوش", "rabbit", "rabbit"),
      pair("sheen-lion", "ش", "شیر", "lion", "lion"),
      pair("hay-elephant", "ہ", "ہاتھی", "elephant", "elephant"),
    ],
  },
  {
    id: "stage-five",
    stage: 5,
    title: "پانچواں مرحلہ",
    pairs: [
      pair("toay-parrot", "ط", "طوطا", "parrot", "parrot"),
      pair("bay-duck", "ب", "بطخ", "duck", "duck"),
      pair("noon-nose", "ن", "ناک", "nose", "nose"),
    ],
  },
];

export const URDU_LETTER_MATCH_PAIRS_PER_PAGE = 3;
export const URDU_LETTER_MATCH_PAGE_TOTAL = urduLetterMatchPages.length;
export const URDU_LETTER_MATCH_TOTAL = urduLetterMatchPages.reduce(
  (total, page) => total + page.pairs.length,
  0,
);

function randomUnit(random: UrduLetterMatchRandom): number {
  const value = random();
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(0.999_999, value));
}

/**
 * Returns an object-card order in which no picture begins opposite its own
 * authored letter. A randomized cyclic shift is a guaranteed derangement for
 * this three-pair board and avoids retry loops with seeded or constant RNGs.
 */
export function createObjectOrder(
  page: UrduLetterMatchPage,
  random: UrduLetterMatchRandom = Math.random,
): UrduLetterMatchPair[] {
  const objects = [...page.pairs];
  if (objects.length < 2) return objects;

  const shift = 1 + Math.floor(randomUnit(random) * (objects.length - 1));
  return objects.map((_, index) => objects[(index + shift) % objects.length]);
}

export function isCorrectUrduLetterMatch(
  letterId: string,
  objectId: string,
): boolean {
  return urduLetterMatchPages.some((page) =>
    page.pairs.some(
      (candidate) =>
        candidate.letterId === letterId && candidate.objectId === objectId,
    ),
  );
}

export function clampUrduLetterMatchPage(value?: number | null): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(
    0,
    Math.min(urduLetterMatchPages.length - 1, Math.trunc(value as number)),
  );
}
