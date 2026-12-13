/** «ماشا»: صاحبة مُنايا جوه التطبيق — بنت بطرحة بينك. */
export function Mascot({ size = 96, mood = 'happy' }: { size?: number; mood?: 'happy' | 'wow' | 'calm' }) {
  const eye = mood === 'calm' ? 3.2 : 4;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="mascot-svg">
      <defs>
        <linearGradient id="mScarf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff9ec4" />
          <stop offset="100%" stopColor="#f2559a" />
        </linearGradient>
        <radialGradient id="mSkin" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffe4cf" />
          <stop offset="100%" stopColor="#ffc9a8" />
        </radialGradient>
      </defs>
      <g className="mascot-bob">
        <path d="M50 8 C74 8 86 26 86 48 C86 66 78 80 68 86 L32 86 C22 80 14 66 14 48 C14 26 26 8 50 8 Z" fill="url(#mScarf)" stroke="#fff" strokeWidth="3"/>
        <circle cx="50" cy="52" r="25" fill="url(#mSkin)" stroke="#fff" strokeWidth="2"/>
        <path d="M28 40 Q50 24 72 40 Q50 34 28 40 Z" fill="url(#mScarf)"/>
        <ellipse cx="41" cy="52" rx="4" ry={eye} fill="#2f6b3a"/>
        <ellipse cx="59" cy="52" rx="4" ry={eye} fill="#2f6b3a"/>
        <circle cx="42.4" cy="50.6" r="1.4" fill="#fff"/>
        <circle cx="60.4" cy="50.6" r="1.4" fill="#fff"/>
        <circle cx="33" cy="60" r="4.6" fill="#ff9bb6" opacity="0.75"/>
        <circle cx="67" cy="60" r="4.6" fill="#ff9bb6" opacity="0.75"/>
        {mood === 'wow' ? (
          <ellipse cx="50" cy="64" rx="4" ry="5" fill="#c9366b" />
        ) : (
          <path d="M44 63 Q50 69 56 63" stroke="#c9366b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        )}
        <path d="M26 66 Q50 86 74 66 L74 78 Q50 96 26 78 Z" fill="url(#mScarf)" opacity="0.95"/>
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
