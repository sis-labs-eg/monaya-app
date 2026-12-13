// يجمع كل الجمل اللي التطبيق بيقولها فعلاً، عشان تتسجّل كاملة بنفس النغمة.
import fs from 'node:fs';
import { LETTERS } from '../src/data/arabic';
import { ALPHABET, COLOR_WORDS, PHRASES } from '../src/data/english';
import { VALUES } from '../src/data/values';
import { praise, tryAgain, welcomes, moods } from '../src/lib/phrases';

const NAME = 'مُنايا';
const out = new Set<string>();
const add = (s: string) => { const t = s.replace(/\{name\}/g, NAME).trim(); if (t.length > 1) out.add(t); };
const bad = /[\\/(){}[\]<>=;|%_+*#"']/;
const ARX = /[\u0600-\u06FF]/g;
const prose = (v: string) => {
  if (bad.test(v)) return false;
  if (!/^[\u0600-\u06FF0-9\s.,!?؟،:؛\-–]+$/.test(v)) return false;
  const ar = (v.match(ARX) || []).length;
  if (ar / v.length < 0.6) return false;
  if (v.length > 95) return false;
  if (v.trim().endsWith(':')) return false;
  if (v.trim().split(' ').length < 2) return false;
  return true;
};

for (const l of LETTERS) {
  add(`حرف ${l.name}. ${l.sound}. ${l.word}`);
  add(`برافو يا ${NAME}! حرف ${l.name} بقى في جيبك`);
}
for (const w of ALPHABET) add(`${w.letter}. ${w.word}`);
for (const c of COLOR_WORDS as { word: string; ar: string }[]) add(`${c.word}. ${c.ar}`);
for (const p of PHRASES as { en: string; ar: string }[]) add(p.en);
for (const v of VALUES) { add(`${v.title}. ${v.story} ${v.rule}`); add(`ماشاء الله يا ${NAME}! ${v.practice}`); }
for (const p of praise) add(p);
for (const t of tryAgain) add(t);
for (const w of welcomes) add(w);
for (const m of moods) add(m.say);

// كل النصوص الثابتة في الكود (جمل كاملة بس)
const files: string[] = [];
(function walk(d: string) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${e.name}`;
  if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name) && !p.includes('/data/')) files.push(p); } })('src');
const AR = /[\u0600-\u06FF]/;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    const v = m[2];
    if (!AR.test(v) || v.length < 4) continue;
    if (/\$\{/.test(v) && !/\$\{name\}/.test(v)) continue; // المركّبة بتتحسب فوق
    const t = v.replace(/\$\{name\}/g, NAME);
    if (prose(t)) add(t);
  }
}
// الجمل الجديدة: الترحيب وشرح كل صفحة
add('أهلاً يا مُنايا! أنا ماشا صاحبتك. تحت في ستة أزرار: بيتي، وأذاكر، وقرآن، وألعب، وكاميرا، وتقريري. دوسي على أي واحد فيهم وأنا أقولك تعملي إيه.');
add('دي صفحة بيتي. فيها مهام النهاردة اللي تخلصيها، وفيها بتقولي إنتي حاسة بإيه. ابدأي بمهمة واحدة، ولما تخلصيها هتاخدي نجوم.');
add('دي صفحة أذاكر. هنا الحروف والأرقام والحساب والإنجليزي. دوسي على أي حاجة عشان تتعلميها، واسمعي صوت الحرف، وبعدها جربي اللعبة.');
add('دي صفحة قرآن. اسمعي السورة الأول، وبعدها رَدّدي ورا القارئ. لما تحسي إنك حفظتيها، دوسي على زرار الحفظ.');
add('دي صفحة ألعب. فيها تلوين ورسم ولعبة ذاكرة وألعاب تانية. اختاري لعبة وابدأي، وكل لعبة بتاخدي عليها نجوم.');
add('دي صفحة كاميرا. اكتبي في الكشكول أو ارسمي على الورق، وبعدها صوّري اللي عملتيه، وأنا أبص عليه وأقولك رأيي.');
add('دي صفحة تقريري. هنا ماما وبابا يشوفوا نجومك وتقدمك في كل حاجة، وفيها ألبوم صورك وإعدادات الصوت.');

const list = [...out].sort();
fs.writeFileSync('/tmp/lines2.json', JSON.stringify(list, null, 1));
console.log('lines:', list.length);
console.log(list.slice(0, 6).join('\n'));
