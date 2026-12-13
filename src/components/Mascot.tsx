/** "مُنايا" the mascot: a pink star friend with a kind face. */
export function Mascot({ size = 96, mood = 'happy' }: { size?: number; mood?: 'happy' | 'wow' | 'calm' }) {
  const eye = mood === 'calm' ? 5 : 6;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="mascot-svg">
      <defs>
        <radialGradient id="mFace" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffd9e7" />
          <stop offset="100%" stopColor="#ffb6d0" />
        </radialGradient>
        <linearGradient id="mGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff9ec4" />
          <stop offset="100%" stopColor="#ff6fa8" />
        </linearGradient>
      </defs>
      <g className="mascot-bob">
        <path
          d="M50 6 L61 33 L90 35 L67 54 L75 84 L50 67 L25 84 L33 54 L10 35 L39 33 Z"
          fill="url(#mGlow)"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="48" r="22" fill="url(#mFace)" stroke="#fff" strokeWidth="2.5" />
        <circle cx="42" cy="45" r={eye} fill="#5b3a4b" />
        <circle cx="58" cy="45" r={eye} fill="#5b3a4b" />
        {mood === 'wow' ? (
          <ellipse cx="50" cy="56" rx="4" ry="5" fill="#e0447d" />
        ) : (
          <path d="M44 55 Q50 61 56 55" stroke="#e0447d" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        <circle cx="34" cy="52" r="4" fill="#ff8fbb" opacity="0.6" />
        <circle cx="66" cy="52" r="4" fill="#ff8fbb" opacity="0.6" />
        <circle cx="44" cy="41" r="1.8" fill="#fff" />
        <circle cx="60" cy="41" r="1.8" fill="#fff" />
      </g>
    </svg>
  );
}

export function Sparkles() {
  return (
    <div className="sparkles" aria-hidden>
      <span>✨</span>
      <span>💗</span>
      <span>🌸</span>
    </div>
  );
}
