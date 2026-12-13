/**
 * كل صوت التطبيق بيتشغّل من ملفات mp3 مسجّلة عندنا بمصري (ar-EG) — شغالة على أي موبايل.
 * وأي جملة مش موجودة في الملفات (زي ردّ ماشا على صورة أو اسم مُنايا جوّه الجملة)
 * بتتولّد وقت التشغيل من سيرفرنا (/tts) بنفس صوت Gemini.
 * مفيش اعتماد على أصوات النظام (speechSynthesis) خالص.
 */
import CLIPS from './clips.json';

const MAP = CLIPS as Record<string, string>;

const TTS_ENDPOINT = 'https://monaya-review.sis-support-eg.workers.dev/tts';
const TTS_MAX = 280;

/** جملة بديلة ثابتة تتشغّل لو التوليد وقت التشغيل فشل، عشان تسمع حاجة دايمًا. */
const FALLBACK_LINE = 'أنا معاكي يا مُنايا. بصّي على اللي مكتوب تحت، وأنا معاكي.';

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}]/gu;

export function normalizeLine(text: string): string {
  return text.replace(EMOJI, '').replace(/\s+/g, ' ').replace(/^[\s.،!?]+|[\s.]+$/g, '').trim();
}

/** بنشغّل الجملة كاملة زي ما اتسجلت — من غير تقطيع ولا تركيب. */
function segments(text: string): string[] {
  return MAP[text] ? [text] : [];
}

/** تقسيم النص الطويل على نهايات الجمل (مش على نص كلمة) عشان حد السيرفر 300 حرف. */
function chunkForTts(text: string, max = TTS_MAX): string[] {
  if (text.length <= max) return [text];
  const sentences = text.match(/[^.!?؟\n]+[.!?؟\n]*/g) || [text];
  const out: string[] = [];
  let cur = '';
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if (!cur) cur = s;
    else if (cur.length + 1 + s.length <= max) cur += ' ' + s;
    else {
      out.push(cur);
      cur = s;
    }
  }
  if (cur) out.push(cur);
  const final: string[] = [];
  for (const c of out) {
    if (c.length <= max) final.push(c);
    else for (let i = 0; i < c.length; i += max) final.push(c.slice(i, i + max));
  }
  return final;
}

const ttsCache = new Map<string, string>();

let el: HTMLAudioElement | null = null;
let token = 0;

export function stopAudio() {
  token += 1;
  if (el) {
    try {
      el.pause();
      el.removeAttribute('src');
    } catch {
      /* ignore */
    }
    el = null;
  }
}

function playSrc(src: string, myToken: number, timeoutMs = 15000): Promise<void> {
  return new Promise((resolve) => {
    const a = new Audio(src);
    el = a;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    a.onended = finish;
    a.onerror = finish;
    a.play().catch(finish);
    window.setTimeout(finish, timeoutMs);
    const check = window.setInterval(() => {
      if (myToken !== token) {
        window.clearInterval(check);
        try {
          a.pause();
        } catch {
          /* ignore */
        }
        finish();
      }
    }, 300);
  });
}

/** بنجيب صوت الجملة من السيرفر ونحفظها في الكاش بتاع الجلسة. */
async function fetchTts(text: string): Promise<string | null> {
  const hit = ttsCache.get(text);
  if (hit) return hit;
  try {
    const res = await fetch(TTS_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.size) return null;
    const url = URL.createObjectURL(blob);
    ttsCache.set(text, url);
    return url;
  } catch {
    return null;
  }
}

/** يشغّل الجملة: من الملفات المسجّلة لو موجودة، وإلا بيولّدها وقت التشغيل. */
export async function playText(text: string): Promise<void> {
  const clean = normalizeLine(text);
  if (!clean) return;
  try {
    const w = window as unknown as { __sayLog?: [string, boolean][] };
    (w.__sayLog ||= []).push([clean, !!MAP[clean]]);
  } catch {
    /* ignore */
  }
  const myToken = token;

  const parts = segments(clean);
  if (parts.length) {
    for (const p of parts) {
      if (myToken !== token) return;
      const file = MAP[p];
      if (file) await playSrc(`audio/${file}`, myToken, 12000);
    }
    return;
  }

  // مش موجودة في الملفات → توليد وقت التشغيل
  for (const piece of chunkForTts(clean)) {
    if (myToken !== token) return;
    const url = await fetchTts(piece);
    if (!url) {
      const fb = MAP[FALLBACK_LINE];
      if (fb) await playSrc(`audio/${fb}`, myToken, 12000);
      return;
    }
    if (myToken !== token) return;
    await playSrc(url, myToken, 20000);
  }
}

/** نسبة تغطية النصوص المسجّلة (للاختبار). */
export function clipCoverage(lines: string[]): number {
  const ok = lines.filter((l) => {
    const c = normalizeLine(l);
    return !!MAP[c] || segments(c).length > 0;
  });
  return lines.length ? ok.length / lines.length : 1;
}
