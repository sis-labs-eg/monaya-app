import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';
import { arabicDate, parseBackup, SKILLS, todayKey, weekStart } from '../lib/types';
import { buildWeekReport, perfectDays, weakSpots } from '../lib/report';
import { JUZ_AMMA, memorizedCount } from '../data/quran';
import { arabicVoices, loadVoices, speak, speechStatus, wakeSpeech, type SpeechStatus } from '../lib/voice';
import { Card, Modal, Pill, Progress, SectionTitle, Stars } from '../components/ui';

export function Report() {
  const { state, set, reset, replace } = useStore();
  const { say } = useCompanion();
  const name = state.profile.name;
  const report = useMemo(() => buildWeekReport(state), [state]);
  const weak = useMemo(() => weakSpots(state), [state]);
  const memorized = memorizedCount(state.surahs);
  const [tab, setTab] = useState<'report' | 'album' | 'settings'>('report');
  const [albumOpen, setAlbumOpen] = useState<string | null>(null);
  const [draftName, setDraftName] = useState(name);
  const [showKey, setShowKey] = useState(false);
  const [voices, setVoices] = useState(() => arabicVoices());
  const [status, setStatus] = useState<SpeechStatus | null>(null);
  const [backupMsg, setBackupMsg] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monaya-backup-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setBackupMsg('اتحفظت النسخة الاحتياطية على جهازك 💾');
  };

  const importBackup = async (file: File) => {
    const parsed = parseBackup(await file.text());
    if (!parsed) {
      setBackupMsg('الملف ده مش نسخة احتياطية صحيحة. جرّبي ملف تاني.');
      return;
    }
    if (!window.confirm(`هتستبدل بيانات ${name} الحالية ببيانات النسخة الاحتياطية. نكمّل؟`)) return;
    replace(parsed);
    setDraftName(parsed.profile.name);
    setBackupMsg(`رجعت بيانات ${parsed.profile.name} من النسخة الاحتياطية ✅`);
  };

  const refreshVoices = async () => {
    await loadVoices();
    setVoices(arabicVoices());
    setStatus(speechStatus());
  };

  useEffect(() => {
    void loadVoices().then(() => {
      setVoices(arabicVoices());
      setStatus(speechStatus());
    });
  }, []);

  const fixSound = () => {
    wakeSpeech();
    void refreshVoices();
    speak('أهلاً يا مُنايا، أنا صحبتك. الصوت شغال دلوقتي 💖', {
      rate: state.settings.rate,
      pitch: state.settings.pitch,
      voiceName: state.settings.voiceName,
    });
  };

  return (
    <div className="page report">
      <header className="simple-head no-print">
        <h1>تقرير {name} 💖</h1>
        <p className="muted">
          {arabicDate(report.start)} — {arabicDate(report.end)}
        </p>
      </header>

      <div className="segmented no-print">
        <button type="button" className={tab === 'report' ? 'active' : ''} onClick={() => setTab('report')}>
          📊 التقرير
        </button>
        <button type="button" className={tab === 'album' ? 'active' : ''} onClick={() => setTab('album')}>
          🖼️ ألبومي
        </button>
        <button type="button" className={tab === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}>
          ⚙️ إعدادات
        </button>
      </div>

      {tab === 'report' && (
        <>
          <Card className="report-hero">
            <div className="row-between">
              <strong>📅 التقرير الأسبوعي</strong>
              <Pill tone="mint">{report.daysActive} يوم نشاط</Pill>
            </div>
            <p className="report-headline">{report.headline}</p>
            <div className="stat-grid">
              <div className="stat">
                <span>⭐</span>
                <strong>{report.stars}</strong>
                <small>نجوم</small>
              </div>
              <div className="stat">
                <span>⏱️</span>
                <strong>{report.minutes}</strong>
                <small>دقيقة تعلّم</small>
              </div>
              <div className="stat">
                <span>✅</span>
                <strong>{report.tasksDone}</strong>
                <small>مهمة</small>
              </div>
              <div className="stat">
                <span>📷</span>
                <strong>{report.photos}</strong>
                <small>صورة</small>
              </div>
              <div className="stat">
                <span>🎮</span>
                <strong>{report.games}</strong>
                <small>لعبة</small>
              </div>
              <div className="stat">
                <span>🔥</span>
                <strong>{state.streak}</strong>
                <small>يوم متواصل</small>
              </div>
            </div>
          </Card>

          <SectionTitle emoji="📈" title="مستوى المهارات" />
          <Card>
            <div className="skill-list">
              {SKILLS.map((s) => {
                const row = report.skills.find((x) => x.skill === s.key);
                const mastery = Math.round(state.skills[s.key] ?? 0);
                const acc = row?.pct;
                return (
                  <div key={s.key} className="skill-row">
                    <div className="skill-label">
                      <span>
                        {s.emoji} {s.label}
                      </span>
                      <small>
                        {mastery}% {acc !== null && acc !== undefined ? `· دقة ${Math.round(acc * 100)}%` : '· لسه مفيش تدريب'}
                      </small>
                    </div>
                    <Progress value={mastery} tone={mastery >= 70 ? 'mint' : mastery >= 40 ? 'sun' : 'pink'} />
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="two-col">
            <Card className="good-card">
              <strong>🌟 قوية في</strong>
              {report.strengths.length ? (
                <ul>
                  {report.strengths.map((s) => (
                    <li key={s.skill}>
                      {s.emoji} {s.label} — {Math.round((s.pct ?? 0) * 100)}% صح
                    </li>
                  ))}
                </ul>
              ) : (
                <p>لسه محتاجين شوية تدريب عشان نعرف نقاط القوة بوضوح. الأيام الجاية هتوضح.</p>
              )}
              <small>خلّيها تفضل شاطرة: زوّدي التحدي شوية كل أسبوع، وخليها تعلّم حد تاني.</small>
            </Card>

            <Card className="grow-card">
              <strong>🌱 محتاجة تنمو</strong>
              <ul>
                {weak.slice(0, 3).map((s) => (
                  <li key={s.skill}>
                    {s.emoji} {s.label} — {s.pct !== null ? `${Math.round(s.pct * 100)}% صح` : 'مفيش تدريب كفاية'}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <SectionTitle emoji="🗺️" title="خطة الأسبوع الجاي" />
          <Card>
            <ul className="plan-list">
              {report.nextWeek.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Card>

          <SectionTitle emoji="🕌" title="القرآن" />
          <Card>
            <div className="row-between">
              <strong>حفظت {memorized} من ٣٧ سورة (جزء عمّ)</strong>
              <Pill tone="mint">{Math.round((memorized / 37) * 100)}%</Pill>
            </div>
            <Progress value={(memorized / 37) * 100} tone="mint" />
            <p className="muted small">
              آخر سور: {report.surahsTouched.length ? report.surahsTouched.map((n) => JUZ_AMMA.find((s) => s.number === n)?.name).filter(Boolean).join(' · ') : 'لسه مفيش سماع الأسبوع ده'}
            </p>
            <button type="button" className="ghost-btn" onClick={() => say('حفظك للقرآن أحلى حاجة. اسمعي كل يوم سورة صغيرة وردديها مع المحفظة.')}>
              🔊 نصيحة
            </button>
          </Card>

          <SectionTitle emoji="💗" title="كلمة لماما وبابا" />
          <Card className="parent-note">
            <p>
              {name} {report.daysActive >= 4 ? 'منتظمة وحلوة' : 'محتاجة تشجيع وتنظيم أكتر'}، و{perfectDays(state) >= 3 ? 'بتخلّص مهامها بانتظام' : 'ينفع نثبّت وقت ثابت للمهام كل يوم'}.
              أحسن حاجة عملتها الأسبوع ده: {report.strengths[0]?.label ?? 'لسه بنبدأ'}.
            </p>
            <p className="muted small">
              في الأسبوع ده: {report.minutes} دقيقة تعلّم، و{report.tasksDone} مهمة متخلّصة.
            </p>
            <button type="button" className="primary-btn" onClick={() => window.print()}>
              🖨️ اطبعي/Pdf للتقرير
            </button>
          </Card>
        </>
      )}

      {tab === 'album' && (
        <>
          <SectionTitle emoji="🖼️" title="ألبوم مُنايا" extra={<span className="counter">{state.photos.length} صورة</span>} />
          {state.photos.length === 0 ? (
            <Card className="center muted">لسه مفيش صور. من «كاميرا» صوّري كتابة أو رسمة.</Card>
          ) : (
            <div className="album-grid">
              {state.photos.map((p) => (
                <button key={p.id} type="button" className="album-item" onClick={() => setAlbumOpen(p.id)}>
                  <img src={p.image} alt={p.prompt} />
                  <span>{p.prompt || 'صورة'}</span>
                </button>
              ))}
            </div>
          )}
          <Modal open={!!albumOpen} onClose={() => setAlbumOpen(null)} title="صورة من الألبوم">
            {(() => {
              const p = state.photos.find((x) => x.id === albumOpen);
              if (!p) return null;
              return (
                <div className="album-detail">
                  <img src={p.image} alt={p.prompt} />
                  <p className="muted">{p.prompt}</p>
                  <Stars n={p.stars} />
                  <p>{p.feedback}</p>
                  <small className="muted">{p.date}</small>
                </div>
              );
            })()}
          </Modal>
        </>
      )}

      {tab === 'settings' && (
        <>
          <SectionTitle emoji="👧" title="بيانات مُنايا" />
          <Card>
            <label className="field-label" htmlFor="child-name">
              الاسم
            </label>
            <input
              id="child-name"
              className="text-input"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={() => draftName.trim() && set((s) => ({ ...s, profile: { ...s.profile, name: draftName.trim() } }))}
            />
            <label className="field-label" htmlFor="grade">
              الصف الدراسي
            </label>
            <select
              id="grade"
              className="text-input"
              value={state.profile.grade}
              onChange={(e) => {
                const grade = Number(e.target.value);
                set((s) => ({ ...s, profile: { ...s.profile, grade } }));
                say(`خلاص يا ${draftName}، هنمشي على منهج ${grade === 1 ? 'أولى' : grade === 2 ? 'تانية' : 'الصف ' + grade} ابتدائي.`);
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={g}>
                  {g === 1 ? 'أولى ابتدائي' : g === 2 ? 'تانية ابتدائي' : `${g} ابتدائي`}
                </option>
              ))}
            </select>
            <p className="muted small">التطبيق بيكبّر الحساب والإنجليزي على حسب الصف، وعشان كده هيكمّل معاكي سنين.</p>
          </Card>

          <SectionTitle emoji="🔊" title="صوت مُنايا" />
          <Card>
            <div className="row-between">
              <span>الصوت شغال</span>
              <button
                type="button"
                className={`toggle ${state.settings.voiceOn ? 'on' : ''}`}
                onClick={() => {
                  const on = !state.settings.voiceOn;
                  set((s) => ({ ...s, settings: { ...s.settings, voiceOn: on } }));
                  if (on) speak('أنا مُنايا، صحبتك. هنتكلم ونتعلم سوا.', { rate: state.settings.rate, pitch: state.settings.pitch, voiceName: state.settings.voiceName });
                }}
              >
                <span />
              </button>
            </div>

            <label className="field-label">سرعة الكلام</label>
            <input
              type="range"
              min={0.6}
              max={1.2}
              step={0.05}
              value={state.settings.rate}
              onChange={(e) => set((s) => ({ ...s, settings: { ...s.settings, rate: Number(e.target.value) } }))}
            />

            <label className="field-label" htmlFor="voice-pick">
              صوت أنثوي (لو متاح على الجهاز)
            </label>
            <div className="row-gap">
              <select
                id="voice-pick"
                className="text-input"
                value={state.settings.voiceName}
                onChange={(e) => {
                  set((s) => ({ ...s, settings: { ...s.settings, voiceName: e.target.value } }));
                  speak('أهلاً يا مُنايا، أنا صحبتك مُنايا 💖', { voiceName: e.target.value });
                }}
                onFocus={refreshVoices}
              >
                <option value="">تلقائي (أحسن صوت عربي بنت)</option>
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
            <div className="btn-row">
              <button type="button" className="ghost-btn" onClick={refreshVoices}>
                🔄 تحديث الأصوات
              </button>
              <button type="button" className="ghost-btn" onClick={fixSound}>
                🔧 إصلاح الصوت
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => say(`أهلاً يا ${name}، أنا مُنايا، صحبتك. هنذاكر ونلعب ونحفظ قرآن سوا 💖`)}
              >
                🔊 جرّبي الصوت
              </button>
            </div>

            {status && (
              <p className="muted small">
                حالة الصوت: {status.speech ? 'المتصفح بيدعم الكلام' : 'المتصفح مش بيدعم الكلام'} ·{' '}
                {status.voices} صوت على الجهاز · {status.arabic} صوت عربي · {status.egyptian} مصري
              </p>
            )}
            {status?.inApp && (
              <p className="muted small">
                ⚠️ إنتوا فاتحين اللينك من جوه تطبيق (واتساب أو فيسبوك). الصوت بيتقفل جوه التطبيقات دي. افتحوا
                اللينك في Chrome أو Safari، أو من «إضافة إلى الشاشة الرئيسية».
              </p>
            )}
            {status && !status.inApp && status.speech && status.arabic === 0 && (
              <p className="muted small">
                ⚠️ مفيش صوت عربي متحمّل على الموبايل. نزّلوه من إعدادات الموبايل: Android ← اللغة والكلام ←
                تحويل النص لكلام ← عربي. iPhone ← إمكانية الوصول ← المحتوى المنطوق ← الأصوات ← عربي.
              </p>
            )}
            <p className="muted small">
              التطبيق بينطق الاسم «مُنايا» بضم الميم، وبيحوّل الكلام لعامية مصرية قبل ما يتكلم. ولو الصوت
              واقف أول مرة، دوسوا «🔧 إصلاح الصوت» مرة واحدة.
            </p>
          </Card>

          <SectionTitle emoji="🔑" title="تصحيح الصور بالذكاء الاصطناعي" />
          <Card>
            <p className="muted small">
              ضيفي مفتاح Gemini (مجاني من Google AI Studio) عشان التطبيق يصحح كتابة مُنايا ورسمها ويتكلم معاها.
              المفتاح بيتحفظ على جهازك بس.
            </p>
            <div className="row-gap">
              <input
                className="text-input"
                type={showKey ? 'text' : 'password'}
                placeholder="مفتاح Gemini API"
                value={state.settings.aiKey}
                onChange={(e) => set((s) => ({ ...s, settings: { ...s.settings, aiKey: e.target.value } }))}
              />
              <button type="button" className="ghost-btn" onClick={() => setShowKey((v) => !v)}>
                {showKey ? '🙈' : '👁️'}
              </button>
            </div>
            <p className="muted small">من غير مفتاح: الكاميرا بتحفظ الصور، وماما وبابا يراجعوها معاها.</p>
          </Card>

          <SectionTitle emoji="📱" title="التطبيق على الموبايل" />
          <Card>
            <p>
              <strong>لينك ويب:</strong> افتحي نفس اللينك من أي موبايل، والتحديثات توصل لوحدها.
            </p>
            <p>
              <strong>تثبيت كتطبيق:</strong> من Chrome اعمل «إضافة إلى الشاشة الرئيسية»، هيشتغل شكله زي التطبيق.
            </p>
            <p>
              <strong>APK:</strong> حوّلي اللينك لـ APK من PWABuilder أو Bubblewrap مرة واحدة، وبعد كده أي تحديث يوصل
              بدون تنزيل نسخة جديدة.
            </p>
          </Card>

          <SectionTitle emoji="🗂️" title="البيانات" />
          <Card>
            <p className="muted small">كل تقدّمها محفوظ على الجهاز. لو مسحتِ البيانات، هتضيع.</p>
            <p className="muted small">
              صدّري نسخة احتياطية كل فترة، واستورديها لو غيّرتِ الموبايل أو ضاعت البيانات.
            </p>
            <div className="btn-row">
              <button type="button" className="primary-btn" onClick={exportBackup}>
                💾 تصدير نسخة احتياطية
              </button>
              <button type="button" className="ghost-btn" onClick={() => fileRef.current?.click()}>
                📥 استيراد نسخة احتياطية
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void importBackup(file);
                e.target.value = '';
              }}
            />
            {backupMsg && <p className="muted small">{backupMsg}</p>}
            <button
              type="button"
              className="danger-btn"
              onClick={() => {
                if (window.confirm('متأكدة إنك عايزة تمسحي كل بيانات مُنايا؟')) {
                  reset();
                  setBackupMsg('');
                  say('مسحت البيانات. نبدأ من جديد يا مُنايا.');
                }
              }}
            >
              🗑️ مسح كل البيانات
            </button>
          </Card>

          <p className="muted small center">آخر تسجيل: {state.lastDay || todayKey()} · بدأت في {arabicDate(state.profile.joinedAt)} · أسبوع يبدأ {arabicDate(weekStart(todayKey()))}</p>
        </>
      )}
    </div>
  );
}
