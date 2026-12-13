import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';

const PALETTE = [
  '#ff8fbb', '#ff2d6f', '#ff7a45', '#ffd93d', '#5cc98d',
  '#4aa3ff', '#b783f0', '#8b5e3c', '#2b1b24', '#ffffff',
];

const PROMPTS = [
  'ارسمي ماشا وهي بتضحك 😄',
  'ارسمي ستيتش وهو بيرقص 💙',
  'ارسمي وردة بينك 🌸',
  'ارسمي بيتك وأهل بيتك 🏠',
  'ارسمي حاجة نفسك فيها 🌟',
];

export function Draw({ onExit }: { onExit: () => void }) {
  const { state, answer, markGame, addPhoto } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState(PALETTE[0]);
  const [size, setSize] = useState(6);
  const [erasing, setErasing] = useState(false);
  const [prompt, setPrompt] = useState(PROMPTS[0]);
  const [saved, setSaved] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const undoStack = useRef<string[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
    }
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const pushUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      undoStack.current.push(canvas.toDataURL('image/png'));
      if (undoStack.current.length > 8) undoStack.current.shift();
    } catch {
      /* ignore */
    }
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pushUndo();
    setSaved(false);
    drawing.current = true;
    last.current = pos(e);
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.fillStyle = erasing ? '#ffffff' : color;
    ctx.arc(last.current.x, last.current.y, size / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx || !last.current) return;
    const p = pos(e);
    ctx.strokeStyle = erasing ? '#ffffff' : color;
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };

  const end = () => {
    drawing.current = false;
    last.current = null;
  };

  const undo = () => {
    const prev = undoStack.current.pop();
    const canvas = canvasRef.current;
    if (!prev || !canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      if (!ctx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width / dpr, canvas.height / dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    img.src = prev;
  };

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const jpg = canvas.toDataURL('image/jpeg', 0.82);
    addPhoto({
      kind: 'drawing',
      prompt: prompt,
      image: jpg,
      feedback: 'رسمة من إبداع منايا 🎨',
      stars: 4,
    });
    markGame('drawing');
    answer({ correct: true, skill: 'art', minutes: 3 });
    setSaved(true);
    say(`رسمة حلوة يا ${name}! حفظتها في ألبومك، وأنا فخورة بيكي 💖`);
  };

  return (
    <div className="game">
      <div className="game-head">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="رجوع">
          →
        </button>
        <h2>🖌️ ارسمي</h2>
        <button type="button" className="icon-btn" onClick={undo} aria-label="تراجع">
          ↶
        </button>
      </div>

      <div className="draw-prompt" onClick={() => setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])}>
        <span>{prompt}</span>
        <small>دوسي لتغيير الفكرة</small>
      </div>

      <canvas
        ref={canvasRef}
        className="draw-canvas"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
      />

      <div className="palette">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            className={`swatch ${!erasing && c === color ? 'active' : ''}`}
            style={{ background: c }}
            onClick={() => {
              setColor(c);
              setErasing(false);
            }}
            aria-label={`لون ${c}`}
          />
        ))}
      </div>

      <div className="draw-tools">
        {[4, 8, 14, 22].map((s) => (
          <button key={s} type="button" className={`size-btn ${s === size ? 'active' : ''}`} onClick={() => setSize(s)}>
            <span style={{ width: s * 1.6, height: s * 1.6 }} />
          </button>
        ))}
        <button type="button" className={`ghost-btn ${erasing ? 'active' : ''}`} onClick={() => setErasing((v) => !v)}>
          🧽 أستيكة
        </button>
      </div>

      <button type="button" className="primary-btn wide" onClick={save}>
        {saved ? '✅ محفوظة في ألبومي' : '💾 احفظي رسمتك'}
      </button>
    </div>
  );
}
