import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';

const EMOJIS = ['🌸', '🦋', '⭐', '💖', '🐟', '🌈', '🍓', '🐱'];

interface Card {
  id: number;
  emoji: string;
}

function buildDeck(pairs: number): Card[] {
  const chosen = EMOJIS.slice(0, Math.min(pairs, EMOJIS.length));
  const deck = chosen.flatMap((emoji, i) => [
    { id: i * 2, emoji },
    { id: i * 2 + 1, emoji },
  ]);
  return deck.sort(() => Math.random() - 0.5);
}

export function Memory({ onExit }: { onExit: () => void }) {
  const { state, answer, markGame } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const [deck, setDeck] = useState<Card[]>(() => buildDeck(6));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const timeout = useRef<number | null>(null);

  const finished = useMemo(() => matched.length === deck.length && deck.length > 0, [matched, deck]);

  useEffect(() => {
    if (finished) {
      markGame('memory');
      answer({ correct: true, skill: 'focus', stars: 4, minutes: 4 });
      say(`خلّصتي اللعبة يا ${name}! تركيزك حلو أوي 🎯`);
    }
  }, [finished, answer, markGame, say, name]);

  useEffect(() => () => { if (timeout.current) window.clearTimeout(timeout.current); }, []);

  const flip = (index: number) => {
    if (locked || open.includes(index) || matched.includes(index)) return;
    const next = [...open, index];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (deck[a].emoji === deck[b].emoji) {
        setMatched((m) => [...m, a, b]);
        setOpen([]);
        answer({ correct: true, skill: 'focus', minutes: 1 });
        say(`شاطرة يا ${name} 🎉`);
      } else {
        setLocked(true);
        timeout.current = window.setTimeout(() => {
          setOpen([]);
          setLocked(false);
        }, 800);
      }
    }
  };

  const restart = () => {
    setDeck(buildDeck(6));
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className="game">
      <div className="game-head">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="رجوع">
          →
        </button>
        <h2>🎯 لعبة الذاكرة</h2>
        <span className="pill tone-mint">{moves} حركة</span>
      </div>

      <p className="game-hint">اقلبي كرتين وخليهم نفس الصورة. كل ما تلاقي زوج بتاخدي نقطة.</p>

      <div className={`memory-grid ${finished ? 'won' : ''}`}>
        {deck.map((card, i) => {
          const isOpen = open.includes(i) || matched.includes(i);
          return (
            <button
              key={`${card.id}-${i}`}
              type="button"
              className={`memory-card ${isOpen ? 'open' : ''} ${matched.includes(i) ? 'matched' : ''}`}
              onClick={() => flip(i)}
              aria-label={isOpen ? card.emoji : 'كارت مخفي'}
            >
              <span className="memory-face">{isOpen ? card.emoji : '💗'}</span>
            </button>
          );
        })}
      </div>

      {finished && (
        <div className="win-banner">
          <strong>🏆 خلّصتيها يا {name}!</strong>
          <button type="button" className="primary-btn" onClick={restart}>
            العبي تاني
          </button>
        </div>
      )}
    </div>
  );
}
