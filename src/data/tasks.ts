import type { SkillKey } from '../lib/types';

export interface DailyTask {
  id: string;
  title: string;
  emoji: string;
  skill: SkillKey;
  tip: string;
}

export const TASK_POOL: DailyTask[] = [
  { id: 'arabic-letters', title: 'راجعي حرفين عربي', emoji: '🔤', skill: 'reading', tip: 'قولي صوت الحرف واكتبيه في الكشكول.' },
  { id: 'arabic-write', title: 'اكتبي كلمة عربي ٣ مرات', emoji: '✍️', skill: 'writing', tip: 'اكتبي كلمة (نور) أو (قلم) بخط حلو.' },
  { id: 'arabic-read', title: 'اقري جملة بصوت عالي', emoji: '📖', skill: 'reading', tip: 'اقري جملة لماما، وخليها تقولك شاطرة.' },
  { id: 'math-5', title: 'حلّي ٥ مسائل حساب', emoji: '🔢', skill: 'math', tip: 'ابدئي بالأسهل، وبعدين الأصعب.' },
  { id: 'english-words', title: 'اتعلمي ٣ كلمات إنجليزي', emoji: '🔤', skill: 'english', tip: 'قولي الكلمة ٣ مرات وصوّريها في دماغك.' },
  { id: 'quran-listen', title: 'اسمعي سورة من جزء عمّ', emoji: '🕌', skill: 'quran', tip: 'اسمعيها مرتين مع المحفظة أو من التطبيق.' },
  { id: 'quran-repeat', title: 'ردّدي سورة صغيرة ٣ مرات', emoji: '🎧', skill: 'quran', tip: 'آية آية، وبعدين السورة كلها سوا.' },
  { id: 'draw', title: 'ارسمي حاجة جديدة', emoji: '🖌️', skill: 'art', tip: 'ارسمي أي حاجة في خيالك وسمّيها.' },
  { id: 'color', title: 'لوّني رسمة', emoji: '🎨', skill: 'art', tip: 'جرّبي لونين جديدين النهاردة.' },
  { id: 'focus-game', title: 'لعبة تركيز ٥ دقايق', emoji: '🎯', skill: 'focus', tip: 'لعبة الذاكرة أو الحروف.' },
  { id: 'tidy', title: 'رتّبي سريرك ومكتبك', emoji: '🧸', skill: 'values', tip: 'النظافة من الإيمان.' },
  { id: 'help-mama', title: 'ساعدي ماما في حاجة', emoji: '💗', skill: 'values', tip: 'من غير ما حد يطلب منك.' },
  { id: 'water', title: 'اشربي ميه وفاكهة', emoji: '💧', skill: 'values', tip: 'جسمك محتاج ميه عشان تركزي.' },
  { id: 'pray', title: 'صلي مع ماما صلاة', emoji: '🕌', skill: 'values', tip: 'في وقتها، ومعاها الوضوء.' },
  { id: 'camera-work', title: 'صوّري كتابتك بالكاميرا', emoji: '📷', skill: 'writing', tip: 'اكتبي حاجة، وصوّريها، وخدي رأي مُنايا.' },
  { id: 'story', title: 'اقري قصة ١٠ دقايق', emoji: '📚', skill: 'reading', tip: 'قصة قصيرة قبل النوم.' },
  { id: 'numbers-count', title: 'عدّي الأرقام لغاية ٢٠', emoji: '🔟', skill: 'math', tip: 'بصوت عالي ومن غير ما تغلطي.' },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Same five tasks for the whole day, different every day. */
export function tasksForDay(dateKey: string, count = 5): DailyTask[] {
  const pool = [...TASK_POOL];
  const out: DailyTask[] = [];
  let seed = hash(dateKey);
  while (out.length < Math.min(count, pool.length)) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const idx = seed % pool.length;
    out.push(pool.splice(idx, 1)[0]);
  }
  // Keep the Quran and math tasks most days.
  const must = ['quran-listen', 'math-5'];
  for (const id of must) {
    if (!out.some((t) => t.id === id)) {
      const t = TASK_POOL.find((x) => x.id === id);
      if (t) out[out.length - 1 - (id === 'quran-listen' ? 1 : 0) >= 0 ? out.length - 1 : 0] = t as DailyTask;
    }
  }
  return out;
}

export interface RoutineBlock {
  time: string;
  title: string;
  emoji: string;
  detail: string;
}

export function routineFor(grade: number, azhar: boolean): RoutineBlock[] {
  return [
    {
      time: '٦:٣٠ – ٧:٣٠',
      title: 'الصبح',
      emoji: '🌅',
      detail: 'صلاة وفطار وتسميع سورة صغيرة مع المحفظة.',
    },
    {
      time: '٨:٠٠ – ٢:٠٠',
      title: 'المدرسة',
      emoji: '🏫',
      detail: azhar ? 'مدرسة أزهري لغات. خدي بالك في الحصة وحلي الواجب.' : 'المدرسة والحصص.',
    },
    {
      time: '٢:٣٠ – ٣:٣٠',
      title: 'راحة وغدا',
      emoji: '🍲',
      detail: 'بناكل ونرتاح، ومن غير موبايل وقت الأكل.',
    },
    {
      time: '٣:٣٠ – ٤:١٥',
      title: 'واجب ومذاكرة',
      emoji: '📚',
      detail: `مذاكرة ${grade === 1 ? 'حرف و٥ مسائل حساب' : 'درس وتمارين'}، وبعدها راحة ١٠ دقايق.`,
    },
    {
      time: '٤:١٥ – ٥:١٥',
      title: 'لعب وحركة',
      emoji: '🤸',
      detail: 'لعب في البيت أو بره، وبعدها رسم أو تلوين.',
    },
    {
      time: '٥:١٥ – ٥:٤٥',
      title: 'قرآن',
      emoji: '🕌',
      detail: 'سمعي ورددي سورة من جزء عمّ مع المحفظة.',
    },
    {
      time: '٦:٠٠ – ٧:٠٠',
      title: 'وقت العيلة',
      emoji: '👨‍👩‍👧',
      detail: 'حكاية، كلام حلو، ومراجعة يومها.',
    },
    {
      time: '٨:٣٠',
      title: 'نوم بدري',
      emoji: '🌙',
      detail: 'أذكار النوم، وقصة قصيرة، ونوم عشان الصبح نصحى نشيطة.',
    },
  ];
}
