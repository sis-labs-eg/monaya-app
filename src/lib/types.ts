export type SkillKey =
  | 'reading'
  | 'writing'
  | 'math'
  | 'quran'
  | 'english'
  | 'art'
  | 'values'
  | 'focus';

export const SKILLS: { key: SkillKey; label: string; emoji: string }[] = [
  { key: 'reading', label: 'القراءة', emoji: '📖' },
  { key: 'writing', label: 'الكتابة', emoji: '✍️' },
  { key: 'math', label: 'الحساب', emoji: '🔢' },
  { key: 'quran', label: 'القرآن', emoji: '🕌' },
  { key: 'english', label: 'إنجليزي', emoji: '🔤' },
  { key: 'art', label: 'الرسم والتلوين', emoji: '🎨' },
  { key: 'values', label: 'الأخلاق والدين', emoji: '💗' },
  { key: 'focus', label: 'التركيز', emoji: '🎯' },
];

export interface Profile {
  name: string;
  grade: number;
  joinedAt: string;
}

export interface Settings {
  voiceOn: boolean;
  rate: number;
  pitch: number;
  voiceName: string;
  aiKey: string;
}

export interface SubjectLog {
  total: number;
  correct: number;
}

export interface DayLog {
  date: string;
  stars: number;
  minutes: number;
  tasks: string[];
  answers: Record<string, SubjectLog>;
  quran: { surah: number; listened: number; repeat: number }[];
  games: string[];
  photos: number;
  mood?: string;
}

export interface PhotoItem {
  id: string;
  date: string;
  kind: string;
  prompt: string;
  image: string;
  feedback: string;
  stars: number;
}

export interface State {
  version: number;
  profile: Profile;
  settings: Settings;
  stars: number;
  streak: number;
  lastDay: string;
  skills: Record<SkillKey, number>;
  days: Record<string, DayLog>;
  photos: PhotoItem[];
  surahs: Record<number, { listened: number; memorized: boolean }>;
  letters: string[];
  badges: string[];
}

export const emptySkills = (): Record<SkillKey, number> => ({
  reading: 0,
  writing: 0,
  math: 0,
  quran: 0,
  english: 0,
  art: 0,
  values: 0,
  focus: 0,
});

export function todayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return todayKey(dt);
}

/** Egyptian school week starts on Saturday. */
export function weekStart(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const shift = (dt.getDay() + 1) % 7; // Sat = 0
  dt.setDate(dt.getDate() - shift);
  return todayKey(dt);
}

export function arabicDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function emptyDay(key: string): DayLog {
  return {
    date: key,
    stars: 0,
    minutes: 0,
    tasks: [],
    answers: {},
    quran: [],
    games: [],
    photos: 0,
  };
}

export function defaultState(name = 'مُنايا'): State {
  return {
    version: 1,
    profile: { name, grade: 1, joinedAt: todayKey() },
    settings: { voiceOn: true, rate: 0.9, pitch: 1.25, voiceName: '', aiKey: '' },
    stars: 0,
    streak: 0,
    lastDay: '',
    skills: emptySkills(),
    days: {},
    photos: [],
    surahs: {},
    letters: [],
    badges: [],
  };
}

const KEY = 'monaya.state.v1';

/** Fill missing fields so an older or partial backup still opens safely. */
export function normalizeState(parsed: Partial<State>): State {
  const base = defaultState();
  return {
    ...base,
    ...parsed,
    profile: { ...base.profile, ...parsed.profile, name: normalizeName(parsed.profile?.name ?? base.profile.name) },
    settings: { ...base.settings, ...parsed.settings },
    skills: { ...base.skills, ...parsed.skills },
    days: parsed.days ?? {},
    photos: parsed.photos ?? [],
    surahs: parsed.surahs ?? {},
    letters: parsed.letters ?? [],
    badges: parsed.badges ?? [],
  };
}

/** The app name and the girl's name are the same: مُنايا with damma. */
export function normalizeName(name: string): string {
  const clean = name.trim();
  if (['منايا', 'منية', 'منيّه', 'منيه'].includes(clean)) return 'مُنايا';
  return clean || 'مُنايا';
}

export function loadState(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw) as Partial<State>);
  } catch {
    return defaultState();
  }
}

/** Read a backup file made by "تصدير نسخة احتياطية". Returns null if the file is not a Monaya backup. */
export function parseBackup(text: string): State | null {
  try {
    const parsed = JSON.parse(text) as Partial<State>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || typeof parsed.profile.name !== 'string') {
      return null;
    }
    return normalizeState(parsed);
  } catch {
    return null;
  }
}

export function saveState(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full (many photos) - drop oldest photos and retry once
    try {
      const slim: State = { ...state, photos: state.photos.slice(0, 10) };
      localStorage.setItem(KEY, JSON.stringify(slim));
    } catch {
      /* ignore */
    }
  }
}

export function getDay(state: State, key = todayKey()): DayLog {
  return state.days[key] ?? emptyDay(key);
}

export function totalStarsWeek(state: State, start = weekStart(todayKey())): number {
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += getDay(state, addDays(start, i)).stars;
  return sum;
}

export function minutesWeek(state: State, start = weekStart(todayKey())): number {
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += getDay(state, addDays(start, i)).minutes;
  return sum;
}

export function accuracyOf(log: SubjectLog | undefined): number | null {
  if (!log || log.total === 0) return null;
  return log.correct / log.total;
}
