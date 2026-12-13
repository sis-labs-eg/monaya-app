import type { ReactNode } from 'react';

/** Simple line-art coloring pages. Each fillable shape carries data-i. */

export interface ColoringPage {
  id: string;
  name: string;
  emoji: string;
  hint: string;
  art: ReactNode;
}

export const COLORING_PAGES: ColoringPage[] = [
  {
    id: 'flower',
    name: 'وردة',
    emoji: '🌸',
    hint: 'لوّني الوردة بألوانك المفضلة',
    art: (
      <>
        <circle data-i="0" cx="70" cy="50" r="22" className="region" />
        <circle data-i="1" cx="102" cy="62" r="22" className="region" />
        <circle data-i="2" cx="88" cy="94" r="22" className="region" />
        <circle data-i="3" cx="52" cy="94" r="22" className="region" />
        <circle data-i="4" cx="38" cy="62" r="22" className="region" />
        <circle data-i="5" cx="70" cy="75" r="17" className="region" />
        <rect data-i="6" x="66" y="106" width="8" height="70" rx="4" className="region" />
        <path data-i="7" d="M70 132 C50 124 38 136 42 150 C58 152 68 144 70 132 Z" className="region" />
        <path data-i="8" d="M70 152 C90 144 102 156 98 170 C82 172 72 164 70 152 Z" className="region" />
        <path data-i="9" d="M44 168 H96 L86 198 H54 Z" className="region" />
      </>
    ),
  },
  {
    id: 'butterfly',
    name: 'فراشة',
    emoji: '🦋',
    hint: 'الفراشة بتحب البينك والموف',
    art: (
      <>
        <ellipse data-i="0" cx="48" cy="72" rx="34" ry="30" className="region" />
        <ellipse data-i="1" cx="112" cy="72" rx="34" ry="30" className="region" />
        <ellipse data-i="2" cx="52" cy="116" rx="26" ry="24" className="region" />
        <ellipse data-i="3" cx="108" cy="116" rx="26" ry="24" className="region" />
        <ellipse data-i="4" cx="80" cy="102" rx="10" ry="42" className="region" />
        <circle data-i="5" cx="80" cy="52" r="14" className="region" />
        <path d="M74 42 C66 28 58 26 52 28" className="line" />
        <path d="M86 42 C94 28 102 26 108 28" className="line" />
        <circle cx="52" cy="28" r="4" className="line-dot" />
        <circle cx="108" cy="28" r="4" className="line-dot" />
      </>
    ),
  },
  {
    id: 'cat',
    name: 'قطة',
    emoji: '🐱',
    hint: 'لوّنيها قطة بينك زي ماشا',
    art: (
      <>
        <ellipse data-i="0" cx="80" cy="150" rx="34" ry="44" className="region" />
        <circle data-i="1" cx="80" cy="92" r="44" className="region" />
        <polygon data-i="2" points="46,64 40,24 74,52" className="region" />
        <polygon data-i="3" points="114,64 120,24 86,52" className="region" />
        <polygon data-i="4" points="50,58 46,36 66,52" className="region" />
        <polygon data-i="5" points="110,58 114,36 94,52" className="region" />
        <circle cx="65" cy="88" r="6" className="line-dot" />
        <circle cx="95" cy="88" r="6" className="line-dot" />
        <polygon data-i="6" points="80,100 74,108 86,108" className="region" />
        <path d="M80 108 C80 118 70 118 68 112" className="line" />
        <path d="M80 108 C80 118 90 118 92 112" className="line" />
        <path d="M114 168 C140 166 142 138 128 136" className="line" />
      </>
    ),
  },
  {
    id: 'house',
    name: 'بيت والشمس',
    emoji: '🏠',
    hint: 'لوّني البيت والشمس والسماء',
    art: (
      <>
        <circle data-i="0" cx="140" cy="40" r="24" className="region" />
        <polygon data-i="1" points="80,18 22,76 138,76" className="region" />
        <rect data-i="2" x="30" y="76" width="100" height="90" className="region" />
        <rect data-i="3" x="62" y="118" width="36" height="48" rx="4" className="region" />
        <rect data-i="4" x="40" y="90" width="26" height="24" rx="3" className="region" />
        <rect data-i="5" x="96" y="90" width="26" height="24" rx="3" className="region" />
        <rect data-i="6" x="112" y="44" width="12" height="22" rx="3" className="region" />
        <path data-i="7" d="M22 166 C40 154 60 176 80 166 C104 154 120 176 142 164 L142 198 H22 Z" className="region" />
        <path data-i="8" d="M6 26 C14 14 34 14 38 26 L38 30 C24 34 12 34 6 30 Z" className="region" />
      </>
    ),
  },
  {
    id: 'fish',
    name: 'سمكة',
    emoji: '🐟',
    hint: 'حطي ألوان البحر',
    art: (
      <>
        <ellipse data-i="0" cx="76" cy="100" rx="48" ry="34" className="region" />
        <polygon data-i="1" points="124,100 156,74 156,126" className="region" />
        <path data-i="2" d="M70 66 C80 46 96 46 104 60 C92 66 80 68 70 66 Z" className="region" />
        <circle data-i="3" cx="52" cy="90" r="9" className="region" />
        <circle cx="54" cy="90" r="4" className="line-dot" />
        <circle data-i="4" cx="34" cy="42" r="9" className="region" />
        <circle data-i="5" cx="52" cy="30" r="6" className="region" />
        <path d="M30 100 C34 108 42 108 46 100" className="line" />
        <path data-i="6" d="M20 140 C34 130 30 116 20 112 C14 124 14 132 20 140 Z" className="region" />
        <path data-i="7" d="M150 140 C162 130 160 118 150 112 C144 124 144 132 150 140 Z" className="region" />
      </>
    ),
  },
  {
    id: 'star',
    name: 'نجمة وهلال',
    emoji: '⭐',
    hint: 'نجمة منايا في السما',
    art: (
      <>
        <polygon
          data-i="0"
          points="80,16 96,60 144,62 106,90 118,136 80,110 42,136 54,90 16,62 64,60"
          className="region"
        />
        <path data-i="1" d="M132 128 A34 34 0 1 0 132 196 A28 28 0 1 1 132 128 Z" className="region" />
        <circle data-i="2" cx="34" cy="40" r="6" className="region" />
        <circle data-i="3" cx="146" cy="34" r="4" className="region" />
        <circle data-i="4" cx="26" cy="104" r="4" className="region" />
        <circle cx="70" cy="66" r="4" className="line-dot" />
        <circle cx="90" cy="66" r="4" className="line-dot" />
        <path d="M72 82 Q80 90 88 82" className="line" />
      </>
    ),
  },
];
