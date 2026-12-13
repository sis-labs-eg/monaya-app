export interface Question {
  prompt: string;
  visual?: string;
  options: string[];
  answer: string;
  hint?: string;
  skill: 'math' | 'reading' | 'english' | 'values' | 'quran' | 'focus';
}

const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pickOne = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function options(correct: number, spread: number, count = 3): string[] {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < count && guard++ < 40) {
    const v = correct + ri(-spread, spread);
    if (v >= 0 && v !== correct) set.add(v);
  }
  return [...set].sort(() => Math.random() - 0.5).map(String);
}

const NAMES = ['منى', 'سارة', 'يوسف', 'مريم', 'علي', 'نور'];

/** Grade-aware math questions. Grade 1 is the main target; higher grades scale up. */
export function mathQuestions(grade: number, count: number, _name?: string): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < count; i++) out.push(oneQuestion(grade));
  return out;
}

function oneQuestion(grade: number): Question {
  const g = Math.max(1, Math.min(6, grade));

  // Grade 1 and 2: counting with pictures.
  if (g <= 2 && Math.random() < 0.25) {
    const emoji = pickOne(['🍎', '🌸', '⭐', '🐟', '🍬', '🦋']);
    const n = ri(3, g === 1 ? 10 : 20);
    return {
      prompt: 'كام واحدة فيها؟',
      visual: emoji.repeat(n),
      options: options(n, 3),
      answer: String(n),
      skill: 'math',
      hint: 'عدّي واحدة واحدة بصوت عالي',
    };
  }

  // Comparison
  if (Math.random() < 0.15) {
    const a = ri(1, 20);
    let b = ri(1, 20);
    if (a === b) b = a + 1;
    const answer = a > b ? 'أكبر من' : 'أصغر من';
    return {
      prompt: `الرقم ${a} ${a > b ? 'أكبر ولا أصغر' : 'أكبر ولا أصغر'} من ${b}؟`,
      options: ['أكبر من', 'أصغر من'],
      answer,
      skill: 'math',
    };
  }

  let type: 'add' | 'sub' | 'mul' | 'div' = 'add';
  if (g === 1) type = Math.random() < 0.6 ? 'add' : 'sub';
  else if (g === 2) type = Math.random() < 0.55 ? 'add' : 'sub';
  else if (g <= 4) type = pickOne(['add', 'sub', 'mul'] as const);
  else type = pickOne(['add', 'sub', 'mul', 'div'] as const);

  const limits: Record<number, number> = { 1: 10, 2: 50, 3: 100, 4: 200, 5: 500, 6: 999 };
  const max = limits[g];

  if (type === 'add') {
    const a = ri(1, max);
    const b = ri(1, max);
    return {
      prompt: `${a} + ${b} = كام؟`,
      options: options(a + b, Math.max(2, Math.round((a + b) / 6))),
      answer: String(a + b),
      skill: 'math',
      hint: 'اجمعي الآحاد الأول وبعدين العشرات',
    };
  }
  if (type === 'sub') {
    const a = ri(2, max);
    const b = ri(1, a);
    return {
      prompt: `${a} − ${b} = كام؟`,
      options: options(a - b, Math.max(2, Math.round(a / 5))),
      answer: String(a - b),
      skill: 'math',
    };
  }
  if (type === 'mul') {
    const top = g <= 2 ? 5 : g <= 4 ? 10 : 12;
    const a = ri(2, top);
    const b = ri(2, top);
    return {
      prompt: `${a} × ${b} = كام؟`,
      options: options(a * b, Math.max(2, a)),
      answer: String(a * b),
      skill: 'math',
      hint: 'يعني بنجمع الرقم كذا مرة',
    };
  }
  const b = ri(2, 9);
  const ans = ri(2, 9);
  return {
    prompt: `${b * ans} ÷ ${b} = كام؟`,
    options: options(ans, 2),
    answer: String(ans),
    skill: 'math',
  };
}

/** A friendly word problem using her name. */
export function storyProblem(grade: number, name: string): Question {
  const friend = pickOne(NAMES.filter((n) => n !== name));
  const g = Math.max(1, Math.min(3, grade));
  const a = ri(2, g === 1 ? 6 : 12);
  const b = ri(1, g === 1 ? 4 : 9);
  const templates = [
    {
      prompt: `مع ${name} ${a} حلوى، جابت ${b} كمان. بقى معاها كام؟`,
      answer: a + b,
      hint: 'كلمة (جابت كمان) معناها جمع',
    },
    {
      prompt: `${name} عندها ${a} بالونة، طار منهم ${b}. فاضل كام؟`,
      answer: a - b,
      hint: 'كلمة (طار) معناها طرح',
    },
    {
      prompt: `مع ${friend} ${a} قلم، و${name} عندها ${b} أقلام. معاهم كام قلم سوا؟`,
      answer: a + b,
      hint: 'سوا معناها جمع',
    },
  ];
  const t = pickOne(templates);
  return {
    prompt: t.prompt,
    options: options(Math.max(0, t.answer), Math.max(2, Math.round(a / 2))),
    answer: String(Math.max(0, t.answer)),
    skill: 'math',
    hint: t.hint,
  };
}
