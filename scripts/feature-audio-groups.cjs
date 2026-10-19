const path = require('node:path');
const { gameAudioLessons } = require('./game-audio-lessons.cjs');
const { tracingAudioLessons } = require('./tracing-audio-lessons.cjs');
const root = path.resolve(__dirname, '..');
const groups = {};
const gameTitles = {
  common: 'Game feedback', 'balloon-pop': 'Balloon Pop', 'jor-tor': 'Harf Dhundo',
  'letter-match': 'Letter Match', 'picture-pals': 'Picture Pals', 'peekaboo-pairs': 'Peekaboo Pairs',
};
const introductions = {
  common: 'آج ہم اردو کے کھیل کھیلیں گے۔ ہر ہدایت آرام سے سنیں اور اپنی باری پر کوشش کریں۔ غلطی ہو جائے تو کوئی بات نہیں۔ ہم پیار سے دوبارہ کوشش کریں گے۔ آئیے شروع کرتے ہیں۔',
  'balloon-pop': 'آج ہم حروف والے غباروں کا کھیل کھیلیں گے۔ پہلے حرف کا نام غور سے سنیں، پھر صحیح غبارہ ڈھونڈیں۔ ہر حرف کے ساتھ ایک لفظ بھی سیکھیں گے۔ آرام سے کھیلیں اور مزے کریں۔ آئیے شروع کرتے ہیں۔',
  'jor-tor': 'آج ہم لفظ مکمل کرنے کا کھیل کھیلیں گے۔ لفظ کو غور سے دیکھیں اور خالی جگہ میں صحیح حرف لگائیں۔ ہر لفظ اور حرف کا نام صاف آواز میں سنیں۔ غلطی ہو تو دوبارہ کوشش کریں۔ آئیے شروع کرتے ہیں۔',
  'letter-match': 'آج ہم حروف کو تصویروں سے ملائیں گے۔ پہلے حرف کا نام اور لفظ غور سے سنیں۔ پھر صحیح تصویر تلاش کریں اور حرف کو اس کے ساتھ ملائیں۔ آرام سے کھیلیں اور ہر لفظ کو یاد کریں۔ آئیے شروع کرتے ہیں۔',
  'picture-pals': 'آج ہم تصویروں کو ملانے کا کھیل کھیلیں گے۔ تصویر کو غور سے دیکھیں اور اس کا نام آرام سے سنیں۔ پھر بالکل ویسی ہی دوسری تصویر ڈھونڈیں۔ ہم ایک ایک تصویر کو پہچانیں گے۔ آئیے شروع کرتے ہیں۔',
  'peekaboo-pairs': 'آج ہم چھپے ہوئے دوستوں کی جوڑیاں ڈھونڈیں گے۔ ہر دوست کا نام آرام سے سنیں اور اس کی تصویر یاد رکھیں۔ دو ایک جیسے دوست ملائیں اور خوشی سے کھیلیں۔ آئیے شروع کرتے ہیں۔',
};
for (const group of Object.keys(gameTitles)) {
  const category = `game-${group}`;
  groups[category] = {
    category, feature: 'games', title: gameTitles[group], introduction: introductions[group],
    lessons: gameAudioLessons.filter(lesson => lesson.group === group),
    directory: path.join(root, 'output', 'feature-v3-context', category),
    assetDirectory: path.join(root, 'assets', 'game-audio', group), minimumClipSeconds: 0.2,
  };
}
const traceIntroduction = 'آج ہم اردو کے حروف لکھنا سیکھیں گے۔ ہر حرف کا نام آرام سے سنیں اور اس کی شکل غور سے دیکھیں۔ سنہری ستارے سے لکیر شروع کریں اور تیر کی سمت آہستہ چلیں۔ ہم ایک ایک حرف لکھیں گے۔ آئیے شروع کرتے ہیں۔';
const letters = tracingAudioLessons.filter(lesson => lesson.group === 'letters');
for (let index = 0; index < letters.length; index += 8) {
  const category = `trace-letters-${index / 8 + 1}`;
  groups[category] = {
    category, feature: 'trace', title: `Trace & Write · letters ${index + 1}–${Math.min(index + 8, letters.length)}`,
    introduction: traceIntroduction, lessons: letters.slice(index, index + 8),
    directory: path.join(root, 'output', 'feature-v3-context', category),
    assetDirectory: path.join(root, 'assets', 'tracing', 'audio', 'letters'), minimumClipSeconds: 1,
  };
}
groups['trace-coach'] = {
  category: 'trace-coach', feature: 'trace', title: 'Trace & Write · teacher feedback',
  introduction: 'آج ہم مل کر لکھنے کی مشق کریں گے۔ ہر لکیر آرام سے بنائیں اور ہدایت غور سے سنیں۔ ایک قدم مکمل ہو تو اگلے ستارے سے شروع کریں۔ مشکل ہو تو دوبارہ کوشش کریں۔ ہم پیار سے سیکھیں گے۔ آئیے شروع کرتے ہیں۔',
  lessons: tracingAudioLessons.filter(lesson => lesson.group === 'coach'),
  directory: path.join(root, 'output', 'feature-v3-context', 'trace-coach'),
  assetDirectory: path.join(root, 'assets', 'tracing', 'audio', 'coach'), minimumClipSeconds: 1,
};
// Paragraph timestamps can lag by slightly over a second in these masters.
// Search substantial pauses before considering short gaps inside a phrase.
for (const definition of Object.values(groups)) definition.boundaryTolerance = 1.5;
groups['game-picture-pals'].allowUnalignedTail = true;
module.exports = { groups };
