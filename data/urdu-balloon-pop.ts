export type UrduBalloonColor = {
  top: string;
  bottom: string;
  edge: string;
  shadow: string;
};

export type UrduBalloonChoice = {
  id: string;
  letter: string;
  color: UrduBalloonColor;
  /** Small deterministic differences keep the four balloons from moving in sync. */
  motion: {
    delayMs: number;
    durationMs: number;
    swayPx: number;
  };
};

/** Ionicons glyphs verified against the version bundled with this app. */
export type UrduBalloonObjectIcon =
  | "airplane"
  | "flower"
  | "glasses"
  | "leaf"
  | "moon"
  | "nutrition"
  | "paper-plane"
  | "paw"
  | "train";

export type UrduBalloonLearningObject = {
  /** A familiar Urdu word that begins with the round's target letter. */
  word: string;
  /** Short English label used by screen readers alongside the Urdu word. */
  accessibilityName: string;
  icon: UrduBalloonObjectIcon;
};

export type UrduBalloonRound = {
  id: string;
  target: string;
  choices: UrduBalloonChoice[];
  focus: "first-look" | "dot-family" | "shape-family";
  object: UrduBalloonLearningObject;
};

export type UrduBalloonRandom = () => number;

/**
 * A responsive spawn description. `xRatio` is the balloon's horizontal
 * centre within the playfield, while `startDepthRatio` is the extra distance
 * below its bottom edge measured in balloon sizes. Keeping those values
 * normalized lets the component use the same wave on phones and tablets.
 */
export type UrduBalloonWaveItem = {
  choice: UrduBalloonChoice;
  laneIndex: number;
  xRatio: number;
  sizeScale: number;
  startDepthRatio: number;
  motion: {
    delayMs: number;
    durationMs: number;
    swayPx: number;
    swayDurationMs: number;
  };
};

export type UrduBalloonPopProgress = {
  currentRound: number;
  totalRounds: number;
  completedRounds: number;
  targetLetter: string;
  mistakes: number;
};

export type UrduBalloonPopResult = {
  completedRounds: number;
  totalRounds: number;
  mistakes: number;
  accuracy: number;
  masteredLetters: string[];
};

/** Repetition keeps each target meaningful without making a round feel long. */
export const URDU_BALLOON_HITS_TO_MASTER = 3;

/** The wave generator always leaves at least this much normalized centre gap. */
export const URDU_BALLOON_MIN_CENTER_GAP = 0.215;

const waveLeftEdge = 0.1;
const waveRightEdge = 0.89;

const waveMotionProfiles = [
  {
    delayMs: 0,
    durationMs: 6_200,
    swayPx: 9,
    swayDurationMs: 1_150,
    startDepthRatio: 0.3,
    sizeScale: 0.76,
  },
  {
    delayMs: 120,
    durationMs: 7_250,
    swayPx: 15,
    swayDurationMs: 1_650,
    startDepthRatio: 0.64,
    sizeScale: 0.82,
  },
  {
    delayMs: 280,
    durationMs: 8_150,
    swayPx: 21,
    swayDurationMs: 2_050,
    startDepthRatio: 0.96,
    sizeScale: 0.87,
  },
  {
    delayMs: 450,
    durationMs: 6_800,
    swayPx: 12,
    swayDurationMs: 1_390,
    startDepthRatio: 1.22,
    sizeScale: 0.79,
  },
] as const;

function randomUnit(random: UrduBalloonRandom): number {
  const value = random();
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(0.999_999, value));
}

function shuffleCopy<T>(items: readonly T[], random: UrduBalloonRandom): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(randomUnit(random) * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

/**
 * Distributes the spare horizontal room between both edges and all three
 * gaps. Every wave remains tap-safe, but its silhouette is deliberately
 * uneven instead of snapping to four recurring quarter-width columns.
 */
function createIrregularCentres(random: UrduBalloonRandom): number[] {
  const requiredWidth = URDU_BALLOON_MIN_CENTER_GAP * 3;
  const spareWidth = waveRightEdge - waveLeftEdge - requiredWidth;
  const weights = Array.from(
    { length: 5 },
    (_, index) => 0.18 + randomUnit(random) + index * 0.013,
  );
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  const allocations = weights.map(
    (value) => (value / totalWeight) * spareWidth,
  );
  const centres = [waveLeftEdge + allocations[0]];

  for (let index = 1; index < 4; index += 1) {
    centres.push(
      centres[index - 1] + URDU_BALLOON_MIN_CENTER_GAP + allocations[index],
    );
  }

  return centres;
}

/**
 * Builds one lively wave from a round without mutating its authored choices.
 * Every call reshuffles the answer and distractors and varies the entry depth,
 * scale, timing and sway. Pass a seeded random function in tests/replays; real
 * play intentionally defaults to `Math.random` so repeat waves do not line up.
 */
export function createUrduBalloonWave(
  roundItem: UrduBalloonRound,
  random: UrduBalloonRandom = Math.random,
): UrduBalloonWaveItem[] {
  const shuffledChoices = shuffleCopy(roundItem.choices, random);
  const shuffledProfiles = shuffleCopy(waveMotionProfiles, random);
  const centres = createIrregularCentres(random);

  return shuffledChoices.map((choice, laneIndex) => {
    const profile = shuffledProfiles[laneIndex];

    return {
      choice,
      laneIndex,
      xRatio: centres[laneIndex],
      sizeScale: profile.sizeScale + (randomUnit(random) - 0.5) * 0.02,
      startDepthRatio: profile.startDepthRatio + randomUnit(random) * 0.12,
      motion: {
        delayMs: profile.delayMs + Math.round(randomUnit(random) * 150),
        durationMs: profile.durationMs + Math.round(randomUnit(random) * 520),
        swayPx: profile.swayPx + Math.round(randomUnit(random) * 4),
        swayDurationMs:
          profile.swayDurationMs + Math.round(randomUnit(random) * 240),
      },
    };
  });
}

const colors = {
  cherry: {
    top: "#FF8A9A",
    bottom: "#EF426B",
    edge: "#C93158",
    shadow: "#9D2344",
  },
  sky: {
    top: "#76D8FF",
    bottom: "#279DD8",
    edge: "#167BB2",
    shadow: "#17638C",
  },
  sun: {
    top: "#FFD966",
    bottom: "#F5A623",
    edge: "#D98612",
    shadow: "#A9660D",
  },
  grape: {
    top: "#C09BFF",
    bottom: "#825ED8",
    edge: "#6543B8",
    shadow: "#4D338B",
  },
  mint: {
    top: "#88E5BE",
    bottom: "#38B782",
    edge: "#239468",
    shadow: "#197252",
  },
} satisfies Record<string, UrduBalloonColor>;

const palette = [
  colors.cherry,
  colors.sky,
  colors.sun,
  colors.grape,
  colors.mint,
];

function round(
  id: string,
  target: string,
  letters: [string, string, string, string],
  focus: UrduBalloonRound["focus"],
  colorOffset: number,
  object: UrduBalloonLearningObject,
): UrduBalloonRound {
  return {
    id,
    target,
    focus,
    object,
    choices: letters.map((letter, index) => ({
      id: `${id}-${index}`,
      letter,
      color: palette[(index + colorOffset) % palette.length],
      motion: {
        delayMs: (index * 170 + colorOffset * 65) % 580,
        durationMs: 5700 + ((index * 430 + colorOffset * 210) % 1350),
        swayPx: 7 + ((index + colorOffset) % 4) * 2,
      },
    })),
  };
}

/**
 * A complete short session. Early rounds use very different silhouettes;
 * later rounds intentionally compare Urdu dot and shape families.
 * Choice order changes every round so the answer never occupies one lane.
 */
export const urduBalloonPopRounds: UrduBalloonRound[] = [
  round("alif", "ا", ["م", "ا", "ب", "و"], "first-look", 0, {
    word: "انار",
    accessibilityName: "pomegranate",
    icon: "nutrition",
  }),
  round("bay", "ب", ["ا", "پ", "و", "ب"], "first-look", 1, {
    word: "بلی",
    accessibilityName: "cat",
    icon: "paw",
  }),
  round("pay", "پ", ["پ", "ب", "ت", "ٹ"], "dot-family", 2, {
    word: "پتنگ",
    accessibilityName: "kite",
    icon: "paper-plane",
  }),
  round("tay", "ت", ["پ", "ٹ", "ت", "ب"], "dot-family", 3, {
    word: "تتلی",
    accessibilityName: "butterfly",
    icon: "flower",
  }),
  round("jeem", "ج", ["ح", "ج", "خ", "چ"], "shape-family", 4, {
    word: "جہاز",
    accessibilityName: "airplane",
    icon: "airplane",
  }),
  round("chay", "چ", ["ج", "خ", "ح", "چ"], "dot-family", 0, {
    word: "چاند",
    accessibilityName: "moon",
    icon: "moon",
  }),
  round("daal", "د", ["ڈ", "ر", "د", "و"], "shape-family", 1, {
    word: "درخت",
    accessibilityName: "tree",
    icon: "leaf",
  }),
  round("ray", "ر", ["ر", "ڑ", "د", "ز"], "shape-family", 2, {
    word: "ریل",
    accessibilityName: "train",
    icon: "train",
  }),
  round("seen", "س", ["ص", "ش", "ث", "س"], "shape-family", 3, {
    word: "سیب",
    accessibilityName: "apple",
    icon: "nutrition",
  }),
  round("sheen", "ش", ["س", "ش", "ص", "ض"], "dot-family", 4, {
    word: "شیر",
    accessibilityName: "lion",
    icon: "paw",
  }),
  round("ain", "ع", ["غ", "ف", "ع", "ق"], "shape-family", 0, {
    word: "عینک",
    accessibilityName: "glasses",
    icon: "glasses",
  }),
  round("ghain", "غ", ["غ", "ع", "ق", "ف"], "dot-family", 1, {
    word: "غزال",
    accessibilityName: "gazelle",
    icon: "paw",
  }),
];

export function clampUrduBalloonRound(value: number | undefined): number {
  const safeValue = Number.isFinite(value) ? Math.trunc(value as number) : 0;
  return Math.max(0, Math.min(urduBalloonPopRounds.length - 1, safeValue));
}

export function isTargetBalloon(
  roundItem: UrduBalloonRound,
  choiceId: string,
): boolean {
  return roundItem.choices.some(
    (choice) => choice.id === choiceId && choice.letter === roundItem.target,
  );
}

export function calculateBalloonAccuracy(
  completedRounds: number,
  mistakes: number,
): number {
  const attempts = Math.max(0, completedRounds) + Math.max(0, mistakes);
  if (attempts === 0) return 100;
  return Math.round((Math.max(0, completedRounds) / attempts) * 100);
}
