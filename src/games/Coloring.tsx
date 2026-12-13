import { useRef, useState } from 'react';
import { COLORING_PAGES } from './coloringPages';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';

const PALETTE = [
  '#ff8fbb', '#ff5a8a', '#ffd0e2', '#ffffff', '#ffd93d', '#ffa552',
  '#5cc98d', '#8be0c0', '#5a9bff', '#b783f0', '#8b5e3c', '#4a2c3a',
];

export function Coloring({ onExit }: { onExit: () => void }) {
  const { state, answer, markGame, addPhoto } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const [pageIdx, setPageIdx] = useState(0);
  const [color, setColor] = useState(PALETTE[0]);
  const [filledCount, setFilledCount] = useState(0);
  const [flash, setFlash] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const page = COLORING_PAGES[pageIdx];

  const pick = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as SVGElement;
    if (target.getAttribute('data-i') === null) return;
    target.style.fill = color;
    setFilledCount((c) => c + 1);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);
  };

  const clear = () => {
    svgRef.current?.querySelectorAll('.region').forEach((el) => {
      (el as SVGElement).style.fill = '';
    });
    setFilledCount(0);
  };

  const done = filledCount >= 5;

  const save = async () => {
    const svg = svgRef.current;
    if (svg) {
      try {
        const clone = svg.cloneNode(true) as SVGSVGElement;
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const data = new XMLSerializer().serializeToString(clone);
        const img = new Image();
        const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(data)));
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        });
        const canvas = document.createElement('canvas');
        canvas.width = 620;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const jpg = canvas.toDataURL('image/jpeg', 0.8);
          addPhoto({
            kind: 'drawing',
            prompt: `تلوين: ${page.name}`,
            image: jpg,
            feedback: 'تلوين جميل من إيد منايا 🎨',
            stars: 4,
          });
          markGame('coloring');
          answer({ correct: true, skill: 'art' });
          say(`يا سلام يا ${name}! التلوين طلع حلو أوي، وحفظته في ألبومك 💖`);
          return;
        }
      } catch {
        /* fall through */
      }
    }
    markGame('coloring');
    answer({ correct: true, skill: 'art' });
    say(`برافو يا ${name}، تلوين حلو أوي 🎨`);
  };

  return (
    <div className="game">
      <div className="game-head">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="رجوع">
          →
        </button>
        <h2>
          🎨 لوّني {page.emoji} {page.name}
        </h2>
        <button type="button" className="icon-btn" onClick={clear} aria-label="مسح الألوان">
          ↺
        </button>
      </div>

      <div className="coloring-pages">
        {COLORING_PAGES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`page-chip ${i === pageIdx ? 'active' : ''}`}
            onClick={() => {
              clear();
              setPageIdx(i);
            }}
          >
            {p.emoji}
          </button>
        ))}
      </div>

      <div className={`coloring-stage ${flash ? 'flash' : ''}`}>
        <svg ref={svgRef} viewBox="0 0 160 200" className="coloring-svg" onClick={pick} key={page.id}>
          {page.art}
        </svg>
      </div>

      <div className="palette">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            className={`swatch ${c === color ? 'active' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
            aria-label={`لون ${c}`}
          />
        ))}
      </div>

      <p className="game-hint">{page.hint} · دوّسي على أي جزء ياخد اللون</p>

      <button type="button" className="primary-btn wide" onClick={save}>
        {done ? '🌟 خلصتي التلوين؟ احفظيه في ألبومك' : '💾 احفظي التلوين'}
      </button>
    </div>
  );
}
