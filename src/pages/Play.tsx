import { useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';
import { Coloring } from '../games/Coloring';
import { Draw } from '../games/Draw';
import { Memory } from '../games/Memory';
import { Quiz } from '../components/Quiz';
import { letterQuestions, letterSoundQuestions, focusQuestions } from '../data/questions';
import { mathQuestions } from '../data/math';
import { BigButton, Card, SectionTitle } from '../components/ui';
import { fill, pick, praise } from '../lib/phrases';

type Game = null | 'color' | 'draw' | 'memory' | 'letters' | 'math' | 'focus';

export function Play({ goCamera }: { goCamera: (prompt: string) => void }) {
  const { state } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const [game, setGame] = useState<Game>(null);

  if (game === 'color') return <Coloring onExit={() => setGame(null)} />;
  if (game === 'draw') return <Draw onExit={() => setGame(null)} />;
  if (game === 'memory') return <Memory onExit={() => setGame(null)} />;

  if (game === 'letters') {
    const qs = [...letterQuestions(4), ...letterSoundQuestions(4)];
    return <Quiz title="لعبة الحروف" emoji="🔤" questions={qs} skill="reading" onExit={() => setGame(null)} />;
  }
  if (game === 'math') {
    return (
      <Quiz
        title="لعبة الأرقام"
        emoji="🔢"
        questions={mathQuestions(state.profile.grade, 10, name)}
        skill="math"
        onExit={() => setGame(null)}
      />
    );
  }
  if (game === 'focus') {
    return <Quiz title="لعبة التركيز" emoji="⚡" questions={focusQuestions(8)} skill="focus" onExit={() => setGame(null)} />;
  }

  return (
    <div className="page">
      <header className="simple-head">
        <h1>وقت اللعب يا {name} 🎨</h1>
        <p className="muted">لعب ومرح ونتعلّم في نفس الوقت</p>
      </header>

      <Card className="play-banner">
        <div>
          <strong>🌸 ألعابك المفضلة</strong>
          <p>كل لعبة بتخليكي أذكى، وبتاخدي عليها نجوم.</p>
        </div>
        <span className="play-stars">⭐ {state.stars}</span>
      </Card>

      <div className="game-grid">
        <button type="button" className="game-tile tone-pink" onClick={() => setGame('color')}>
          <span>🎨</span>
          <strong>تلوين</strong>
          <small>٦ رسومات</small>
        </button>
        <button type="button" className="game-tile tone-lilac" onClick={() => setGame('draw')}>
          <span>🖌️</span>
          <strong>رسم حر</strong>
          <small>ارسمي وسيبي خيالك يطير</small>
        </button>
        <button type="button" className="game-tile tone-mint" onClick={() => setGame('memory')}>
          <span>🎯</span>
          <strong>لعبة الذاكرة</strong>
          <small>ركزي وافتكري</small>
        </button>
        <button type="button" className="game-tile tone-sky" onClick={() => setGame('letters')}>
          <span>🔤</span>
          <strong>لعبة الحروف</strong>
          <small>اقري والعبي</small>
        </button>
        <button type="button" className="game-tile tone-sun" onClick={() => setGame('math')}>
          <span>🔢</span>
          <strong>لعبة الأرقام</strong>
          <small>حساب سريع</small>
        </button>
        <button type="button" className="game-tile tone-pink" onClick={() => setGame('focus')}>
          <span>⚡</span>
          <strong>لعبة التركيز</strong>
          <small>دوسي بسرعة</small>
        </button>
      </div>

      <SectionTitle emoji="📷" title="لعبة جديدة من غير موبايل" />
      <BigButton emoji="📷" label="ارسمي على الورق وصوّريها" sub="مُنايا تشوف رسمتك وتقولك رأيها" tone="sky" onClick={() => goCamera('رسمة جديدة')} />

      <Card className="tip-card">
        <strong>🌟 فكرة مُنايا</strong>
        <p>{fill(pick(praise), name)} بعد اللعب، خدي ٥ دقايق راحة وبعدها نذاكر شوية صغيرة.</p>
        <button type="button" className="ghost-btn" onClick={() => say(`اللعب حلو يا ${name}، وبعد الراحة بنذاكر شوية صغيرة.`)}>
          🔊 اسمعيها
        </button>
      </Card>
    </div>
  );
}
