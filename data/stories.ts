import type { Mood } from "../theme";

export type StoryPage = {
  urdu: string;
  english: string;
  cue: string;
  word: string;
  wordUrdu: string;
  object: string;
  mood: Mood;
  sky: string;
};
export type Story = {
  id: string;
  title: string;
  urdu: string;
  subtitle: string;
  kind: "STORY" | "RHYME";
  color: string;
  accent: string;
  icon: string;
  pages: StoryPage[];
};

export const stories: Story[] = [
  {
    id: "little-seed",
    title: "A little seed, a big hello",
    urdu: "ننھا سا بیج",
    subtitle: "Grow something lovely with Bhalu",
    kind: "STORY",
    color: "#E4F3D9",
    accent: "#6E9E58",
    icon: "🌱",
    pages: [
      {
        urdu: "بھالو کو ایک ننھا سا بیج ملا۔",
        english: "Bhalu found a tiny little seed.",
        cue: "Look! A little seed!",
        word: "Seed",
        wordUrdu: "بیج",
        object: "🌰",
        mood: "curious",
        sky: "#DDF2EE",
      },
      {
        urdu: "بھالو نے بیج مٹی میں بو دیا۔",
        english: "Bhalu tucked the seed into the soil.",
        cue: "A cosy home for our seed.",
        word: "Soil",
        wordUrdu: "مٹی",
        object: "🌱",
        mood: "gentle",
        sky: "#E4F2E1",
      },
      {
        urdu: "بھالو نے پودے کو پانی دیا۔",
        english: "Bhalu gave the little plant some water.",
        cue: "Splash, splash! A little drink.",
        word: "Water",
        wordUrdu: "پانی",
        object: "💧",
        mood: "happy",
        sky: "#DEF1FA",
      },
      {
        urdu: "ایک پیارا سا پھول کھل گیا!",
        english: "A lovely flower bloomed. Hello, little flower!",
        cue: "You helped a flower grow!",
        word: "Flower",
        wordUrdu: "پھول",
        object: "🌻",
        mood: "celebrating",
        sky: "#FFF0CB",
      },
    ],
  },
  {
    id: "garden-colors",
    title: "A rainbow kind of day",
    urdu: "رنگوں والا دن",
    subtitle: "Find colours hiding in the garden",
    kind: "STORY",
    color: "#FFE9D8",
    accent: "#D89158",
    icon: "🌈",
    pages: [
      {
        urdu: "بھالو نے ایک لال سیب دیکھا۔",
        english: "Bhalu spotted a bright red apple.",
        cue: "Can you find something red?",
        word: "Red",
        wordUrdu: "لال",
        object: "🍎",
        mood: "curious",
        sky: "#FFEEE1",
      },
      {
        urdu: "پتے ہرے ہرے تھے۔",
        english: "The leaves were green, green, green.",
        cue: "Wave like a little leaf!",
        word: "Green",
        wordUrdu: "ہرا",
        object: "🍃",
        mood: "happy",
        sky: "#E6F2DF",
      },
      {
        urdu: "آسمان نیلا تھا۔",
        english: "Above the garden was a beautiful blue sky.",
        cue: "Stretch your arms up to the sky!",
        word: "Blue",
        wordUrdu: "نیلا",
        object: "🦋",
        mood: "gentle",
        sky: "#DEF0FB",
      },
      {
        urdu: "پھول پیلا تھا۔ کتنے پیارے رنگ!",
        english: "The flower was yellow. So many lovely colours!",
        cue: "Which colour is your favourite?",
        word: "Yellow",
        wordUrdu: "پیلا",
        object: "🌻",
        mood: "celebrating",
        sky: "#FFF0C7",
      },
    ],
  },
  {
    id: "little-star",
    title: "Twinkle with me",
    urdu: "ننھا تارا",
    subtitle: "A gentle rhyme for little dreamers",
    kind: "RHYME",
    color: "#EEE6F8",
    accent: "#9380BE",
    icon: "⭐",
    pages: [
      {
        urdu: "ننھا تارا، پیارا تارا",
        english: "Little star, lovely star.",
        cue: "Open and close your hands. Twinkle!",
        word: "Star",
        wordUrdu: "تارا",
        object: "⭐",
        mood: "happy",
        sky: "#E7E5F5",
      },
      {
        urdu: "دور گگن میں چمکے تارا",
        english: "Shining in the sky so far.",
        cue: "Point up high with Bhalu.",
        word: "Sky",
        wordUrdu: "آسمان",
        object: "✨",
        mood: "curious",
        sky: "#DEDFF3",
      },
      {
        urdu: "چاند بھی آیا، رات بھی آئی",
        english: "Here is the moon. Here comes the night.",
        cue: "Make a little moon with your arms.",
        word: "Moon",
        wordUrdu: "چاند",
        object: "🌙",
        mood: "gentle",
        sky: "#DBDDF0",
      },
      {
        urdu: "بھالو کو اب نیند ہے آئی",
        english: "Sleepy Bhalu says goodnight.",
        cue: "A big stretch… and a soft goodnight.",
        word: "Night",
        wordUrdu: "رات",
        object: "💤",
        mood: "sleepy",
        sky: "#D9DCF0",
      },
    ],
  },
];
