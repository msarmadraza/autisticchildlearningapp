import type { LearningItem } from "./learning";

// The pictures are friendly day cues; the Urdu labels teach the weekdays.
// Tints match the illustration edge colors so the inset artwork blends in.
export const littleDays = [
  {
    id: "monday",
    urdu: "پیر",
    roman: "Peer",
    english: "Monday",
    picture: "🌞",
    tint: "#FDF4CA",
  },
  {
    id: "tuesday",
    urdu: "منگل",
    roman: "Mangal",
    english: "Tuesday",
    picture: "📚",
    tint: "#FDE3EC",
  },
  {
    id: "wednesday",
    urdu: "بدھ",
    roman: "Budh",
    english: "Wednesday",
    picture: "🎨",
    tint: "#D9F7E4",
  },
  {
    id: "thursday",
    urdu: "جمعرات",
    roman: "Jumeraat",
    english: "Thursday",
    picture: "⚽",
    tint: "#D4EEFD",
  },
  {
    id: "friday",
    urdu: "جمعہ",
    roman: "Jumma",
    english: "Friday",
    picture: "🕌",
    tint: "#E4D5FD",
  },
  {
    id: "saturday",
    urdu: "ہفتہ",
    roman: "Hafta",
    english: "Saturday",
    picture: "🧺",
    tint: "#D0F5FD",
  },
  {
    id: "sunday",
    urdu: "اتوار",
    roman: "Itwaar",
    english: "Sunday",
    picture: "🌙",
    tint: "#E2D0FC",
  },
] satisfies (LearningItem & { id: string; tint: string })[];

export type DayCardFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/**
 * Reference-led composition: Bhalu owns the left third of the stage while a
 * compact focus-card board sits to the right. The board intentionally leaves
 * generous background visible instead of filling the whole viewport.
 */
export function daysActivityLayout(width: number, height: number) {
  const compact = height < 500;
  const edge = compact ? 12 : 30;
  const gap = compact ? 8 : 12;
  const compositionGap = compact ? 10 : 24;
  const contentWidth = Math.min(1600, width - edge * 2);
  const contentHeight = height - edge * 2;

  const boardWidth = contentWidth * (width < 700 ? 0.76 : 0.64);
  const mascotZoneWidth = contentWidth - boardWidth - compositionGap;
  const heroWidth = boardWidth * 0.355;
  const boardHeight = Math.min(
    contentHeight * (compact ? 0.88 : 0.72),
    heroWidth * 1.48,
  );
  const menuPanelWidth = boardWidth - heroWidth - gap;
  const compactCardWidth = (menuPanelWidth - gap * 2) / 3;
  const compactCardHeight = (boardHeight - gap) / 2;
  const guideSize = Math.min(
    contentHeight * (compact ? 0.82 : 0.8),
    mascotZoneWidth * 1.08,
  );
  const compositionHeight = Math.max(boardHeight, guideSize);
  const boardTop = (compositionHeight - boardHeight) / 2;
  const boardLeft = contentWidth - boardWidth;

  // Retain the original layout values for callers that still use the public
  // sizing helper while the redesigned activity uses the focus-card values.
  const mascotWidth = contentWidth * 0.28;
  const menuWidth = contentWidth - mascotWidth - gap;
  const tileWidth = (menuWidth - gap * 3) / 4 - 0.1;
  const tileHeight = Math.min((contentHeight - gap) / 2, tileWidth * 1.4);
  const compactFontSize = Math.max(20, Math.min(32, compactCardWidth * 0.25));
  const heroFontSize = Math.max(38, Math.min(64, heroWidth * 0.23));

  return {
    compact,
    edge,
    gap,
    compositionGap,
    contentWidth,
    contentHeight,
    compositionHeight,
    boardWidth,
    boardHeight,
    boardLeft,
    boardTop,
    heroWidth,
    heroHeight: boardHeight,
    compactCardWidth,
    compactCardHeight,
    menuPanelWidth,
    mascotZoneWidth,
    compactFontSize,
    heroFontSize,
    compactCaptionHeight: Math.ceil(compactFontSize * 1.75),
    heroCaptionHeight: Math.ceil(heroFontSize * 1.75),
    guideSize: Math.max(compact ? 120 : 180, guideSize),
    mascotWidth,
    menuWidth,
    tileWidth,
    tileHeight,
    menuHeight: tileHeight * 2 + gap,
    mascotSize: Math.min(contentHeight, mascotWidth / 0.64),
    fontSize: Math.max(22, Math.min(36, tileWidth * 0.19)),
    homeSize: compact ? 44 : 60,
  };
}

export type DaysActivityLayout = ReturnType<typeof daysActivityLayout>;

/** Resolve the animated destination for any day in the selected-card layout. */
export function dayCardFrame(
  layout: DaysActivityLayout,
  index: number,
  selected: number,
): DayCardFrame {
  if (index === selected) {
    return {
      left: 0,
      top: 0,
      width: layout.heroWidth,
      height: layout.heroHeight,
    };
  }

  // Removing the selected item from the ordered week yields a stable 3 x 2
  // grid. This also tells each card exactly where to animate next.
  const slot = index < selected ? index : index - 1;
  const column = slot % 3;
  const row = Math.floor(slot / 3);
  return {
    left:
      layout.heroWidth +
      layout.gap +
      column * (layout.compactCardWidth + layout.gap),
    top: row * (layout.compactCardHeight + layout.gap),
    width: layout.compactCardWidth,
    height: layout.compactCardHeight,
  };
}
