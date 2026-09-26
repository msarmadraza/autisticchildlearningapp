import type { LearningItem } from "./learning";

export const littleAnimals = [
  {
    id: "parrot",
    urdu: "طوطا",
    roman: "Tota",
    english: "Parrot",
    picture: "🦜",
    kind: "bird",
  },
  {
    id: "peacock",
    urdu: "مور",
    roman: "Mor",
    english: "Peacock",
    picture: "🦚",
    kind: "bird",
  },
  {
    id: "duck",
    urdu: "بطخ",
    roman: "Batakh",
    english: "Duck",
    picture: "🦆",
    kind: "bird",
  },
  {
    id: "sparrow",
    urdu: "چڑیا",
    roman: "Chirya",
    english: "Sparrow",
    picture: "🐦",
    kind: "bird",
  },
  {
    id: "elephant",
    urdu: "ہاتھی",
    roman: "Haathi",
    english: "Elephant",
    picture: "🐘",
    kind: "animal",
  },
  {
    id: "rabbit",
    urdu: "خرگوش",
    roman: "Khargosh",
    english: "Rabbit",
    picture: "🐰",
    kind: "animal",
  },
  {
    id: "cat",
    urdu: "بلی",
    roman: "Billi",
    english: "Cat",
    picture: "🐱",
    kind: "animal",
  },
  {
    id: "lion",
    urdu: "شیر",
    roman: "Sher",
    english: "Lion",
    picture: "🦁",
    kind: "animal",
  },
  {
    id: "goat",
    urdu: "بکری",
    roman: "Bakri",
    english: "Goat",
    picture: "🐐",
    kind: "animal",
  },
] satisfies (LearningItem & { id: string; kind: "bird" | "animal" })[];

export type LittleAnimal = (typeof littleAnimals)[number];

export function nextAnimal(index: number) {
  return (index + 1) % littleAnimals.length;
}

/**
 * Keeps the lesson close to the supplied 16:9 reference: a generous mascot
 * column, a near-square feature card, and a wide, readable selector rail.
 * The selector still scrolls on shorter landscape phones.
 */
export function animalActivityLayout(width: number, height: number) {
  const compact = height < 540;
  const edge = compact ? 12 : 42;
  const gap = compact ? 10 : 24;
  const contentWidth = Math.min(1540, width - edge * 2);
  const contentHeight = Math.min(850, height - edge * 2);
  // The heading was intentionally removed, but this quiet top inset preserves
  // the reference composition and keeps the lesson clear of the exit button.
  const topInset = compact ? 38 : 72;
  const bodyHeight = contentHeight - topInset - gap;
  const guideWidth =
    width < 700
      ? Math.min(110, contentWidth * 0.2)
      : Math.min(380, contentWidth * (compact ? 0.22 : 0.24));
  const menuWidth =
    width < 700
      ? Math.min(145, contentWidth * 0.25)
      : Math.min(320, contentWidth * (compact ? 0.22 : 0.21));
  const mainWidth = contentWidth - guideWidth - menuWidth - gap * 2;
  const columns = 1;
  const rows = Math.ceil(littleAnimals.length / columns);
  const menuGap = compact ? 6 : 8;
  const menuHeight = bodyHeight;
  const tileHeight = Math.max(
    44,
    Math.min(compact ? 62 : 78, (menuHeight - menuGap * (rows - 1)) / rows),
  );
  const tileWidth = menuWidth;
  const menuContentHeight = tileHeight * rows + menuGap * (rows - 1);
  const buttonHeight = compact
    ? 52
    : Math.min(108, Math.max(80, height * 0.115));
  const cardHeight = bodyHeight - buttonHeight - gap;
  return {
    compact,
    edge,
    gap,
    contentWidth,
    contentHeight,
    topInset,
    bodyHeight,
    guideWidth,
    menuWidth,
    mainWidth,
    columns,
    menuHeight,
    menuGap,
    menuContentHeight,
    tileHeight,
    tileWidth,
    buttonHeight,
    cardHeight,
  };
}
