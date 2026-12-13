import { LETTERS } from './arabic';
import { ALPHABET } from './english';
import type { Question } from './math';

const shuffle = <T,>(a: T[]): T[] => [...a].sort(() => Math.random() - 0.5);
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** Which word starts with this letter? */
export function letterQuestions(count: number): Question[] {
  const letters = shuffle(LETTERS).slice(0, count);
  return letters.map((l) => {
    const others = shuffle(LETTERS.filter((x) => x.char !== l.char)).slice(0, 2);
    return {
      prompt: `إيه الكلمة اللي بتبدأ بحرف (${l.char})؟`,
      visual: l.char,
      options: shuffle([l, ...others]).map((x) => `${x.emoji} ${x.word}`),
      answer: `${l.emoji} ${l.word}`,
      hint: `صوت الحرف: ${l.sound}`,
      skill: 'reading' as const,
    };
  });
}

/** Which letter does this word start with? */
export function letterSoundQuestions(count: number): Question[] {
  return shuffle(LETTERS)
    .slice(0, count)
    .map((l) => {
      const others = shuffle(LETTERS.filter((x) => x.char !== l.char)).slice(0, 2);
      return {
        prompt: `الكلمة دي بتبدأ بأنهي حرف؟`,
        visual: `${l.emoji} ${l.word}`,
        options: shuffle([l, ...others]).map((x) => x.char),
        answer: l.char,
        hint: `اسم الحرف: ${l.name}`,
        skill: 'reading' as const,
      };
    });
}

export function englishQuestions(count: number): Question[] {
  return shuffle(ALPHABET)
    .slice(0, count)
    .map((w) => {
      const others = shuffle(ALPHABET.filter((x) => x.word !== w.word)).slice(0, 2);
      return {
        prompt: `What is this in English?`,
        visual: `${w.emoji} ${w.ar}`,
        options: shuffle([w, ...others]).map((x) => x.word),
        answer: w.word,
        hint: `It starts with ${w.letter}`,
        skill: 'english' as const,
      };
    });
}

const MANNERS: Question[] = [
  {
    prompt: 'لما حد يساعدك، بتقولي إيه؟',
    visual: '💗',
    options: ['شكرًا', 'مش عايزة', 'مش مهم'],
    answer: 'شكرًا',
    skill: 'values',
  },
  {
    prompt: 'قبل ما ناكل، نقول إيه؟',
    visual: '🍽️',
    options: ['بسم الله', 'يلا نلعب', 'أنا جعانة'],
    answer: 'بسم الله',
    skill: 'values',
  },
  {
    prompt: 'لما تغلطي، الأصح تعملي إيه؟',
    visual: '🌸',
    options: ['أقول الحق وأعتذر', 'أخبّي', 'أزعل وأسكت'],
    answer: 'أقول الحق وأعتذر',
    skill: 'values',
  },
  {
    prompt: 'القطة عايزة ميه، بتعملي إيه؟',
    visual: '🐈',
    options: ['أحط لها ميه', 'أطردها', 'أقفل الباب'],
    answer: 'أحط لها ميه',
    skill: 'values',
  },
  {
    prompt: 'قبل النوم نقول إيه؟',
    visual: '🌙',
    options: ['أذكار النوم', 'أشاهد فيديو', 'أصرخ'],
    answer: 'أذكار النوم',
    skill: 'values',
  },
  {
    prompt: 'صاحبتك وقعت، بتعملي إيه؟',
    visual: '🤝',
    options: ['أساعدها وأطمّنها', 'أضحك عليها', 'أمشي'],
    answer: 'أساعدها وأطمنها',
    skill: 'values',
  },
  {
    prompt: 'الوضوء قبل إيه؟',
    visual: '💧',
    options: ['الصلاة', 'النوم', 'اللعب'],
    answer: 'الصلاة',
    skill: 'values',
  },
  {
    prompt: 'كلمة حلوة تفرّح ماما؟',
    visual: '👩‍👧',
    options: ['تحت أمرك يا ماما', 'بعدين', 'مش فاضية'],
    answer: 'تحت أمرك يا ماما',
    skill: 'values',
  },
];

export function valuesQuestions(count: number): Question[] {
  return shuffle(MANNERS).slice(0, Math.min(count, MANNERS.length));
}

/** Fast reflex game: pick the bigger number. */
export function focusQuestions(count: number): Question[] {
  return Array.from({ length: count }).map(() => {
    const a = 1 + Math.floor(Math.random() * 20);
    let b = 1 + Math.floor(Math.random() * 20);
    if (a === b) b = a + 1;
    const answer = String(Math.max(a, b));
    const third = 1 + Math.floor(Math.random() * 20);
    return {
      prompt: 'دوسي على الرقم الأكبر بسرعة!',
      visual: '⚡',
      options: shuffle([answer, String(Math.min(a, b)), String(third)]),
      answer,
      skill: 'focus' as const,
    };
  });
}

export const RANDOM_PRAISE_SEED = pick(['🌸', '💗', '✨']);
