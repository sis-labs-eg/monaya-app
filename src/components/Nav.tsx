export type Tab = 'home' | 'learn' | 'quran' | 'play' | 'camera' | 'report';

export const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'home', label: 'بيتي', emoji: '🏠' },
  { id: 'learn', label: 'أذاكر', emoji: '📚' },
  { id: 'quran', label: 'قرآن', emoji: '🕌' },
  { id: 'play', label: 'ألعب', emoji: '🎨' },
  { id: 'camera', label: 'كاميرا', emoji: '📷' },
  { id: 'report', label: 'تقريري', emoji: '💖' },
];

export function Nav({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }) {
  return (
    <nav className="nav" aria-label="أقسام التطبيق">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`nav-btn ${tab === t.id ? 'active' : ''}`}
          onClick={() => onTab(t.id)}
          aria-current={tab === t.id ? 'page' : undefined}
        >
          <span className="nav-emoji" aria-hidden>
            {t.emoji}
          </span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
