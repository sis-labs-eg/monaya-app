/**
 * كل صوت التطبيق بيتسجّل عندنا بمصري (ar-EG) وبيتشغّل من ملفات mp3.
 * مفيش اعتماد على أصوات النظام (speechSynthesis) خالص، فبيشتغل على أي موبايل.
 */
import CLIPS from './clips.json';

const MAP = CLIPS as Record<string, string>;

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}]/gu;

export function normalizeLine(text: string): string {
  return text.replace(EMOJI, '').replace(/\s+/g, ' ').replace(/^[\s.،!?]+|[\s.]+$/g, '').trim();
}

/** بنشغّل الجملة كاملة زي ما اتسجلت — من غير تقطيع ولا تركيب. */
function segments(text: string): string[] {
  return MAP[text] ? [text] : [];
}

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

function playOne(file: string, myToken: number): Promise<void> {
  return new Promise((resolve) => {
    const a = new Audio(`audio/${file}`);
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
    window.setTimeout(finish, 12000);
    const check = window.setInterval(() => {
      if (myToken !== token) {
        window.clearInterval(check);
        finish();
      }
    }, 300);
  });
}

/** يشغّل الجملة من الملفات المسجّلة. بيرجع بعد ما الصوت يخلص. */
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
  for (const p of parts) {
    if (myToken !== token) return;
    const file = MAP[p];
    if (file) await playOne(file, myToken);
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
