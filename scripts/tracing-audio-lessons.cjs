require("./register-typescript.cjs");

const { tracingLetters } = require("../data/tracing-letters.ts");

const letterPronunciations = {
  alif: { roman: "Alif", urdu: "اَلِف" },
  bay: { roman: "Bay", urdu: "بے" },
  pay: { roman: "Pay", urdu: "پے" },
  tay: { roman: "Tay", urdu: "تے" },
  ttay: { roman: "Ttay", urdu: "ٹے" },
  say: { roman: "Say", urdu: "ثَے", fullUrdu: true },
  jeem: { roman: "Jeem", urdu: "جِیم", fullUrdu: true },
  chay: { roman: "Chay", urdu: "چے" },
  khay: { roman: "Khay", urdu: "خے" },
  dal: { roman: "Daal", urdu: "دال" },
  ddal: { roman: "Ddaal", urdu: "ڈال" },
  zaal: { roman: "Zaal", urdu: "ذال" },
  ray: { roman: "Ray", urdu: "رے" },
  rray: { roman: "Rray", urdu: "ڑے" },
  zhay: { roman: "Zhay", urdu: "ژَے", fullUrdu: true },
  seen: { roman: "Seen", urdu: "سین" },
  sheen: { roman: "Sheen", urdu: "شین" },
  suad: { roman: "Suaad", urdu: "صَاد", fullUrdu: true },
  zuad: { roman: "Zuaad", urdu: "ضَاد", fullUrdu: true },
  toay: { roman: "Toay", urdu: "طُوئے", fullUrdu: true },
  zoay: { roman: "Zoay", urdu: "ظوئے" },
  ain: {
    roman: "Ain",
    urdu: "عَیْن",
    fullUrdu: true,
    seed: 9272034,
  },
  ghain: {
    roman: "Ghain",
    urdu: "غَیْن",
    fullUrdu: true,
    seed: 9272041,
  },
  fay: { roman: "Fay", urdu: "فے" },
  qaaf: { roman: "Qaaf", urdu: "قاف" },
  laam: { roman: "Laam", urdu: "لام" },
  meem: { roman: "Meem", urdu: "میم" },
  noon: { roman: "Noon", urdu: "نون" },
  wao: { roman: "Wao", urdu: "واؤ" },
  "gol-hay": { roman: "Gol Hay", urdu: "گول ہَے" },
  "choti-yay": { roman: "Choti Yay", urdu: "چھوٹی یے" },
  "bari-yay": { roman: "Bari Yay", urdu: "بڑی یے" },
};

const voiceSettings = {
  stability: 0.5,
  similarity_boost: 0.75,
  speed: 0.9,
};

const letterLessons = tracingLetters.map((letter, index) => {
  const pronunciation = letterPronunciations[letter.id];
  if (!pronunciation) throw new Error(`Missing pronunciation for ${letter.id}`);
  const fullUrdu = pronunciation.fullUrdu === true;
  return {
    group: "letters",
    id: letter.id,
    filename: `${String(index + 1).padStart(2, "0")}-${letter.id}.wav`,
    romanText: fullUrdu
      ? `${pronunciation.roman}. Yeh harf ${pronunciation.roman} hai. Aao, isay likhein. Sunehri sitaray se shuru karo, aur teer ke saath chalo.`
      : `Yeh ${pronunciation.roman} hai. Aao, ${pronunciation.roman} likhein. Sunehri sitaray se shuru karein, aur teer ke saath chalein.`,
    text: fullUrdu
      ? `[warmly] ${pronunciation.urdu}۔ یہ حرف ${pronunciation.urdu} ہے۔ آؤ، اسے لکھیں۔ سنہری ستارے سے شروع کرو، اور تیر کے ساتھ چلو۔`
      : `[warmly] یہ ${pronunciation.urdu} ہے۔ آؤ، ${pronunciation.urdu} لکھیں۔ سنہری ستارے سے شروع کریں، اور تیر کے ساتھ چلیں۔`,
    seed: 9272026,
    voiceSettings,
  };
});

const coachLessons = [
  {
    id: "step-done",
    romanText:
      "Shabaash! Aik qadam mukammal hua. Ab aglay sunehri sitaray se shuru karein.",
    text: "[encouraging] شاباش! ایک قدم مکمل ہوا۔ اب اگلے سنہری ستارے سے شروع کریں۔",
  },
  {
    id: "try-again",
    romanText:
      "Koi baat nahin. Sunehri sitaray se dobara shuru karein, aur teer ke saath aahista chalein.",
    text: "[gently] کوئی بات نہیں۔ سنہری ستارے سے دوبارہ شروع کریں، اور تیر کے ساتھ آہستہ چلیں۔",
  },
  {
    id: "watch",
    romanText:
      "Pehle ghaur se dekhein. Har nayi lakeer sunehri sitaray se shuru hoti hai.",
    text: "[warmly] پہلے غور سے دیکھیں۔ ہر نئی لکیر سنہری ستارے سے شروع ہوتی ہے۔",
  },
  {
    id: "complete-new",
    romanText:
      "Wah, bohat khoob! Aap ne harf mukammal kar liya. Teen sitaray aap ke huay. Shabaash!",
    text: "[cheerfully] واہ، بہت خوب! آپ نے حرف مکمل کر لیا۔ تین ستارے آپ کے ہوئے۔ شاباش!",
  },
  {
    id: "complete-again",
    romanText:
      "Bohat khoob! Aap ne harf phir se mukammal kar liya. Shabaash!",
    text: "[cheerfully] بہت خوب! آپ نے حرف پھر سے مکمل کر لیا۔ شاباش!",
  },
].map((lesson, index) => ({
  ...lesson,
  group: "coach",
  filename: `${String(index + 1).padStart(2, "0")}-${lesson.id}.wav`,
  seed: 9272026,
  voiceSettings,
}));

module.exports = {
  tracingAudioLessons: [...letterLessons, ...coachLessons].map(lesson => ({ ...lesson, text: lesson.text.replace(/^\[[^\]]+\]\s*/, "") })),
};
