import type { LearningItem } from "./learning";

export type LittleColor = LearningItem & {
  id:
    | "red"
    | "yellow"
    | "purple"
    | "pink"
    | "orange"
    | "green"
    | "blue"
    | "brown";
  accent: string;
};

const entries = [
  ["red", "سرخ", "Surkh", "Red", "#FF3045"],
  ["yellow", "پیلا", "Peela", "Yellow", "#FFC928"],
  ["purple", "جامنی", "Jamni", "Purple", "#9846E8"],
  ["pink", "گلابی", "Gulabi", "Pink", "#F34E9C"],
  ["orange", "نارنجی", "Naranji", "Orange", "#FF8500"],
  ["green", "سبز", "Sabz", "Green", "#75D83F"],
  ["blue", "نیلا", "Neela", "Blue", "#2095E8"],
  ["brown", "بھورا", "Bhoora", "Brown", "#A95F3B"],
] as const;

export const littleColors: LittleColor[] = entries.map(
  ([id, urdu, roman, english, accent]) => ({
    id,
    urdu,
    roman,
    english,
    accent,
    picture: `color-card:${id}`,
  }),
);

export function colorActivityLayout(width: number, height: number) {
  const short = height < 500;
  const edge = short ? 12 : Math.max(24, Math.min(32, width * 0.019));
  const gap = short ? 8 : Math.max(12, Math.min(18, width * 0.011));
  const contentWidth = Math.max(
    0,
    Math.min(width - edge * 2, short ? 1536 : Math.min(1536, width * 0.919)),
  );
  const availableHeight = Math.max(0, height - edge * 2);
  const guideWidth = contentWidth * (short ? 0.28 : 0.272);
  const gridAvailableWidth = Math.max(0, contentWidth - guideWidth - gap);
  const tileWidth = Math.max(0, (gridAvailableWidth - gap * 3) / 4);
  const tileHeight = Math.max(
    0,
    Math.min((availableHeight - gap) / 2, tileWidth * (short ? 1.4 : 1.33)),
  );
  const gridWidth = tileWidth * 4 + gap * 3;
  const gridHeight = tileHeight * 2 + gap;
  const sceneShift = short ? 0 : Math.max(10, Math.min(18, width * 0.0108));
  const sceneLift = short ? 0 : Math.max(8, Math.min(16, height * 0.017));
  return {
    short,
    edge,
    gap,
    contentWidth,
    guideWidth,
    tileWidth,
    tileHeight,
    gridWidth,
    gridHeight,
    sceneWidth: guideWidth + gap + gridWidth,
    sceneHeight: availableHeight,
    mascotHeight: Math.min(guideWidth * 1.62, availableHeight),
    gridShift: 0,
    homeSize: short ? 44 : Math.max(56, Math.min(76, height * 0.081)),
    cardRadius: short ? 18 : Math.max(23, Math.min(37, tileWidth * 0.14)),
    artRadius: short ? 12 : Math.max(18, Math.min(29, tileWidth * 0.11)),
    cardPadding: short ? 6 : Math.max(8, Math.min(12, tileWidth * 0.045)),
    fontSize: Math.max(
      short ? 16 : 22,
      Math.min(short ? 24 : 40, tileWidth * (short ? 0.19 : 0.17)),
    ),
    speakerSize: short
      ? 25
      : Math.max(32, Math.min(46, tileWidth * 0.17)),
    sceneShift,
    sceneLift,
    mascotLift: short ? 0 : sceneLift,
    mascotShift: short ? 3 : Math.max(-10, 10 - sceneShift * 1.1),
  };
}
