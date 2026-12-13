import { useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';
import { LETTERS, SENTENCES_GRADE1, WRITING_WORDS } from '../data/arabic';
import { ALPHABET, COLOR_WORDS, PHRASES } from '../data/english';
import { mathQuestions, storyProblem } from '../data/math';
import { englishQuestions, letterQuestions, valuesQuestions } from '../data/questions';
import { VALUES } from '../data/values';
import { Quiz } from '../components/Quiz';
import { BigButton, Card, Modal, Progress, SectionTitle } from '../components/ui';

type View =
  | { kind: 'hub' }
  | { kind: 'letters' }
  | { kind: 'letter'; char: string }
  | { kind: 'math' }
  | { kind: 'reading' }
  | { kind: 'english' }
  | { kind: 'values' };

export function Learn({ goCamera }: { goCamera: (prompt: string) => void }) {
  const { state, answer, learnLetter, addStars } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const [view, setView] = useState<View>({ kind: 'hub' });
  const [quiz, setQuiz] = useState<null | { title: string; emoji: string; qs: ReturnType<typeof letterQuestions>; skill: 'reading' | 'math' | 'english' | 'values' }>(null);
  const [openValue, setOpenValue] = useState<string | null>(null);
  const [story, setStory] = useState(storyProblem(state.profile.grade, name));

  const back = () => setView({ kind: 'hub' });

  if (quiz) {
    return (
      <Quiz
        title={quiz.title}
        emoji={quiz.emoji}
        questions={quiz.qs}
        skill={quiz.skill}
        onExit={() => setQuiz(null)}
      />
    );
  }

  if (view.kind === 'letters') {
    return (
      <div className="page">
        <SubHeader title="حروفي" emoji="🔤" onBack={back} />
        <p className="muted center">دوسي على أي حرف عشان تتعلّميه. خلّصتي {state.letters.length} من ٢٨ حرف.</p>
        <Progress value={(state.letters.length / 28) * 100} />
        <div className="letter-grid">
          {LETTERS.map((l) => (
            <button
              key={l.char}
              type="button"
              className={`letter-tile ${state.letters.includes(l.char) ? 'learned' : ''}`}
              onClick={() => setView({ kind: 'letter', char: l.char })}
            >
              <span className="letter-char">{l.char}</span>
              <small>{l.name}</small>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="primary-btn wide"
          onClick={() => {
            setQuiz({ title: 'لعبة الحروف', emoji: '🔤', qs: letterQuestions(6), skill: 'reading' });
          }}
        >
          🎯 العبي لعبة الحروف
        </button>
      </div>
    );
  }

  if (view.kind === 'letter') {
    const l = LETTERS.find((x) => x.char === view.char) ?? LETTERS[0];
    const learned = state.letters.includes(l.char);
    return (
      <div className="page">
        <SubHeader title={`حرف ${l.name}`} emoji="✍️" onBack={() => setView({ kind: 'letters' })} />
        <Card className="letter-hero">
          <div className="letter-big">{l.char}</div>
          <div className="letter-info">
            <strong>
              {l.emoji} {l.word}
            </strong>
            <span>صوت الحرف: {l.sound}</span>
            <span className="muted">{l.trace}</span>
          </div>
        </Card>

        <div className="step-list">
          <div className="step">1️⃣ بصّي على الحرف واسمه: {l.name}</div>
          <div className="step">2️⃣ قولي صوته: {l.sound}</div>
          <div className="step">3️⃣ اكتبيه في الهوا بإيدك ٣ مرات</div>
          <div className="step">4️⃣ اكتبيه في الكشكول ٣ مرات</div>
          <div className="step">5️⃣ صوّري كتابتك وخدي رأي مُنايا</div>
        </div>

        <div className="btn-col">
          <BigButton emoji="🔊" label="اسمعي الحرف" onClick={() => say(`حرف ${l.name}. ${l.sound}. ${l.word}`)} tone="pink" />
          <BigButton emoji="📷" label="صوّري كتابتك" onClick={() => goCamera(`اكتبي حرف ${l.char} (${l.name}) ٣ مرات`)} tone="sky" />
          <BigButton
            emoji={learned ? '✅' : '🌟'}
            label={learned ? 'متعلّم' : 'اتعلمته!'}
            onClick={() => {
              if (!learned) {
                learnLetter(l.char);
                addStars(2);
                answer({ correct: true, skill: 'reading', minutes: 5 });
              }
              say(`برافو يا ${name}! حرف ${l.name} بقى في جيبك 💖`);
            }}
            tone="mint"
          />
        </div>
      </div>
    );
  }

  if (view.kind === 'math') {
    return (
      <div className="page">
        <SubHeader title="الحساب" emoji="🔢" onBack={back} />
        <Card className="stat-row">
          <div>
            <small>مستواك</small>
            <strong>{Math.round(state.skills.math)}%</strong>
          </div>
          <Progress value={state.skills.math} />
        </Card>

        <div className="btn-col">
          <BigButton emoji="⚡" label="٨ مسائل سريعة" sub="جمع وطرح على قد صفك" onClick={() => setQuiz({ title: 'مسائل سريعة', emoji: '🔢', qs: mathQuestions(state.profile.grade, 8, name), skill: 'math' })} tone="pink" />
          <BigButton
            emoji="📖"
            label="مسألة حكاية"
            sub="مسألة بالكلام زي المدرسة"
            onClick={() => {
              setStory(storyProblem(state.profile.grade, name));
              setQuiz({
                title: 'مسألة حكاية',
                emoji: '📖',
                qs: [storyProblem(state.profile.grade, name)],
                skill: 'math',
              });
            }}
            tone="sun"
          />
          <BigButton emoji="📷" label="صوّري مسائلك" onClick={() => goCamera('حلّي المسائل دي')} tone="sky" />
        </div>

        <Card className="tip-card">
          <strong>💡 فكرة تساعدك</strong>
          <p>استخدمي زراير أو أعواد كبريت أو صوابعك عشان تجمعي، وبعدين اكتبي النتيجة.</p>
        </Card>
        <p className="muted center">آخر مسألة كانت: {story.prompt}</p>
      </div>
    );
  }

  if (view.kind === 'reading') {
    return (
      <div className="page">
        <SubHeader title="أقرأ وأكتب" emoji="📖" onBack={back} />
        <SectionTitle emoji="📖" title="جمل اقريها بصوت عالي" />
        <div className="sentence-list">
          {SENTENCES_GRADE1.map((s) => (
            <div key={s} className="sentence">
              <span>{s}</span>
              <button type="button" className="icon-btn" onClick={() => say(s)} aria-label="اسمعي">
                🔊
              </button>
            </div>
          ))}
        </div>

        <SectionTitle emoji="✍️" title="كلمات اكتبيها" />
        <div className="word-chips">
          {WRITING_WORDS.map((w) => (
            <span key={w} className="word-chip">
              {w}
            </span>
          ))}
        </div>
        <button type="button" className="primary-btn wide" onClick={() => goCamera(`اكتبي الكلمات دي بخط حلو: ${WRITING_WORDS.join(' - ')}`)}>
          📷 صوّري اللي كتبتيه
        </button>
      </div>
    );
  }

  if (view.kind === 'english') {
    return (
      <div className="page">
        <SubHeader title="English" emoji="🔤" onBack={back} />
        <p className="muted center">دوسي على أي حرف تسمعي الكلمة.</p>
        <div className="abc-grid">
          {ALPHABET.map((w) => (
            <button
              key={w.letter}
              type="button"
              className="abc-tile"
              onClick={() => say(`${w.letter}. ${w.word}`)}
            >
              <strong>{w.letter}</strong>
              <small>
                {w.emoji} {w.word}
              </small>
            </button>
          ))}
        </div>

        <SectionTitle emoji="🎨" title="Colors" />
        <div className="color-row">
          {COLOR_WORDS.map((c) => (
            <button
              key={c.word}
              type="button"
              className="color-chip"
              style={{ background: c.color }}
              onClick={() => say(`${c.word}. ${c.ar}`)}
            >
              {c.word}
            </button>
          ))}
        </div>

        <SectionTitle emoji="💬" title="كلمات بنقولها كل يوم" />
        <div className="phrase-list">
          {PHRASES.map((p) => (
            <button key={p.en} type="button" className="phrase" onClick={() => say(p.en)}>
              <strong>{p.en}</strong>
              <small>{p.ar}</small>
            </button>
          ))}
        </div>

        <button type="button" className="primary-btn wide" onClick={() => setQuiz({ title: 'English game', emoji: '🔤', qs: englishQuestions(6), skill: 'english' })}>
          🎯 العبي لعبة الإنجليزي
        </button>
      </div>
    );
  }

  if (view.kind === 'values') {
    return (
      <div className="page">
        <SubHeader title="أخلاقي وديني" emoji="💗" onBack={back} />
        <p className="muted center">كل قيمة فيها حكاية ومهمة صغيرة تعمليها.</p>
        <div className="value-grid">
          {VALUES.map((v) => (
            <button key={v.id} type="button" className="value-tile" onClick={() => setOpenValue(v.id)}>
              <span className="value-emoji">{v.emoji}</span>
              <strong>{v.title}</strong>
            </button>
          ))}
        </div>

        <button type="button" className="primary-btn wide" onClick={() => setQuiz({ title: 'أخلاقي', emoji: '💗', qs: valuesQuestions(5), skill: 'values' })}>
          🎯 اختبار الأخلاق
        </button>

        <Modal open={!!openValue} onClose={() => setOpenValue(null)} title="حكاية وقيمة">
          {(() => {
            const v = VALUES.find((x) => x.id === openValue);
            if (!v) return null;
            return (
              <div className="value-detail">
                <div className="value-emoji big">{v.emoji}</div>
                <h3>{v.title}</h3>
                <p>{v.story}</p>
                <div className="callout">
                  <strong>قاعدتي:</strong> {v.rule}
                </div>
                <div className="callout soft">
                  <strong>مهمة النهاردة:</strong> {v.practice}
                </div>
                {v.dalil && <p className="dalil">{v.dalil}</p>}
                <div className="btn-row">
                  <button type="button" className="ghost-btn" onClick={() => say(`${v.title}. ${v.story} ${v.rule}`)}>
                    🔊 اسمعيها
                  </button>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => {
                      answer({ correct: true, skill: 'values', stars: 3 });
                      say(`ماشاء الله يا ${name}! ${v.practice}`);
                      setOpenValue(null);
                    }}
                  >
                    ✅ عملتها
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="simple-head">
        <h1>أذاكر يا {name} 📚</h1>
        <p className="muted">الصف الأول · أزهري لغات</p>
      </header>

      <div className="hub-grid">
        <Card className="hub-card" onClick={() => setView({ kind: 'letters' })}>
          <span className="hub-emoji">🔤</span>
          <strong>حروفي العربية</strong>
          <small>{state.letters.length}/٢٨ حرف</small>
          <Progress value={(state.letters.length / 28) * 100} />
        </Card>
        <Card className="hub-card" onClick={() => setView({ kind: 'math' })}>
          <span className="hub-emoji">🔢</span>
          <strong>الحساب</strong>
          <small>مستوى {Math.round(state.skills.math)}%</small>
          <Progress value={state.skills.math} tone="sun" />
        </Card>
        <Card className="hub-card" onClick={() => setView({ kind: 'reading' })}>
          <span className="hub-emoji">📖</span>
          <strong>أقرأ وأكتب</strong>
          <small>جمل وكلمات</small>
          <Progress value={state.skills.reading} tone="mint" />
        </Card>
        <Card className="hub-card" onClick={() => setView({ kind: 'english' })}>
          <span className="hub-emoji">🔠</span>
          <strong>English</strong>
          <small>لغة المدرسة</small>
          <Progress value={state.skills.english} tone="sky" />
        </Card>
        <Card className="hub-card wide-card" onClick={() => setView({ kind: 'values' })}>
          <span className="hub-emoji">💗</span>
          <strong>أخلاقي وديني</strong>
          <small>حكايات ومهام من ديننا الحلو</small>
          <Progress value={state.skills.values} tone="lilac" />
        </Card>
      </div>

      <Card className="tip-card">
        <strong>🎯 نصيحة مُنايا</strong>
        <p>١٥ دقيقة تركيز أحسن من ساعة وإنتي تعبانة. خدي راحة ٥ دقايق بعد كل جزء.</p>
      </Card>
    </div>
  );
}

function SubHeader({ title, emoji, onBack }: { title: string; emoji: string; onBack: () => void }) {
  return (
    <div className="sub-head">
      <button type="button" className="icon-btn" onClick={onBack} aria-label="رجوع">
        →
      </button>
      <h2>
        {emoji} {title}
      </h2>
    </div>
  );
}
