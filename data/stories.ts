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
  /** Optional position of this verse/page inside the story media file. */
  mediaStart?: number;
};
export type StoryMediaSource =
  | string
  | number
  | {
      uri?: string;
      assetId?: number;
      headers?: Record<string, string>;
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
  /** MP3 for RHYME items and MP4 for STORY items. Local assets use require(...). */
  mediaSource?: StoryMediaSource;
  video?: { poster: number; duration: string };
  /** Items marked as coming soon stay visible as non-interactive previews. */
  comingSoon?: boolean;
  /** Optional source lyrics; the player intentionally does not render a transcript. */
  lyrics?: string;
  pages: StoryPage[];
};

const storyVideoBucket =
  "https://arhcyiqzfjtwrckaxupj.supabase.co/storage/v1/object/public/story-videos";

export const stories: Story[] = [
  {
    id: "the-illusion-of-knowledge",
    title: "The Illusion of Knowledge",
    urdu: "علم کا فریب",
    subtitle: "A story about what it means to know",
    kind: "STORY",
    color: "#E4F3D9",
    accent: "#6E9E58",
    icon: "📖",
    mediaSource: `${storyVideoBucket}/the-illusion-of-knowledge.mp4`,
    video: {
      poster: require("../assets/story-posters/the-illusion-of-knowledge.webp"),
      duration: "5:47",
    },
    pages: [],
  },
  {
    id: "the-helper",
    title: "The Helper",
    urdu: "مددگار",
    subtitle: "A story about helping others",
    kind: "STORY",
    color: "#FFE9D8",
    accent: "#D89158",
    icon: "🤝",
    mediaSource: `${storyVideoBucket}/the-helper.mp4`,
    video: {
      poster: require("../assets/story-posters/the-helper.webp"),
      duration: "4:44",
    },
    pages: [],
  },
  {
    id: "little-seed",
    title: "A little seed, a big hello",
    urdu: "ننھا سا بیج",
    subtitle: "Grow something lovely with Bhalu",
    kind: "STORY",
    comingSoon: true,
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
    comingSoon: true,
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
    comingSoon: true,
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
  {
    id: "little-moon",
    title: "Hello, little moon",
    urdu: "پیارا چاند",
    subtitle: "A soft nighttime hello",
    kind: "RHYME",
    comingSoon: true,
    color: "#DFEAF8",
    accent: "#6388B7",
    icon: "🌙",
    pages: [
      {
        urdu: "پیارے چاند، چمکتے چاند",
        english: "Lovely moon, shining bright.",
        cue: "Make a round moon with your hands.",
        word: "Moon",
        wordUrdu: "چاند",
        object: "🌙",
        mood: "gentle",
        sky: "#DFEAF8",
      },
      {
        urdu: "بادل پیچھے چھپتے چاند",
        english: "Moon, you hide behind the cloud.",
        cue: "Hide, then peek out with the moon.",
        word: "Cloud",
        wordUrdu: "بادل",
        object: "☁️",
        mood: "curious",
        sky: "#D8E6F6",
      },
      {
        urdu: "آؤ ہم کو راہ دکھاؤ",
        english: "Come and show us a gentle path.",
        cue: "Point to a little path in the sky.",
        word: "Path",
        wordUrdu: "راہ",
        object: "✨",
        mood: "happy",
        sky: "#D4E2F3",
      },
      {
        urdu: "پیارے چاند، شب بخیر",
        english: "Lovely moon, goodnight.",
        cue: "Wave a soft goodnight.",
        word: "Goodnight",
        wordUrdu: "شب بخیر",
        object: "💤",
        mood: "sleepy",
        sky: "#D1DCF0",
      },
    ],
  },
  {
    id: "rain-tap-tap",
    title: "Rain, tap tap",
    urdu: "بارش آئی",
    subtitle: "A splashy little weather rhyme",
    kind: "RHYME",
    comingSoon: true,
    color: "#DFF2F3",
    accent: "#4A99A2",
    icon: "☔",
    pages: [
      {
        urdu: "ٹپ ٹپ ٹپ، بارش آئی",
        english: "Tap, tap, tap—the rain is here.",
        cue: "Tap three tiny raindrops with your fingers.",
        word: "Rain",
        wordUrdu: "بارش",
        object: "🌧️",
        mood: "happy",
        sky: "#DFF2F3",
      },
      {
        urdu: "چھوٹی بوندیں ساتھ میں لائی",
        english: "It brought along little drops.",
        cue: "Wiggle your fingers like falling rain.",
        word: "Drop",
        wordUrdu: "بوند",
        object: "💧",
        mood: "curious",
        sky: "#D9EEF2",
      },
      {
        urdu: "چھتری لے کر باہر جائیں",
        english: "Let us take an umbrella outside.",
        cue: "Hold an imaginary umbrella up high.",
        word: "Umbrella",
        wordUrdu: "چھتری",
        object: "☔",
        mood: "gentle",
        sky: "#D5EAF0",
      },
      {
        urdu: "چھپ چھپ کر کے گیت سنائیں",
        english: "Splash, splash—sing a rainy song.",
        cue: "Make two happy splashes.",
        word: "Song",
        wordUrdu: "گیت",
        object: "🎵",
        mood: "celebrating",
        sky: "#D2E8EE",
      },
    ],
  },
  {
    id: "bandar-miyaan-ka-dhoka",
    title: "Bandar Miyaan ka Dhoka",
    urdu: "بندر میاں کا دھوکا",
    subtitle: "A funny banana song",
    kind: "RHYME",
    comingSoon: false,
    color: "#FFF0BD",
    accent: "#D87928",
    icon: "🐒",
    mediaSource: require("../assets/poems/bandar-miyaan-ka-dhoka.mp3"),
    lyrics: `[Intro]
(Ooh ooh, aah aah!)

[Verse 1]
Bandar miyaan aaye, aaye,
Saath mein kelay bhar kar laaye.
Kela khaaya, chilka daala,
Pisal gaye to shor machaala!

[Chorus]
Ooh ooh, aah aah! Bandar bola,
Kelay ne to de diya dhoka!
Ooh ooh, aah aah! Sab hans padey,
Bandar miyaan dham se giray!

[Verse 2]
Uchhlay, koodey, dham se giray,
Bachchay hans hans lot pot huay.
Sab bachchay taali bajaayen,
Bandar miyaan ko gallay lagaayen.

[Chorus]
Ooh ooh, aah aah! Bandar bola,
Kelay ne to de diya dhoka!
Ooh ooh, aah aah! Sab hans padey,
Bandar miyaan dham se giray!

[Bridge]
(Clap clap clap!)
Kela khaao, chilka phenko,
Par zara sambhal ke chalo!

[Final Chorus]
Ooh ooh, aah aah! Bandar bola,
Kelay ne to de diya dhoka!
Ooh ooh, aah aah! Sab hans padey,
Bandar miyaan... dham se giray!

[Outro]
(Ooh ooh, aah aah!)`,
    pages: [
      {
        urdu: "بندر میاں کا دھوکا",
        english: "Bandar Miyaan ka Dhoka",
        cue: "A funny banana song",
        word: "Monkey",
        wordUrdu: "بندر",
        object: "🍌",
        mood: "happy",
        sky: "#FFF0BD",
      },
    ],
  },
  {
    id: "baarish-mein-naach-jaao",
    title: "Baarish Mein Naach Jaao",
    urdu: "بارش میں ناچ جاؤ",
    subtitle: "A happy rainy-day song",
    kind: "RHYME",
    comingSoon: false,
    color: "#DFF2FF",
    accent: "#2789B7",
    icon: "☔",
    mediaSource: require("../assets/poems/baarish-mein-naach-jaao.mp3"),
    lyrics: `[Intro]
(Tip tip tip tip...)

[Verse 1]
Tip tip tip tip, baarish aayi,
Kaali badli jhoom ke chhaayi.
Chham chham boondain naachti aayen,
Chhat par jaisay dhol bajaayen!

[Chorus]
Baarish aayi, chhap chhap chhap!
Paani mein hum karayn chhap chhap!
Chhatri kholo, ya bheeg jaao,
Nanhi boondon mein naach jaao!

[Verse 2]
Mendak bola, "Terr terr terr!"
Bheeg gaye sab, ho gayi der.
Chidiya boli, "Chun chun chun,"
Baarish ki hai apni dhun!

[Chorus]
Baarish aayi, chhap chhap chhap!
Paani mein hum karayn chhap chhap!
Chhatri kholo, ya bheeg jaao,
Nanhi boondon mein naach jaao!

[Bridge]
(Clap clap clap!)
Kaagaz ki kashti banaayen,
Paani mein phir usay chalaayen!

[Final Chorus]
Baarish aayi, chhap chhap chhap!
Paani mein hum karayn chhap chhap!
Chhatri kholo, ya bheeg jaao,
Nanhi boondon mein naach jaao!

[Outro]
(Tip tip tip tip...)`,
    pages: [
      {
        urdu: "بارش میں ناچ جاؤ",
        english: "Baarish Mein Naach Jaao",
        cue: "A happy rainy-day song",
        word: "Rain",
        wordUrdu: "بارش",
        object: "🌧️",
        mood: "happy",
        sky: "#DFF2FF",
      },
    ],
  },
];

export function getStoryById(id: unknown) {
  return stories.find((story) => story.id === id) ?? stories[0];
}
