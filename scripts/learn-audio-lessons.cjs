require("./register-typescript.cjs");

const { littleLetters } = require("../data/little-letters.ts");
const { littleWords } = require("../data/little-words.ts");
const { littleColors } = require("../data/little-colors.ts");
const { littleAnimals } = require("../data/little-animals.ts");
const { littleBody } = require("../data/little-body.ts");
const { littleDays } = require("../data/little-days.ts");
const { littleMonths } = require("../data/little-months.ts");

const letterNames = {
  alif: 'الف', 'alif-madd': 'الف مد', bay: 'بے', pay: 'پے', tay: 'تے', ttay: 'ٹے', say: 'ثے', jeem: 'جیم', chay: 'چے', hay: 'بڑی ہے', khay: 'خے',
  daal: 'دال', ddaal: 'ڈال', zaal: 'ذال', ray: 'رے', rray: 'ڑے', zay: 'زے', zhay: 'ژے', seen: 'سین', sheen: 'شین', suad: 'صاد', zuad: 'ضاد',
  toay: 'طوئے', zoay: 'ظوئے', ain: 'عین', ghain: 'غین', fay: 'فے', qaaf: 'قاف', kaaf: 'کاف', gaaf: 'گاف', laam: 'لام', meem: 'میم', noon: 'نون',
  'noon-ghunna': 'نونِ غنہ', wao: 'واؤ', he: 'چھوٹی ہے', 'do-chashmi-he': 'دو چشمی ھے', hamza: 'ہمزہ', 'choti-ye': 'چھوٹی یے', 'bari-ye': 'بڑی یے',
};
const contextVoiceSettings = { stability: 0.5, similarity_boost: 0.75, speed: 0.9 };

const monthPronunciations = {
  january: { roman: "Janwari", urdu: "جَنوری" },
  february: { roman: "Farwari", urdu: "فَروری" },
  march: { roman: "March", urdu: "مارچ" },
  april: { roman: "April", urdu: "اَپریل" },
  may: { roman: "Mayee", urdu: "مَئی" },
  june: { roman: "June", urdu: "جون" },
  july: { roman: "July", urdu: "جُولائی" },
  august: { roman: "Agast", urdu: "اَگست" },
  september: { roman: "Sitambar", urdu: "سِتمبر" },
  october: { roman: "Aktoobar", urdu: "اَکتوبر" },
  november: { roman: "Navambar", urdu: "نَومبر" },
  december: { roman: "Disambar", urdu: "دِسمبر" },
};

const colorPronunciations = {
  red: { roman: "Surkh", urdu: "سُرخ" },
  yellow: { roman: "Peela", urdu: "پِیلا" },
  purple: { roman: "Jamni", urdu: "جامنی" },
  pink: { roman: "Gulabi", urdu: "گُلابی" },
  orange: { roman: "Naranji", urdu: "نارَنجی" },
  green: { roman: "Sabz", urdu: "سَبز" },
  blue: { roman: "Neela", urdu: "نِیلا" },
  brown: { roman: "Bhoora", urdu: "بھُورا" },
};

function filename(index, id) {
  return String(index + 1).padStart(2, '0') + '-' + id + '.wav';
}
const wordRecordingOrder = ['anda', 'seb', 'aam', 'kela', 'angoor', 'tarbooz', 'billi', 'titli', 'kitaab', 'gulaab', 'machhli', 'phool'];
function letterLesson(item, index) {
  const name = letterNames[item.id];
  if (!name) throw new Error('Missing native letter name: ' + item.id);
  const internal = ['rray', 'noon-ghunna', 'do-chashmi-he', 'hamza', 'bari-ye'].includes(item.id);
  const example = internal ? item.urdu + ' میں ' + name : name + ' سے ' + item.urdu;
  const text = name + '۔ ' + example + '۔ اب آپ دہرائیں۔';
  return { category: 'letters', id: item.id, filename: filename(index, item.id), name, glyph: item.letter, word: item.urdu,
    romanText: item.name + '. ' + item.roman + '. Repeat.', text,
    markers: { wordStart: text.indexOf(item.urdu) }, voiceSettings: contextVoiceSettings };
}
function wordLesson(item) {
  let text = item.urdu + '۔ یہ ہے ' + item.urdu + '۔ آئیے حروف ملا کر پڑھیں۔ ';
  const spellingStart = text.length;
  const letterStarts = [];
  for (const letter of item.letters) {
    letterStarts.push(text.length);
    // The unvowelled spelling was being read as "noon" in these word lessons.
    // Damma makes the intended long /uː/ explicit without changing the UI glyph.
    const spokenName = letter.id === 'noon' ? 'نُون' : letterNames[letter.id];
    text += spokenName + '۔ ';
  }
  const finalWordStart = text.length;
  text += item.urdu + '۔ اب آپ دہرائیں۔';
  return { category: 'words', id: item.id, filename: filename(wordRecordingOrder.indexOf(item.id), item.id), name: item.urdu,
    romanText: item.roman + '. Read the letters. Repeat.', text,
    markers: { spellingStart, letterStarts, finalWordStart }, voiceSettings: contextVoiceSettings };
}
function simpleLesson(category, item, index, sentence) {
  return { category, id: item.id, filename: filename(index, item.id), name: item.urdu,
    romanText: item.roman + '. Repeat.', text: sentence + '۔ اب آپ دہرائیں۔', markers: {}, voiceSettings: contextVoiceSettings };
}
const lessons = [
  ...littleLetters.map(letterLesson),
  ...littleWords.map(wordLesson),
  ...littleColors.map((item, index) => {
    const name = colorPronunciations[item.id].urdu;
    return simpleLesson('colors', item, index, name + '۔ یہ ' + name + ' رنگ ہے');
  }),
  ...littleAnimals.map((item, index) => simpleLesson('animals', item, index, item.urdu + '۔ یہ ہے ' + item.urdu)),
  ...littleBody.map((item, index) => simpleLesson('body', item, index, item.urdu + '۔ یہ ' + item.urdu + ' ہے')),
  ...littleDays.map((item, index) => simpleLesson('days', item, index, item.urdu + '۔ یہ ہفتے کا دن ' + item.urdu + ' ہے')),
  ...littleMonths.map((item, index) => {
    const name = monthPronunciations[item.id].urdu;
    return simpleLesson('months', item, index, name + '۔ یہ ' + name + ' کا مہینہ ہے');
  }),
];
const introductions = {
  letters: 'آج ہم اردو کے حروف سیکھیں گے۔ ہر حرف کو آرام سے سنیں اور میرے ساتھ دہرائیں۔ ہم ایک ایک حرف کا نام اور ایک لفظ سنیں گے۔ آئیے شروع کرتے ہیں۔',
  words: 'آج ہم اردو کے آسان لفظ سیکھیں گے۔ پہلے پورا لفظ سنیں، پھر اس کے حروف کو غور سے سنیں۔ ہم حروف ملا کر لفظ دوبارہ پڑھیں گے۔ آرام سے میرے ساتھ دہرائیں۔ آئیے شروع کرتے ہیں۔',
  colors: 'آج ہم رنگوں کے نام سیکھیں گے۔ ہر رنگ کو غور سے دیکھیں اور اس کا نام آرام سے سنیں۔ ہم ایک ایک رنگ کا نام صاف آواز میں بولیں گے۔ میرے ساتھ دہرائیں۔ آئیے شروع کرتے ہیں۔',
  animals: 'آج ہم جانوروں اور پرندوں کے نام سیکھیں گے۔ ہر تصویر کو غور سے دیکھیں اور نام آرام سے سنیں۔ ہم ایک ایک نام صاف آواز میں بولیں گے۔ میرے ساتھ دہرائیں۔ آئیے شروع کرتے ہیں۔',
  body: 'آج ہم اپنے جسم کے حصوں کے نام سیکھیں گے۔ ہر نام کو آرام سے سنیں اور میرے ساتھ دہرائیں۔ ہم ایک ایک حصے کا نام صاف آواز میں بولیں گے۔ آئیے شروع کرتے ہیں۔',
  days: 'آج ہم ہفتے کے دنوں کے نام سیکھیں گے۔ ہفتے میں سات دن ہوتے ہیں۔ ہر دن کا نام آرام سے سنیں اور میرے ساتھ دہرائیں۔ ہم دنوں کے نام ترتیب سے بولیں گے۔ آئیے شروع کرتے ہیں۔',
  months: 'آج ہم سال کے مہینوں کے نام سیکھیں گے۔ سال میں بارہ مہینے ہوتے ہیں۔ ہر مہینے کا نام آرام سے سنیں اور میرے ساتھ دہرائیں۔ ہم سارے نام ترتیب سے بولیں گے۔ آئیے شروع کرتے ہیں۔',
};
module.exports = { lessons, introductions, contextVoiceSettings };
