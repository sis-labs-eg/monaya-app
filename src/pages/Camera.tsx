import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { useCompanion } from '../lib/companion';
import { compressImage, reviewPhoto, type PhotoKind, type PhotoReview } from '../lib/ai';
import { BigButton, Card, Stars } from '../components/ui';

const KINDS: { id: PhotoKind; label: string; emoji: string }[] = [
  { id: 'writing', label: 'كتابة', emoji: '✍️' },
  { id: 'math', label: 'حساب', emoji: '🔢' },
  { id: 'drawing', label: 'رسم/تلوين', emoji: '🎨' },
  { id: 'quran', label: 'آية قرآن', emoji: '🕌' },
];

const IDEAS: Record<PhotoKind, string[]> = {
  writing: ['اكتبي حرف ب ٣ مرات', 'اكتبي كلمة (قلم)', 'اكتبي اسمك: مُنايا'],
  math: ['اكتبي ٣ + ٤ = ؟', 'اكتبي المسائل بتاعة الواجب', 'اكتبي الأرقام من ١ إلى ١٠'],
  drawing: ['ارسمي وردة بينك', 'ارسمي ماشا', 'ارسمي بيت وأهل بيتك'],
  quran: ['اكتبي سورة الإخلاص', 'اكتبي سورة الفلق', 'اكتبي سورة الناس'],
};

export function Camera({ initialPrompt, goLearn }: { initialPrompt: string; goLearn: () => void }) {
  const { state, addPhoto, answer } = useStore();
  const { say, speaking, stop } = useCompanion();
  const name = state.profile.name;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [ready, setReady] = useState(false);
  const [camError, setCamError] = useState(false);
  const [shot, setShot] = useState<string | null>(null);
  const [kind, setKind] = useState<PhotoKind>('writing');
  const [prompt, setPrompt] = useState(initialPrompt || '');
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<PhotoReview | null>(null);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');
  const hasKey = !!state.settings.aiKey.trim();

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setReady(true);
      } catch {
        setCamError(true);
      }
    };
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setReady(false);
  };

  const shoot = async () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const w = video.videoWidth || 720;
    const h = video.videoHeight || 960;
    const scale = Math.min(1, 1000 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.85);
    setShot(data);
    stopCamera();
    say(`صورة حلوة يا ${name}. دوسي «صحّحي لي» وأنا أبص عليها 💖`);
  };

  const fromFile = async (file: File) => {
    setErr('');
    const reader = new FileReader();
    reader.onload = async () => {
      const compressed = await compressImage(String(reader.result));
      setShot(compressed);
      stopCamera();
    };
    reader.onerror = () => setErr('مقدرتش أفتح الصورة دي. جرّبي صورة تانية.');
    reader.readAsDataURL(file);
  };

  const check = async () => {
    if (!shot || busy) return;
    setBusy(true);
    setReview(null);
    setErr('');
    stop();
    try {
      const result = await reviewPhoto({
        image: shot,
        kind,
        prompt: prompt || IDEAS[kind][0],
        name,
        grade: state.profile.grade,
        key: state.settings.aiKey,
      });
      setReview(result);
      // Only a real look can call it correct: no inflated accuracy in the report.
      answer({
        correct: result.ai && result.stars >= 3,
        skill: kind === 'drawing' ? 'art' : kind === 'math' ? 'math' : kind === 'quran' ? 'quran' : 'writing',
        minutes: 4,
      });
      say(result.good + '. ' + (result.fix || '') + ' ' + result.cheer);
    } catch {
      setErr('حصلت مشكلة وأنا ببص على الصورة. جرّبي تاني بعد شوية.');
    } finally {
      setBusy(false);
    }
  };

  const saveToAlbum = () => {
    if (!shot || !review) return;
    addPhoto({
      kind,
      prompt: prompt || IDEAS[kind][0],
      image: shot,
      feedback: `${review.good} ${review.fix}`,
      stars: review.stars,
    });
    setSaved(true);
    say(`حفظتها في ألبومك يا ${name}، وتقدّمك محفوظ 💗`);
  };

  const reset = () => {
    stop();
    setShot(null);
    setReview(null);
    setSaved(false);
    setBusy(false);
    setErr('');
    setCamError(false);
    setReady(false);
    setTimeout(() => {
      const start = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play().catch(() => undefined);
          }
          setReady(true);
        } catch {
          setCamError(true);
        }
      };
      start();
    }, 60);
  };

  return (
    <div className="page">
      <header className="simple-head">
        <h1>صحّحي لي 📷</h1>
        <p className="muted">صوّري كتابتك أو رسمتك، ومُنايا تشوفها وتقولك رأيها</p>
      </header>

      <div className="camera-stage">
        {shot ? (
          <img src={shot} alt="صورتك" className="shot" />
        ) : (
          <>
            <video ref={videoRef} className="camera-video" playsInline muted autoPlay hidden={!ready} />
            {!ready && !camError && <div className="camera-placeholder">بفتح الكاميرا… 📷</div>}
            {camError && (
              <div className="camera-placeholder">
                <span>الكاميرا مش متاحة هنا.</span>
                <button type="button" className="primary-btn" onClick={() => fileRef.current?.click()}>
                  📁 اختاري صورة من الموبايل
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void fromFile(f);
          e.target.value = '';
        }}
      />

      {!shot ? (
        <div className="btn-col">
          {ready && (
            <button type="button" className="shutter" onClick={shoot} aria-label="صوّري">
              <span />
            </button>
          )}
          <button type="button" className="ghost-btn" onClick={() => fileRef.current?.click()}>
            📁 أو اختاري صورة من الموبايل
          </button>
        </div>
      ) : (
        <>
          <div className="kind-row">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                className={`kind-chip ${kind === k.id ? 'active' : ''}`}
                onClick={() => {
                  setKind(k.id);
                  setPrompt('');
                  setReview(null);
                }}
              >
                {k.emoji} {k.label}
              </button>
            ))}
          </div>

          <Card>
            <label className="field-label" htmlFor="photo-prompt">
              عملتي إيه في الصورة؟
            </label>
            <input
              id="photo-prompt"
              className="text-input"
              value={prompt}
              placeholder={IDEAS[kind][0]}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="chips">
              {IDEAS[kind].map((idea) => (
                <button key={idea} type="button" className="chip" onClick={() => setPrompt(idea)}>
                  {idea}
                </button>
              ))}
            </div>
          </Card>

          {!hasKey && (
            <Card className="warn-card">
              <strong>🔑 التصحيح الذكي محتاج مفتاح Gemini</strong>
              <p>
                من غير مفتاح، مُنايا بتديك ملاحظات وخطوات تصحيح جاهزة، والصورة بتتحفظ في ألبومك. ولو عايزين
                تصحيح تلقائي للصورة نفسها، ضيفوا مفتاح Gemini من «تقريري ← إعدادات».
              </p>
            </Card>
          )}

          <div className="btn-col">
            <button type="button" className="primary-btn wide" onClick={check} disabled={busy}>
              {busy ? 'ببص على الصورة… 👀' : '💖 صحّحي لي'}
            </button>
            {review && !saved && (
              <button type="button" className="ghost-btn wide" onClick={saveToAlbum}>
                💾 احفظيها في ألبومي
              </button>
            )}
            <button type="button" className="ghost-btn wide" onClick={reset}>
              📷 صورة تانية
            </button>
          </div>

          {err && <Card className="warn-card">{err}</Card>}

          {review && (
            <Card className="review-card">
              <div className="row-between">
                <strong>{review.ai ? 'رأي مُنايا 🎀' : 'خطوات التصحيح 🎀'}</strong>
                <Stars n={review.stars} />
              </div>
              <p className="review-good">✅ {review.good}</p>
              {review.fix && <p className="review-fix">✏️ {review.fix}</p>}
              <p className="review-cheer">💗 {review.cheer}</p>
              <div className="btn-row">
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() =>
                    speaking ? stop() : say(`${review.good}. ${review.fix}. ${review.cheer}`)
                  }
                >
                  {speaking ? '⏹️ وقّفي' : '🔊 اسمعيها'}
                </button>
                <button type="button" className="ghost-btn" onClick={check} disabled={busy}>
                  🔁 صحّحيها تاني
                </button>
                <button type="button" className="ghost-btn" onClick={goLearn}>
                  📚 نكمّل مذاكرة
                </button>
              </div>
              {!review.ai && (
                <p className="muted small">
                  دي خطوات عشان تصححي بنفسك. لما ماما أو بابا يحطوا مفتاح Gemini، مُنايا هتشوف الصورة بنفسها.
                </p>
              )}
            </Card>
          )}

          {saved && (
            <Card className="ok-card">
              <strong>✅ اتحفظت في ألبومك</strong>
              <p>هتلاقيها في «تقريري ← ألبوم منايا».</p>
            </Card>
          )}
        </>
      )}

      <BigButton
        emoji="🔒"
        label="خصوصية الصور"
        sub="الصور بتتحفظ على الجهاز بس"
        onClick={() => say('صورك بتفضل على الجهاز بتاعك، ومحدش يشوفها غيرك.')}
        tone="plain"
      />
    </div>
  );
}
