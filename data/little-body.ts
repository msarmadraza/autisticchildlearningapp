import type { LearningItem } from "./learning";

export const littleBody = [
  {
    id: "head",
    urdu: "سر",
    roman: "Sar",
    english: "Head",
    picture: "👦",
    tint: "#EDF5FF",
  },
  {
    id: "eye",
    urdu: "آنکھ",
    roman: "Aankh",
    english: "Eye",
    picture: "👁️",
    tint: "#F5EFFF",
  },
  {
    id: "ear",
    urdu: "کان",
    roman: "Kaan",
    english: "Ear",
    picture: "👂",
    tint: "#FFF2DC",
  },
  {
    id: "nose",
    urdu: "ناک",
    roman: "Naak",
    english: "Nose",
    picture: "👃",
    tint: "#FFECE7",
  },
  {
    id: "mouth",
    urdu: "منہ",
    roman: "Munh",
    english: "Mouth",
    picture: "👄",
    tint: "#FFF0F4",
  },
  {
    id: "hand",
    urdu: "ہاتھ",
    roman: "Haath",
    english: "Hand",
    picture: "✋",
    tint: "#EAF7F1",
  },
  {
    id: "leg",
    urdu: "ٹانگ",
    roman: "Taang",
    english: "Leg",
    picture: "🦵",
    tint: "#FFF5DE",
  },
  {
    id: "foot",
    urdu: "پاؤں",
    roman: "Paaon",
    english: "Foot",
    picture: "🦶",
    tint: "#EDF4FF",
  },
] satisfies (LearningItem & { id: string; tint: string })[];

/** Four columns and two rows fit the app's landscape activity stage. */
export function bodyActivityLayout(width: number, height: number) {
  const compact = height < 500;
  const edge = compact ? 12 : 30;
  const gap = compact ? 8 : 16;
  const contentWidth = Math.min(1440, width - edge * 2);
  const contentHeight = height - edge * 2;
  const boyWidth = contentWidth * 0.28;
  const menuWidth = contentWidth - boyWidth - gap;
  const tileWidth = (menuWidth - gap * 3) / 4;
  const tileHeight = Math.min((contentHeight - gap) / 2, tileWidth * 1.4);
  return {
    compact,
    edge,
    gap,
    contentWidth,
    contentHeight,
    boyWidth,
    menuWidth,
    tileWidth,
    tileHeight,
    menuHeight: tileHeight * 2 + gap,
    boySize: Math.min(contentHeight, boyWidth / 0.64),
    fontSize: Math.max(22, Math.min(36, tileWidth * 0.19)),
    homeSize: compact ? 44 : 60,
  };
}
