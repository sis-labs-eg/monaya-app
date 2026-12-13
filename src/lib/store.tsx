import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  emptyDay,
  getDay,
  loadState,
  saveState,
  todayKey,
  addDays,
  type SkillKey,
  type State,
  type PhotoItem,
} from './types';

export interface AnswerOpts {
  correct: boolean;
  skill: SkillKey;
  stars?: number;
  minutes?: number;
}

interface Ctx {
  state: State;
  day: ReturnType<typeof emptyDay>;
  set: (fn: (s: State) => State) => void;
  answer: (o: AnswerOpts) => void;
  addStars: (n: number) => void;
  logMinutes: (minutes: number) => void;
  completeTask: (id: string) => void;
  logQuran: (surah: number, kind: 'listen' | 'repeat') => void;
  markMemorized: (surah: number, on: boolean) => void;
  learnLetter: (letter: string) => void;
  markGame: (game: string) => void;
  addPhoto: (p: Omit<PhotoItem, 'id' | 'date'>) => void;
  awardBadge: (id: string) => void;
  setMood: (mood: string) => void;
  replace: (s: State) => void;
  reset: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

function touch(state: State): State {
  const key = todayKey();
  if (state.lastDay === key) return state;
  const yesterday = addDays(key, -1);
  const streak = state.lastDay === yesterday ? state.streak + 1 : 1;
  return { ...state, lastDay: key, streak };
}

function withDay(state: State, fn: (d: ReturnType<typeof emptyDay>) => ReturnType<typeof emptyDay>): State {
  const key = todayKey();
  const current = getDay(state, key);
  return { ...state, days: { ...state.days, [key]: fn(current) } };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => touch(loadState()));
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveState(state), 250);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [state]);

  const set = useCallback((fn: (s: State) => State) => setState((s) => touch(fn(s))), []);

  const addStars = useCallback(
    (n: number) =>
      set((s) => withDay({ ...s, stars: Math.max(0, s.stars + n) }, (d) => ({ ...d, stars: d.stars + n }))),
    [set]
  );

  const answer = useCallback(
    ({ correct, skill, stars, minutes }: AnswerOpts) =>
      set((s) => {
        const prev = s.skills[skill] ?? 0;
        const target = correct ? 100 : 35;
        const mastery = Math.max(0, Math.min(100, prev + (target - prev) * 0.16));
        let next: State = { ...s, skills: { ...s.skills, [skill]: mastery } };
        const gained = stars ?? (correct ? 2 : 0);
        next = withDay({ ...next, stars: next.stars + gained }, (d) => {
          const log = d.answers[skill] ?? { total: 0, correct: 0 };
          return {
            ...d,
            stars: d.stars + gained,
            minutes: d.minutes + (minutes ?? 0),
            answers: {
              ...d.answers,
              [skill]: { total: log.total + 1, correct: log.correct + (correct ? 1 : 0) },
            },
          };
        });
        return next;
      }),
    [set]
  );

  const logMinutes = useCallback(
    (m: number) => set((s) => withDay(s, (d) => ({ ...d, minutes: d.minutes + m }))),
    [set]
  );

  const completeTask = useCallback(
    (id: string) =>
      set((s) =>
        getDay(s).tasks.includes(id)
          ? s
          : withDay(
              { ...s, stars: s.stars + 3 },
              (d) => ({ ...d, tasks: [...d.tasks, id], stars: d.stars + 3, minutes: d.minutes + 5 })
            )
      ),
    [set]
  );

  const logQuran = useCallback(
    (surah: number, kind: 'listen' | 'repeat') =>
      set((s) => {
        const prev = s.surahs[surah] ?? { listened: 0, memorized: false };
        const nextSurah = {
          listened: prev.listened + (kind === 'listen' ? 1 : 0),
          memorized: prev.memorized,
        };
        const mastery = Math.min(100, (s.skills.quran ?? 0) + (kind === 'repeat' ? 4 : 1.5));
        const gained = kind === 'repeat' ? 2 : 1;
        return withDay(
          {
            ...s,
            stars: s.stars + gained,
            surahs: { ...s.surahs, [surah]: nextSurah },
            skills: { ...s.skills, quran: mastery },
          },
          (d) => ({
            ...d,
            minutes: d.minutes + (kind === 'repeat' ? 5 : 2),
            stars: d.stars + (kind === 'repeat' ? 2 : 1),
            quran: d.quran.some((q) => q.surah === surah)
              ? d.quran.map((q) =>
                  q.surah === surah
                    ? {
                        ...q,
                        listened: q.listened + (kind === 'listen' ? 1 : 0),
                        repeat: q.repeat + (kind === 'repeat' ? 1 : 0),
                      }
                    : q
                )
              : [...d.quran, { surah, listened: kind === 'listen' ? 1 : 0, repeat: kind === 'repeat' ? 1 : 0 }],
          })
        );
      }),
    [set]
  );

  const markMemorized = useCallback(
    (surah: number, on: boolean) =>
      set((s) => {
        const prev = s.surahs[surah] ?? { listened: 0, memorized: false };
        return {
          ...s,
          surahs: { ...s.surahs, [surah]: { ...prev, memorized: on } },
          skills: { ...s.skills, quran: on ? Math.min(100, (s.skills.quran ?? 0) + 6) : s.skills.quran },
        };
      }),
    [set]
  );

  const learnLetter = useCallback(
    (letter: string) =>
      set((s) => {
        if (s.letters.includes(letter)) return s;
        return {
          ...s,
          letters: [...s.letters, letter],
          skills: { ...s.skills, reading: Math.min(100, (s.skills.reading ?? 0) + 3) },
        };
      }),
    [set]
  );

  const markGame = useCallback(
    (game: string) =>
      set((s) =>
        withDay(s, (d) => (d.games.includes(game) ? d : { ...d, games: [...d.games, game] }))
      ),
    [set]
  );

  const addPhoto = useCallback(
    (p: Omit<PhotoItem, 'id' | 'date'>) =>
      set((s) => {
        const item: PhotoItem = {
          ...p,
          id: `${Date.now()}`,
          date: todayKey(),
        };
        return withDay(
          { ...s, photos: [item, ...s.photos].slice(0, 24), stars: s.stars + p.stars },
          (d) => ({ ...d, photos: d.photos + 1, stars: d.stars + p.stars, minutes: d.minutes + 3 })
        );
      }),
    [set]
  );

  const awardBadge = useCallback(
    (id: string) => set((s) => (s.badges.includes(id) ? s : { ...s, badges: [...s.badges, id] })),
    [set]
  );

  const setMood = useCallback(
    (mood: string) => set((s) => withDay(s, (d) => ({ ...d, mood }))),
    [set]
  );

  const replace = useCallback((s: State) => {
    setState(s);
    saveState(s);
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem('monaya.state.v1');
    setState(touch(loadState()));
  }, []);

  const day = getDay(state);
  const value = useMemo<Ctx>(
    () => ({
      state,
      day,
      set,
      answer,
      addStars,
      logMinutes,
      completeTask,
      logQuran,
      markMemorized,
      learnLetter,
      markGame,
      addPhoto,
      awardBadge,
      setMood,
      replace,
      reset,
    }),
    [
      state,
      day,
      set,
      answer,
      addStars,
      logMinutes,
      completeTask,
      logQuran,
      markMemorized,
      learnLetter,
      markGame,
      addPhoto,
      awardBadge,
      setMood,
      replace,
      reset,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Ctx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore outside provider');
  return ctx;
}
