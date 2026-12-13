import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion, useWelcome } from '../lib/companion';
import { arabicDate, todayKey } from '../lib/types';
import { tasksForDay } from '../data/tasks';
import { dailySurahs } from '../data/quran';
import { fill, greeting, moods, pick, praise, timeOfDayPlan, welcomes } from '../lib/phrases';
import { Mascot } from '../components/Mascot';
import { BigButton, Card, Pill, Progress, SectionTitle } from '../components/ui';
import type { Tab } from '../components/Nav';

export function Home({ go }: { go: (t: Tab) => void }) {
  const { state, day, completeTask, setMood } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const key = todayKey();
  const tasks = useMemo(() => tasksForDay(key, 5), [key]);
  const surahs = useMemo(() => dailySurahs(state.surahs), [state.surahs]);
  const [celebrated, setCelebrated] = useState(false);

  useWelcome(`${greeting(name)} ${fill(pick(welcomes), name)}`);

  const doneCount = tasks.filter((t) => day.tasks.includes(t.id)).length;
  const pct = Math.round((doneCount / tasks.length) * 100);

  const doTask = (id: string, title: string) => {
    if (day.tasks.includes(id)) return;
    completeTask(id);
    say(`${fill(pick(praise), name)} خلّصتي: ${title} ⭐`);
  };

  const allDone = doneCount === tasks.length;
  if (allDone && !celebrated) {
    setCelebrated(true);
    window.setTimeout(
      () => say(`إنتي خلّصتي مهام النهاردة كلها يا ${name}! أنا فخورة بيكي جدًا 🏆💖`),
      900
    );
  }

  return (
    <div className="page home">
      <header className="home-head">
        <div>
          <p className="muted">{arabicDate(key)}</p>
          <h1>{greeting(name)}</h1>
          <p className="sub">{timeOfDayPlan()}</p>
        </div>
        <div className="star-bank" title="مجموع النجوم">
          <span>⭐</span>
          <strong>{state.stars}</strong>
        </div>
      </header>

      <Card className="companion-card">
        <Mascot size={104} mood={allDone ? 'wow' : 'happy'} />
        <div className="companion-text">
          <div className="bubble">
            {allDone
              ? `خلّصنا مهام النهاردة يا ${name}! إنتي نجمة حقيقية 🌟`
              : `عندك ${tasks.length - doneCount} مهام النهاردة يا ${name}. نبدأ بواحدة؟`}
          </div>
          <div className="companion-stats">
            <Pill tone="sun">🔥 {state.streak} يوم متواصل</Pill>
            <Pill tone="mint">⏱️ {day.minutes} دقيقة النهاردة</Pill>
          </div>
        </div>
      </Card>

      <section>
        <SectionTitle emoji="💗" title="إنتي حاسة بإيه النهاردة؟" />
        <div className="mood-row">
          {moods.map((m) => (
            <button
              key={m.label}
              type="button"
              className={`mood ${day.mood === m.label ? 'active' : ''}`}
              onClick={() => {
                setMood(m.label);
                say(fill(m.say, name));
              }}
            >
              <span className="mood-emoji">{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle emoji="✅" title="مهام النهاردة" extra={<span className="counter">{doneCount}/{tasks.length}</span>} />
        <Progress value={pct} />
        <div className="task-list">
          {tasks.map((t) => {
            const done = day.tasks.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                className={`task ${done ? 'done' : ''}`}
                onClick={() => doTask(t.id, t.title)}
              >
                <span className="task-check">{done ? '✓' : t.emoji}</span>
                <span className="task-body">
                  <strong>{t.title}</strong>
                  <small>{t.tip}</small>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle emoji="🚀" title="نبدأ بإيه؟" />
        <div className="quick-grid">
          <BigButton emoji="📚" label="أذاكر" sub="حروفي وحسابي" onClick={() => go('learn')} tone="pink" />
          <BigButton emoji="🕌" label="قرآن" sub="جزء عمّ" onClick={() => go('quran')} tone="mint" />
          <BigButton emoji="🎨" label="ألعب وأرسم" sub="تلوين ورسم" onClick={() => go('play')} tone="lilac" />
          <BigButton emoji="📷" label="صحّحي لي" sub="صوّري كتابتك" onClick={() => go('camera')} tone="sky" />
        </div>
      </section>

      <section>
        <SectionTitle emoji="🎧" title="قرآن النهاردة" extra={<button type="button" className="link-btn" onClick={() => go('quran')}>كل السور ←</button>} />
        <div className="surah-row">
          {surahs.map((s) => (
            <button key={s.number} type="button" className="mini-surah" onClick={() => go('quran')}>
              <span>سورة {s.name}</span>
              <small>{state.surahs[s.number]?.memorized ? '✅ محفوظة' : `${s.ayahs} آية`}</small>
            </button>
          ))}
        </div>
      </section>

      <Card className="encourage">
        <strong>🌸 كلمة من مُنايا</strong>
        <p>{fill(pick(praise), name)} كل يوم بتذاكري فيه إنتي بتكبري وتبقي أقوى.</p>
      </Card>
    </div>
  );
}
