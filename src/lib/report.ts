import {
  accuracyOf,
  addDays,
  getDay,
  todayKey,
  weekStart,
  SKILLS,
  type State,
  type SkillKey,
} from './types';

export interface SkillAccuracy {
  skill: SkillKey;
  label: string;
  emoji: string;
  correct: number;
  total: number;
  pct: number | null;
  mastery: number;
  prevPct: number | null;
}

export interface WeekReport {
  start: string;
  end: string;
  daysActive: number;
  stars: number;
  minutes: number;
  tasksDone: number;
  photos: number;
  games: number;
  surahsTouched: number[];
  surahsNewlyMemorized: number[];
  skills: SkillAccuracy[];
  strengths: SkillAccuracy[];
  growth: SkillAccuracy[];
  nextWeek: string[];
  headline: string;
}

function aggregate(state: State, start: string) {
  const map: Partial<Record<SkillKey, { correct: number; total: number }>> = {};
  let stars = 0;
  let minutes = 0;
  let tasksDone = 0;
  let photos = 0;
  let games = 0;
  let daysActive = 0;
  const surahsTouched = new Set<number>();
  for (let i = 0; i < 7; i++) {
    const d = getDay(state, addDays(start, i));
    if (d.date !== addDays(start, i)) continue;
    if (d.minutes || d.stars || d.tasks.length) daysActive++;
    stars += d.stars;
    minutes += d.minutes;
    tasksDone += d.tasks.length;
    photos += d.photos;
    games += d.games.length;
    d.quran.forEach((q) => surahsTouched.add(q.surah));
    for (const [k, v] of Object.entries(d.answers)) {
      const key = k as SkillKey;
      const cur = map[key] ?? { correct: 0, total: 0 };
      map[key] = { correct: cur.correct + (v?.correct ?? 0), total: cur.total + (v?.total ?? 0) };
    }
  }
  return { map, stars, minutes, tasksDone, photos, games, daysActive, surahsTouched };
}

const IDEAS: Record<SkillKey, string[]> = {
  reading: ['اقري كل يوم صفحة بصوت عالي', 'لعبة الحروف ٥ دقايق كل يوم', 'اسمعي جملة وكرريها ٣ مرات'],
  writing: ['اكتبي كلمة على السطر ٣ مرات', 'استخدمي كشكول بخط كبير', 'صوّري كتابتك في الكاميرا كل يوم'],
  math: ['٥ مسائل حساب كل يوم', 'لعبة الأرقام ١٠ دقايق', 'استخدمي أعواد كبريت أو زراير عشان تجمعي'],
  quran: ['سمّعي سورة صغيرة لماما كل يوم', 'اسمعي السورة ٣ مرات قبل التسميع', 'سمّعي قبل النوم'],
  english: ['٣ كلمات إنجليزي كل يوم', 'لعبة الحروف الإنجليزية', 'قولي ألوان البيت بالإنجليزي'],
  art: ['ارسمي حاجة كل يوم', 'جرّبي لون جديد في التلوين', 'ارسمي حد من عيلتك، وسمّي أجزاء الوش'],
  values: ['مهمة يومية من مهام الأخلاق', 'حكاية قيمة قبل النوم', 'ساعدي حد كل يوم'],
  focus: ['لعبة الذاكرة ٥ دقايق', 'لعبة تركيز قبل المذاكرة', 'قلّلي الموبايل وقت المذاكرة'],
};

export function buildWeekReport(state: State, start = weekStart(todayKey())): WeekReport {
  const prevStart = addDays(start, -7);
  const cur = aggregate(state, start);
  const prev = aggregate(state, prevStart);

  const skills: SkillAccuracy[] = SKILLS.map((s) => {
    const c = cur.map[s.key];
    const p = prev.map[s.key];
    const total = c?.total ?? 0;
    const correct = c?.correct ?? 0;
    return {
      skill: s.key,
      label: s.label,
      emoji: s.emoji,
      correct,
      total,
      pct: total ? correct / total : null,
      mastery: Math.round(state.skills[s.key] ?? 0),
      prevPct: p && p.total ? p.correct / p.total : null,
    };
  });

  const withData = skills.filter((s) => s.total > 0);
  const strengths = [...withData]
    .sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0) || b.mastery - a.mastery)
    .filter((s) => (s.pct ?? 0) >= 0.7)
    .slice(0, 3);
  const growthAll = [...skills].sort((a, b) => a.mastery - b.mastery);
  const growth = growthAll
    .filter((s) => !strengths.some((x) => x.skill === s.skill))
    .slice(0, 3);

  const weak = growth.filter((s) => s.mastery < 60 || (s.pct ?? 1) < 0.7);
  const nextWeek: string[] = [];
  for (const s of weak.slice(0, 3)) {
    const idea = IDEAS[s.skill][Math.floor(Math.random() * IDEAS[s.skill].length)];
    nextWeek.push(`${s.emoji} ${s.label}: ${idea}`);
  }
  if (!nextWeek.length) {
    nextWeek.push('🌸 كمّلي بنفس الشكل، واختاري مهارة جديدة تحبيها');
    nextWeek.push('🎧 اسمعي سورة جديدة من جزء عمّ');
  }
  if (cur.minutes < 60) nextWeek.push('⏱️ نزوّد وقت المذاكرة شوية: ١٥ دقيقة كل يوم');

  const surahsNewlyMemorized = Object.entries(state.surahs)
    .filter(([, v]) => v.memorized)
    .filter(([n]) => cur.surahsTouched.has(Number(n)) || prev.surahsTouched.has(Number(n)))
    .map(([n]) => Number(n));

  const headline =
    cur.daysActive >= 5
      ? `أسبوع جميل! ${state.profile.name} نشيطة وكمّلت كل حاجة.`
      : cur.daysActive >= 3
        ? 'أسبوع كويس، وناقصنا شوية انتظام.'
        : 'الأسبوع ده كان هادي. نبدأ الأسبوع الجاي أحسن سوا.';

  return {
    start,
    end: addDays(start, 6),
    daysActive: cur.daysActive,
    stars: cur.stars,
    minutes: cur.minutes,
    tasksDone: cur.tasksDone,
    photos: cur.photos,
    games: cur.games,
    surahsTouched: [...cur.surahsTouched],
    surahsNewlyMemorized,
    skills,
    strengths,
    growth,
    nextWeek,
    headline,
  };
}

/** Weak spots across all history: accuracy under 70% with enough answers. */
export function weakSpots(state: State): SkillAccuracy[] {
  return SKILLS.map((s) => {
    let correct = 0;
    let total = 0;
    for (const day of Object.values(state.days)) {
      const l = day.answers[s.key];
      if (l) {
        correct += l.correct;
        total += l.total;
      }
    }
    return {
      skill: s.key,
      label: s.label,
      emoji: s.emoji,
      correct,
      total,
      pct: accuracyOf({ correct, total }),
      mastery: Math.round(state.skills[s.key] ?? 0),
      prevPct: null,
    };
  }).sort((a, b) => (a.pct ?? 1) - (b.pct ?? 1));
}

/** How many days in a row she finished all her tasks. */
export function perfectDays(state: State, days = 7): number {
  let n = 0;
  for (let i = 0; i < days; i++) {
    const d = getDay(state, addDays(todayKey(), -i));
    if (d.tasks.length >= 3) n++;
  }
  return n;
}

export function trendFor(state: State, skill: SkillKey): 'up' | 'down' | 'flat' {
  const thisWeek = buildWeekReport(state).skills.find((s) => s.skill === skill);
  if (!thisWeek || thisWeek.pct === null || thisWeek.prevPct === null) return 'flat';
  if (thisWeek.pct > thisWeek.prevPct + 0.05) return 'up';
  if (thisWeek.pct < thisWeek.prevPct - 0.05) return 'down';
  return 'flat';
}
