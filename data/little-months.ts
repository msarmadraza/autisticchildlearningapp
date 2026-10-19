import type { LearningItem } from "./learning";

// The illustrations are memorable visual cues; the labels teach month names.
// Background tints are sampled from the image edges for seamless inset artwork.
export const littleMonths = [
  {
    id: "january",
    urdu: "جنوری",
    roman: "January",
    english: "January",
    picture: "⛄",
    tint: "#E2F1FD",
  },
  {
    id: "february",
    urdu: "فروری",
    roman: "February",
    english: "February",
    picture: "🧣",
    tint: "#FBE4E9",
  },
  {
    id: "march",
    urdu: "مارچ",
    roman: "March",
    english: "March",
    picture: "🌼",
    tint: "#E7F5D7",
  },
  {
    id: "april",
    urdu: "اپریل",
    roman: "April",
    english: "April",
    picture: "🌦️",
    tint: "#DAF0FD",
  },
  {
    id: "may",
    urdu: "مئی",
    roman: "May",
    english: "May",
    picture: "🦋",
    tint: "#ECE2FD",
  },
  {
    id: "june",
    urdu: "جون",
    roman: "June",
    english: "June",
    picture: "🥭",
    tint: "#FDF2D5",
  },
  {
    id: "july",
    urdu: "جولائی",
    roman: "July",
    english: "July",
    picture: "☀️",
    tint: "#FDF4CC",
  },
  {
    id: "august",
    urdu: "اگست",
    roman: "August",
    english: "August",
    picture: "🌿",
    tint: "#E1F4E6",
  },
  {
    id: "september",
    urdu: "ستمبر",
    roman: "September",
    english: "September",
    picture: "🎒",
    tint: "#D9F1F6",
  },
  {
    id: "october",
    urdu: "اکتوبر",
    roman: "October",
    english: "October",
    picture: "🍂",
    tint: "#FDEDD8",
  },
  {
    id: "november",
    urdu: "نومبر",
    roman: "November",
    english: "November",
    picture: "🍁",
    tint: "#FBE4E0",
  },
  {
    id: "december",
    urdu: "دسمبر",
    roman: "December",
    english: "December",
    picture: "❄️",
    tint: "#E3E7FD",
  },
] satisfies (LearningItem & { id: string; tint: string })[];

/** Twelve cards in four columns and three rows, beside Bhalu. */
export function monthsActivityLayout(width: number, height: number) {
  const compact = height < 500;
  const edge = compact ? 10 : 24;
  const gap = compact ? 7 : 14;
  const contentWidth = Math.min(1440, width - edge * 2);
  const contentHeight = height - edge * 2;
  const mascotWidth = contentWidth * 0.24;
  const menuWidth = contentWidth - mascotWidth - gap;
  // Fractional-pixel tolerance prevents an unintended fourth row on web.
  const tileWidth = (menuWidth - gap * 3) / 4 - 0.1;
  const tileHeight = Math.min((contentHeight - gap * 2) / 3, tileWidth * 1.18);
  const fontSize = Math.max(22, Math.min(36, tileWidth * 0.24));
  return {
    compact,
    edge,
    gap,
    contentWidth,
    contentHeight,
    mascotWidth,
    menuWidth,
    tileWidth,
    tileHeight,
    menuHeight: tileHeight * 3 + gap * 2,
    mascotSize: Math.min(contentHeight, mascotWidth / 0.64),
    fontSize,
    captionHeight: Math.ceil(fontSize * 1.75),
    cardPadding: compact ? 4 : 8,
    speakerSize: compact ? 22 : 30,
    homeSize: compact ? 44 : 58,
  };
}
