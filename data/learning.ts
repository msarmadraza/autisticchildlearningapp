import { littleLetters } from "./little-letters";
import { littleNumbers } from "./little-numbers";
import { littleWords } from "./little-words";
import { littleColors } from "./little-colors";
import { littleAnimals } from "./little-animals";
import { littleBody } from "./little-body";
import { littleDays } from "./little-days";
import { littleMonths } from "./little-months";

export type LearningItem = {
  urdu: string;
  roman: string;
  english: string;
  picture: string;
  letter?: string;
  color?: string;
};
export type Category = {
  id: string;
  title: string;
  urdu: string;
  picture: string;
  color: string;
  ink: string;
  description: string;
  items: LearningItem[];
};

export const categories: Category[] = [
  {
    id: "alphabets",
    title: "Little letters",
    urdu: "حروف",
    picture: "ا",
    color: "#EEE8FF",
    ink: "#7A55C8",
    description: "Meet your first Urdu letters",
    items: littleLetters,
  },
  {
    id: "numbers",
    title: "Count with me",
    urdu: "گنتی",
    picture: "🔢",
    color: "#DFF3FF",
    ink: "#367DAF",
    description: "A little world of counting",
    items: littleNumbers,
  },
  {
    id: "words",
    title: "Little words",
    urdu: "الفاظ",
    picture: "🍎",
    color: "#EAF3D9",
    ink: "#648741",
    description: "Everyday words to discover",
    items: littleWords,
  },
  {
    id: "colors",
    title: "Rainbow room",
    urdu: "رنگ",
    picture: "🎨",
    color: "#FFF0D1",
    ink: "#A77925",
    description: "Give your world a little color",
    items: littleColors,
  },
  {
    id: "animals",
    title: "Animal friends",
    urdu: "جانور اور پرندے",
    picture: "🐥",
    color: "#FFEBDF",
    ink: "#B87D4D",
    description: "Say hello to your new friends",
    items: littleAnimals,
  },
  {
    id: "body",
    title: "Wonderful me",
    urdu: "میرا جسم",
    picture: "👋",
    color: "#FFE6EE",
    ink: "#BE6D8D",
    description: "A little discovery from head to toe",
    items: littleBody,
  },
  {
    id: "days",
    title: "Happy days",
    urdu: "دن",
    picture: "🌞",
    color: "#FFF5CD",
    ink: "#A3852D",
    description: "Every day is a new adventure",
    items: littleDays,
  },
  {
    id: "months",
    title: "Around the year",
    urdu: "مہینے",
    picture: "🗓️",
    color: "#E5EEF9",
    ink: "#6484AF",
    description: "A year full of little wonders",
    items: littleMonths,
  },
];

export const matchRounds = [
  {
    clue: "سیب",
    roman: "Seb",
    answer: "🍎",
    options: ["🍎", "🍌", "🍇"],
    english: "Apple",
  },
  {
    clue: "بلی",
    roman: "Billi",
    answer: "🐱",
    options: ["🐘", "🐱", "🐰"],
    english: "Cat",
  },
  {
    clue: "نیلا",
    roman: "Neela",
    answer: "🔵",
    options: ["🔴", "🟡", "🔵"],
    english: "Blue",
  },
  {
    clue: "آم",
    roman: "Aam",
    answer: "🥭",
    options: ["🍓", "🥭", "🍉"],
    english: "Mango",
  },
];

export const memoryFriends = [
  { id: "rabbit", picture: "🐰", urdu: "خرگوش" },
  { id: "cat", picture: "🐱", urdu: "بلی" },
  { id: "bird", picture: "🐦", urdu: "چڑیا" },
] as const;

export const memoryDeck = [0, 2, 1, 2, 0, 1] as const;
