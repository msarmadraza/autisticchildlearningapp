require('./register-typescript.cjs');
const { littleNumbers } = require('../data/little-numbers.ts');

const numberWords = littleNumbers.map(item => item.urdu);
const slugs = ['aik', 'do', 'teen', 'chaar', 'paanch', 'chhay', 'saat', 'aath', 'nau', 'das'];
const objects = ['سیب', 'آم', 'تتلیاں', 'پتنگیں', 'مچھلیاں', 'طوطے', 'غبارے', 'ہوائی جہاز', 'پھول', 'لیموں'];
const introduction = 'آج ہم ایک سے دس تک گنتی سیکھیں گے۔ پہلے ہندسے کا نام سنیں، پھر تصویروں کو دیکھ کر میرے ساتھ گنیں۔ ہم ہر چیز کو ایک ایک کر کے گنیں گے۔ آرام سے سنیں اور دہرائیں۔ آئیے شروع کرتے ہیں۔';
const lessons = littleNumbers.map((item, index) => {
  let text = `${item.urdu}۔ یہ ہے ${item.urdu}۔ ${item.urdu} ${objects[index]}۔ آؤ، مل کر گنتے ہیں۔ `;
  const countStarts = [];
  for (const word of numberWords.slice(0, item.value)) {
    countStarts.push(text.length);
    text += `${word}۔ `;
  }
  text += 'اب آپ دہرائیں۔';
  return {
    category: 'numbers', id: item.id, page: item.value, name: item.urdu,
    filename: `number-${String(item.value).padStart(2, '0')}-${slugs[index]}.wav`,
    romanText: `${item.roman}. Count ${item.value} ${item.objectPlural}. Repeat.`,
    text, markers: { countStarts },
    voiceSettings: { stability: 0.5, similarity_boost: 0.75, speed: 0.9 },
  };
});
module.exports = { introduction, lessons };
