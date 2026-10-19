require("./register-typescript.cjs");

const { urduBalloonPopRounds } = require("../data/urdu-balloon-pop.ts");
const { jorTorRounds } = require("../data/jor-tor-express.ts");
const { urduLetterMatchPages } = require("../data/urdu-letter-match.ts");
const { matchRounds, memoryFriends } = require("../data/learning.ts");

const voiceSettings = {
  stability: 0.5,
  similarity_boost: 0.75,
  speed: 0.9,
};

const pronunciation = {
  letters: {
    alif: { name: "اَلِف", roman: "Alif" },
    bay: { name: "بے", roman: "Bay" },
    pay: { name: "پے", roman: "Pay" },
    tay: { name: "تے", roman: "Tay" },
    jeem: { name: "جِیم", roman: "Jeem" },
    chay: { name: "چے", roman: "Chay" },
    daal: { name: "دال", roman: "Daal" },
    ray: { name: "رے", roman: "Ray" },
    seen: { name: "سِین", roman: "Seen" },
    sheen: { name: "شِین", roman: "Sheen" },
    ain: { name: "عَیْن", roman: "Ain" },
    ghain: { name: "غَیْن", roman: "Ghain" },
    khay: { name: "خے", roman: "Khay" },
    hay: { name: "چھوٹی ہے", roman: "Choti Hay" },
    toay: { name: "طُوئے", roman: "Toay" },
    noon: { name: "نُون", roman: "Noon" },
  },
  words: {
    alif: { word: "اَنار", roman: "Anaar" },
    bay: { word: "بِلّی", roman: "Billi" },
    pay: { word: "پَتَنگ", roman: "Patang" },
    tay: { word: "تِتلی", roman: "Titli" },
    jeem: { word: "جَہاز", roman: "Jahaaz" },
    chay: { word: "چاند", roman: "Chaand" },
    daal: { word: "دَرَخت", roman: "Darakht" },
    ray: { word: "رَیل", roman: "Rail" },
    seen: { word: "سَیب", roman: "Seb" },
    sheen: { word: "شَیر", roman: "Sher" },
    ain: { word: "عَینَک", roman: "Ainak" },
    ghain: { word: "غَزال", roman: "Ghazal" },
    khay: { word: "خَرگوش", roman: "Khargosh" },
    hay: { word: "ہاتھی", roman: "Haathi" },
    toay: { word: "طُوطا", roman: "Tota" },
    duck: { word: "بَطَخ", roman: "Batakh" },
    nose: { word: "ناک", roman: "Naak" },
  },
};

const balloonPronunciation = Object.fromEntries(
  urduBalloonPopRounds.map((round) => [
    round.id,
    {
      letter: pronunciation.letters[round.id],
      word: pronunciation.words[round.id],
    },
  ]),
);

const jorTorPronunciation = {
  dil: { word: "دِل", roman: "Dil", letter: "دال", letterRoman: "Daal" },
  aam: { word: "آم", roman: "Aam", letter: "مِیم", letterRoman: "Meem" },
  seb: {
    word: "سَیب",
    roman: "Seb",
    letter: "چھوٹی یے",
    letterRoman: "Choti Yay",
  },
  billi: { word: "بِلّی", roman: "Billi", letter: "لام", letterRoman: "Laam" },
  qalam: { word: "قَلَم", roman: "Qalam", letter: "قاف", letterRoman: "Qaaf" },
  paani: { word: "پانی", roman: "Paani", letter: "نُون", letterRoman: "Noon" },
  kitaab: { word: "کِتاب", roman: "Kitaab", letter: "تے", letterRoman: "Tay" },
  phool: {
    word: "پُھول",
    roman: "Phool",
    letter: "دو چشمی ہَے",
    letterRoman: "Do Chashmi Hay",
  },
};

const letterMatchPronunciation = {
  "alif-pomegranate": ["اَلِف", "اَنار", "Alif", "Anaar"],
  "bay-cat": ["بے", "بِلّی", "Bay", "Billi"],
  "pay-kite": ["پے", "پَتَنگ", "Pay", "Patang"],
  "tay-butterfly": ["تے", "تِتلی", "Tay", "Titli"],
  "jeem-airplane": ["جِیم", "جَہاز", "Jeem", "Jahaaz"],
  "chay-moon": ["چے", "چاند", "Chay", "Chaand"],
  "daal-tree": ["دال", "دَرَخت", "Daal", "Darakht"],
  "ray-train": ["رے", "رَیل", "Ray", "Rail"],
  "seen-apple": ["سِین", "سَیب", "Seen", "Seb"],
  "khay-rabbit": ["خے", "خَرگوش", "Khay", "Khargosh"],
  "sheen-lion": ["شِین", "شَیر", "Sheen", "Sher"],
  "hay-elephant": ["چھوٹی ہے", "ہاتھی", "Choti Hay", "Haathi"],
  "toay-parrot": ["طُوئے", "طُوطا", "Toay", "Tota"],
  "bay-duck": ["بے", "بَطَخ", "Bay", "Batakh"],
  "noon-nose": ["نُون", "ناک", "Noon", "Naak"],
};

const picturePalsPronunciation = {
  Seb: { urdu: "سَیب", roman: "Seb" },
  Billi: { urdu: "بِلّی", roman: "Billi" },
  Neela: { urdu: "نِیلا رنگ", roman: "Neela rang" },
  Aam: { urdu: "آم", roman: "Aam" },
};

const memoryPronunciation = {
  rabbit: { urdu: "خَرگوش", roman: "Khargosh" },
  cat: { urdu: "بِلّی", roman: "Billi" },
  bird: { urdu: "چِڑیا", roman: "Chiriya" },
};

const authored = [
  {
    group: "common",
    id: "correct",
    path: ["common", "correct"],
    romanText: "Shabaash! Bilkul saheeh.",
    text: "[cheerfully] شاباش! بالکل صحیح۔",
  },
  {
    group: "common",
    id: "try-again",
    path: ["common", "tryAgain"],
    romanText: "Koi baat nahin. Dobara koshish karo.",
    text: "[gently] کوئی بات نہیں۔ دوبارہ کوشش کرو۔",
  },
  {
    group: "common",
    id: "stage-complete",
    path: ["common", "stageComplete"],
    romanText: "Bohat khoob! Yeh marhala mukammal hua.",
    text: "[cheerfully] بہت خوب! یہ مرحلہ مکمل ہوا۔",
  },
  {
    group: "common",
    id: "letter-complete",
    path: ["common", "letterComplete"],
    romanText: "Shabaash! Yeh harf mukammal ho gaya.",
    text: "[cheerfully] شاباش! یہ حرف مکمل ہوگیا۔",
  },
  {
    group: "balloon-pop",
    id: "complete",
    path: ["balloonPop", "complete"],
    romanText: "Wah! Tum ne saaray huroof ke ghubaaray dhoond liye. Shabaash!",
    text: "[cheerfully] واہ! تم نے سارے حروف کے غبارے ڈھونڈ لیے۔ شاباش!",
  },
  {
    group: "jor-tor",
    id: "complete",
    path: ["jorTor", "complete"],
    romanText: "Wah! Tum ne saaray alfaaz mukammal kar liye. Shabaash!",
    text: "[cheerfully] واہ! تم نے سارے الفاظ مکمل کر لیے۔ شاباش!",
  },
  {
    group: "letter-match",
    id: "directions",
    path: ["letterMatch", "directions"],
    romanText: "Harf ko us ki saheeh tasveer se milao.",
    text: "[warmly] حرف کو اُس کی صحیح تصویر سے ملاؤ۔",
  },
  {
    group: "letter-match",
    id: "complete",
    path: ["letterMatch", "complete"],
    romanText:
      "Wah! Tum ne saaray harf saheeh tasveeron se mila diye. Shabaash!",
    text: "[cheerfully] واہ! تم نے سارے حرف صحیح تصویروں سے ملا دیے۔ شاباش!",
  },
  {
    group: "picture-pals",
    id: "complete",
    path: ["picturePals", "complete"],
    romanText: "Wah! Tum ne saari aik jaisi tasveerein dhoond leen. Shabaash!",
    text: "[cheerfully] واہ! تم نے ساری ایک جیسی تصویریں ڈھونڈ لیں۔ شاباش!",
  },
  {
    group: "peekaboo-pairs",
    id: "directions",
    path: ["peekabooPairs", "directions"],
    romanText: "Do aik jaisay dost dhoondo.",
    text: "[warmly] دو ایک جیسے دوست ڈھونڈو۔",
  },
  {
    group: "peekaboo-pairs",
    id: "peek",
    path: ["peekabooPairs", "peek"],
    romanText: "Dekho, sab dost yahan hain.",
    text: "[warmly] دیکھو، سب دوست یہاں ہیں۔",
  },
  {
    group: "peekaboo-pairs",
    id: "complete",
    path: ["peekabooPairs", "complete"],
    romanText: "Wah! Tum ne saari joriyan dhoond leen. Shabaash!",
    text: "[cheerfully] واہ! تم نے ساری جوڑیاں ڈھونڈ لیں۔ شاباش!",
  },
];

const balloonLessons = urduBalloonPopRounds.flatMap((round) => {
  const item = balloonPronunciation[round.id];
  if (!item?.letter || !item?.word) {
    throw new Error(`Missing Balloon Pop pronunciation for ${round.id}`);
  }
  return [
    {
      group: "balloon-pop",
      id: `${round.id}-prompt`,
      path: ["balloonPop", "rounds", round.id, "prompt"],
      romanText: `${item.letter.roman}. ${item.letter.roman} wala ghubaara dhoondo.`,
      text: `[warmly] ${item.letter.name}۔ ${item.letter.name} والا غبارہ ڈھونڈو۔`,
    },
    {
      group: "balloon-pop",
      id: `${round.id}-object`,
      path: ["balloonPop", "rounds", round.id, "object"],
      romanText: `${item.letter.roman} se ${item.word.roman}.`,
      text: `[warmly] ${item.letter.name} سے ${item.word.word}۔`,
    },
  ];
});

const jorTorLessons = jorTorRounds.flatMap((round) => {
  const item = jorTorPronunciation[round.id];
  if (!item) throw new Error(`Missing Jor Tor pronunciation for ${round.id}`);
  return [
    {
      group: "jor-tor",
      id: `${round.id}-prompt`,
      path: ["jorTor", "rounds", round.id, "prompt"],
      romanText: `${item.roman}. Khaali jagah mein saheeh harf lagao.`,
      text: `[warmly] ${item.word}۔ خالی جگہ میں صحیح حرف لگاؤ۔`,
    },
    {
      group: "jor-tor",
      id: `${round.id}-hint`,
      path: ["jorTor", "rounds", round.id, "hint"],
      romanText: `Saheeh harf ${item.letterRoman} hai.`,
      text: `[encouraging] صحیح حرف ${item.letter} ہے۔`,
    },
    {
      group: "jor-tor",
      id: `${round.id}-success`,
      path: ["jorTor", "rounds", round.id, "success"],
      romanText: `Shabaash! ${item.roman} mukammal ho gaya.`,
      text: `[cheerfully] شاباش! ${item.word} مکمل ہوگیا۔`,
    },
  ];
});

const letterMatchLessons = urduLetterMatchPages.flatMap((page) =>
  page.pairs.map((pair) => {
    const item = letterMatchPronunciation[pair.id];
    if (!item) {
      throw new Error(`Missing Letter Match pronunciation for ${pair.id}`);
    }
    const [letter, word, letterRoman, wordRoman] = item;
    return {
      group: "letter-match",
      id: `${pair.id}-hint`,
      path: ["letterMatch", "hints", pair.id],
      romanText: `${letterRoman} se ${wordRoman}.`,
      text: `[warmly] ${letter} سے ${word}۔`,
    };
  }),
);

const picturePalsLessons = matchRounds.map((round) => {
  const item = picturePalsPronunciation[round.roman];
  if (!item) {
    throw new Error(`Missing Picture Pals pronunciation for ${round.roman}`);
  }
  return {
    group: "picture-pals",
    id: `${round.roman.toLowerCase()}-prompt`,
    path: ["picturePals", "rounds", round.roman.toLowerCase()],
    romanText: `${item.roman}. Is ki bilkul aik jaisi tasveer dhoondo.`,
    text: `[warmly] ${item.urdu}۔ اِس کی بالکل ایک جیسی تصویر ڈھونڈو۔`,
  };
});

const memoryLessons = memoryFriends.map((friend) => {
  const item = memoryPronunciation[friend.id];
  if (!item) throw new Error(`Missing memory pronunciation for ${friend.id}`);
  return {
    group: "peekaboo-pairs",
    id: `${friend.id}-word`,
    path: ["peekabooPairs", "words", friend.id],
    romanText: `${item.roman}.`,
    text: `[warmly] ${item.urdu}۔`,
  };
});

const gameAudioLessons = [
  ...authored,
  ...balloonLessons,
  ...jorTorLessons,
  ...letterMatchLessons,
  ...picturePalsLessons,
  ...memoryLessons,
].map((lesson, index, allLessons) => {
  const groupIndex = allLessons
    .slice(0, index + 1)
    .filter((candidate) => candidate.group === lesson.group).length;
  return {
    ...lesson,
    text: lesson.text.replace(/^\[[^\]]+\]\s*/, ""),
    filename: `${String(groupIndex).padStart(2, "0")}-${lesson.id}.wav`,
    seed: 9272026,
    voiceSettings,
  };
});

module.exports = { gameAudioLessons };
