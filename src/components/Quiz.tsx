import { useEffect, useMemo, useRef, useState } from 'react';
import type { Question } from '../data/math';
import type { SkillKey } from '../lib/types';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';
import { fill, pick, praise, tryAgain } from '../lib/phrases';
import { Progress, Stars } from './ui';

interface Props {
  title: string;
  emoji: string;
  questions: Question[];
  skill: SkillKey;
  onExit: () => void;
  onDone?: (correct: number, total: number) => void;
}

export function Quiz({ title, emoji, questions, skill, onExit, onDone }: Props) {
  const { state, answer } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const recorded = useRef(false);
  const timer = useRef<number | null>(null);

  const q = questions[idx];
  const total = questions.length;

  useEffect(() => {
    setChosen(null);
    setShowHint(false);
    recorded.current = false;
  }, [idx]);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const summary = useMemo(() => {
    const ratio = total ? correctCount / total : 0;
    if (ratio >= 0.8) return { emoji: '🏆', line: fill(pick(praise), name) + ' إنتي نجمة بجد!' };
    if (ratio >= 0.5) return { emoji: '🌷', line: `حلو يا ${name}، ونقدر نبقى أحسن المرة الجاية.` };
    return { emoji: '💗', line: `مهم إنك حاولتي يا ${name}. هنعيدها سوا وأنا معاكي.` };
  }, [correctCount, total, name]);

  if (finished) {
    return (
      <div className="quiz done">
        <div className="quiz-result">
          <div className="quiz-result-emoji">{summary.emoji}</div>
          <h2>{correctCount} / {total}</h2>
          <Stars n={Math.max(1, Math.round((correctCount / Math.max(1, total)) * 5))} />
          <p>{summary.line}</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              say(summary.line);
              onDone?.(correctCount, total);
              onExit();
            }}
          >
            تمام 💖
          </button>
        </div>
      </div>
    );
  }

  const choose = (option: string) => {
    if (chosen) return;
    setChosen(option);
    const isRight = option === q.answer;
    if (!recorded.current) {
      recorded.current = true;
      answer({ correct: isRight, skill: q.skill ?? skill, minutes: 1 });
      if (isRight) setCorrectCount((c) => c + 1);
    }
    say(isRight ? fill(pick(praise), name) : `${fill(pick(tryAgain), name)} الإجابة الصح: ${q.answer}`);
    timer.current = window.setTimeout(() => {
      if (idx + 1 >= total) setFinished(true);
      else setIdx((i) => i + 1);
    }, isRight ? 950 : 1900);
  };

  return (
    <div className="quiz">
      <div className="quiz-head">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="رجوع">
          →
        </button>
        <div className="quiz-progress">
          <Progress value={(idx / total) * 100} />
          <small>
            سؤال {idx + 1} من {total}
          </small>
        </div>
      </div>

      <h2 className="quiz-title">
        {emoji} {title}
      </h2>

      <div className="quiz-card">
        {q.visual && <div className={`quiz-visual ${q.visual.length > 12 ? 'small' : ''}`}>{q.visual}</div>}
        <p className="quiz-prompt">{q.prompt}</p>
      </div>

      <div className="quiz-options">
        {q.options.map((opt) => {
          const isAnswer = opt === q.answer;
          const isChosen = opt === chosen;
          const cls = chosen ? (isAnswer ? 'right' : isChosen ? 'wrong' : 'dim') : '';
          return (
            <button key={opt} type="button" className={`option ${cls}`} onClick={() => choose(opt)}>
              {opt}
            </button>
          );
        })}
      </div>

      {q.hint && (
        <div className="hint-area">
          {showHint ? (
            <p className="hint">💡 {q.hint}</p>
          ) : (
            <button type="button" className="ghost-btn" onClick={() => setShowHint(true)}>
              💡 محتاجة مساعدة؟
            </button>
          )}
        </div>
      )}
    </div>
  );
}
