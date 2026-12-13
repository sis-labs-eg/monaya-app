import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';
import { ayahAudioUrl, dailySurahs, fetchSurah, memorizedCount, surahAudioUrl, surahMeta, type Ayah, JUZ_AMMA } from '../data/quran';
import { BigButton, Card, Progress, SectionTitle } from '../components/ui';

export function QuranPage() {
  const { state } = useStore();
  const [open, setOpen] = useState<number | null>(null);
  const memorized = memorizedCount(state.surahs);
  const daily = dailySurahs(state.surahs);

  if (open !== null) return <SurahView n={open} onBack={() => setOpen(null)} />;

  return (
    <div className="page">
      <header className="simple-head">
        <h1>قرآننا الحلو 🕌</h1>
        <p className="muted">جزء عمّ · سماع وترديد مع المحفظة</p>
      </header>

      <Card className="quran-progress">
        <div className="row-between">
          <strong>حفظت {memorized} من ٣٧ سورة</strong>
          <span className="pill tone-mint">جزء عمّ</span>
        </div>
        <Progress value={(memorized / 37) * 100} tone="mint" />
        <p className="muted small">سماع وترديد، والحفظ مع المحفظة، والتطبيق بيساعدك تراجعي.</p>
      </Card>

      <section>
        <SectionTitle emoji="🎧" title="ورد النهاردة" />
        <div className="daily-surahs">
          {daily.map((s) => (
            <BigButton
              key={s.number}
              emoji="🎧"
              label={`سورة ${s.name}`}
              sub={`${s.ayahs} آية · اسمعيها`}
              tone="mint"
              onClick={() => setOpen(s.number)}
            />
          ))}
        </div>
      </section>

      <SectionTitle emoji="📖" title="كل سور جزء عمّ" />
      <div className="surah-list">
        {JUZ_AMMA.map((s) => {
          const rec = state.surahs[s.number];
          return (
            <button key={s.number} type="button" className={`surah-item ${rec?.memorized ? 'done' : ''}`} onClick={() => setOpen(s.number)}>
              <span className="surah-num">{s.number}</span>
              <span className="surah-name">
                <strong>{s.name}</strong>
                <small>{s.ayahs} آية</small>
              </span>
              <span className="surah-state">{rec?.memorized ? '✅' : rec?.listened ? '🎧' : '·'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SurahView({ n, onBack }: { n: number; onBack: () => void }) {
  const { state, logQuran, markMemorized } = useStore();
  const { say, stop } = useCompanion();
  const name = state.profile.name;
  const meta = surahMeta(n);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState<number | 'surah' | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rec = state.surahs[n];
  const memorized = !!rec?.memorized;

  const load = () => {
    setLoading(true);
    setError('');
    fetchSurah(n)
      .then((a) => setAyahs(a))
      .catch(() => setError('مش عارفة أحمّل السورة. اتأكدي من النت وجرّبي تاني.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    return () => {
      audioRef.current?.pause();
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  const play = (src: string, key: number | 'surah') => {
    stop();
    if (playing === key) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = src;
    audioRef.current.onended = () => setPlaying(null);
    audioRef.current.onerror = () => {
      setPlaying(null);
      say('الصوت مش شغال. اتأكدي من النت.');
    };
    audioRef.current.play().then(
      () => {
        setPlaying(key);
        if (key === 'surah') logQuran(n, 'listen');
      },
      () => say('الصوت مش شغال دلوقتي. جرّبي تاني.')
    );
  };

  return (
    <div className="page">
      <div className="sub-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="رجوع">
          →
        </button>
        <h2>سورة {meta.name}</h2>
        <span className="pill tone-mint">{meta.ayahs} آية</span>
      </div>

      <Card className="surah-idea">
        <strong>💡 فكرة السورة</strong>
        <p>{meta.idea}</p>
      </Card>

      <div className="btn-row wrap">
        <button type="button" className="primary-btn" onClick={() => play(surahAudioUrl(n), 'surah')}>
          {playing === 'surah' ? '⏸️ وقفي' : '▶️ اسمعي السورة'}
        </button>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            logQuran(n, 'repeat');
            say(`برافو يا ${name}! ترديد جميل، وياريت تسمّعيها لماما كمان 💖`);
          }}
        >
          🎤 ردّدت السورة
        </button>
        <button
          type="button"
          className={`ghost-btn ${memorized ? 'active' : ''}`}
          onClick={() => {
            markMemorized(n, !memorized);
            say(memorized ? 'شيلنا علامة الحفظ.' : `ماشاء الله يا ${name}! سورة ${meta.name} اتحفظت 🎉`);
          }}
        >
          {memorized ? '✅ محفوظة' : '☆ حفظتها'}
        </button>
      </div>

      {loading && <Card className="muted center">بجيب السورة… ⏳</Card>}
      {error && (
        <Card className="center">
          <p>{error}</p>
          <button type="button" className="primary-btn" onClick={load}>
            جرّبي تاني
          </button>
        </Card>
      )}

      <div className="ayah-list" dir="rtl">
        {ayahs.map((a) => (
          <div key={a.n} className="ayah">
            <p className="ayah-text">{a.text}</p>
            <div className="ayah-foot">
              <span className="ayah-num">{a.n}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => play(ayahAudioUrl(a.global), a.global)}
                aria-label={`اسمعي الآية ${a.n}`}
              >
                {playing === a.global ? '⏸️' : '🔊'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {ayahs.length > 0 && (
        <Card className="tip-card">
          <strong>🎯 طريقة الحفظ</strong>
          <p>١) اسمعي الآية من المحفظة ٣ مرات. ٢) ردّدي وراها. ٣) قوليها لوحدك. ٤) سمّعيها لماما.</p>
        </Card>
      )}
    </div>
  );
}
