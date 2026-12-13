/**
 * Female Arabic voice output (Egyptian when the device has it) and voice input.
 *
 * Phone browsers are picky about speech:
 * - iOS/Safari needs a "speech unlock" from a real touch before any audio plays.
 * - Android Chrome drops the first request when the voice list is still empty.
 * - cancel() + speak() in the same tick leaves the queue stuck on iOS.
 * - Long texts stop or hang on Android, so we speak them in short pieces.
 * Every one of those is handled here.
 */

import { forSpeech } from './egyptian';

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  onspeechend: (() => void) | null;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    __monayaVoiceUnlock?: boolean;
  }
}

const FEMALE_HINTS = ['hoda', 'salma', 'zariyah', 'zeina', 'laila', 'layla', 'amany', 'amina', 'fatima', 'sana', 'maryam', 'female', 'هدى', 'سلمى', 'زينة', 'ليلى'];
const MALE_HINTS = ['naayf', 'hamed', 'omar', 'shakir', 'bassel', 'maged', 'male', 'حمادة'];

let cached: SpeechSynthesisVoice[] = [];
let primed = false;
let session = 0;

export function hasSpeech(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
}

function synth(): SpeechSynthesis | null {
  return hasSpeech() ? window.speechSynthesis : null;
}

/** Pull the voice list right now (synchronous, no promise). */
function syncVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  try {
    const v = s.getVoices();
    if (v.length) cached = v;
  } catch {
    /* ignore */
  }
  return cached;
}

/**
 * iPhone/Safari blocks speech until one utterance starts inside a touch.
 * We do it once, very quiet and very short, on the first user touch.
 */
export function primeSpeech() {
  const s = synth();
  if (!s || primed) return;
  primed = true;
  try {
    const u = new SpeechSynthesisUtterance('أهلاً');
    u.volume = 0.02;
    u.rate = 2;
    u.pitch = 1;
    u.lang = 'ar-EG';
    const ar = cached.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (ar) u.voice = ar;
    s.speak(u);
  } catch {
    primed = false;
  }
}

/** Call this from a real tap when the sound did not start. */
export function wakeSpeech() {
  primed = false;
  primeSpeech();
  syncVoices();
}

function installUnlock() {
  if (typeof window === 'undefined') return;
  if (window.__monayaVoiceUnlock) return;
  window.__monayaVoiceUnlock = true;
  let count = 0;
  const first = () => {
    // The first real touch unlocks speech, even if an earlier page load tried.
    if (count === 0) {
      count += 1;
      primed = false;
      primeSpeech();
    }
    syncVoices();
    void loadVoices();
  };
  const opts: AddEventListenerOptions = { passive: true };
  window.addEventListener('pointerdown', first, opts);
  window.addEventListener('touchstart', first, opts);
  window.addEventListener('keydown', first, opts);
  window.addEventListener('click', first, opts);
}

if (typeof window !== 'undefined') installUnlock();

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const s = synth();
  if (!s) return Promise.resolve([]);
  const have = syncVoices();
  if (have.length) return Promise.resolve(have);
  return new Promise((resolve) => {
    let tries = 0;
    const finish = () => resolve(cached);
    const timer = window.setInterval(() => {
      tries += 1;
      if (syncVoices().length || tries >= 12) {
        window.clearInterval(timer);
        finish();
      }
    }, 250);
    try {
      s.onvoiceschanged = () => {
        if (syncVoices().length) {
          window.clearInterval(timer);
          finish();
        }
      };
    } catch {
      /* ignore */
    }
  });
}

export function arabicVoices(): SpeechSynthesisVoice[] {
  return syncVoices().filter((v) => v.lang.toLowerCase().startsWith('ar'));
}

export function pickArabicVoice(preferredName?: string): SpeechSynthesisVoice | null {
  const list = syncVoices();
  if (!list.length) return null;
  if (preferredName) {
    const exact = list.find((v) => v.name === preferredName);
    if (exact) return exact;
  }
  const ar = list.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  if (!ar.length) return null;
  const score = (v: SpeechSynthesisVoice) => {
    const n = v.name.toLowerCase();
    let s = 0;
    if (v.lang.toLowerCase().startsWith('ar-eg')) s += 6;
    else if (v.lang.toLowerCase().startsWith('ar-sa')) s += 2;
    if (FEMALE_HINTS.some((h) => n.includes(h))) s += 4;
    if (MALE_HINTS.some((h) => n.includes(h))) s -= 4;
    if (n.includes('google')) s += 2;
    if (n.includes('natural') || n.includes('enhanced')) s += 1;
    return s;
  };
  return [...ar].sort((a, b) => score(b) - score(a))[0] ?? null;
}

export interface SpeechStatus {
  speech: boolean;
  voices: number;
  arabic: number;
  egyptian: number;
  inApp: boolean;
  ios: boolean;
}

/** Shown in settings so a parent can see why the sound is silent. */
export function speechStatus(): SpeechStatus {
  const list = syncVoices();
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  return {
    speech: hasSpeech(),
    voices: list.length,
    arabic: list.filter((v) => v.lang.toLowerCase().startsWith('ar')).length,
    egyptian: list.filter((v) => v.lang.toLowerCase().startsWith('ar-eg')).length,
    inApp: /(FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|Twitter|Musical|TikTok|; wv\))/i.test(ua),
    ios: /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document),
  };
}

let currentUtterance: SpeechSynthesisUtterance | null = null;

export interface SpeakOpts {
  rate?: number;
  pitch?: number;
  voiceName?: string;
  onEnd?: () => void;
  interrupt?: boolean;
}

/** Split long speech into short pieces: Android hangs on long utterances. */
function chunkText(text: string, max = 140): string[] {
  const raw = text.match(/[^.!?؟\n]+[.!?؟]*\s*/g) ?? [text];
  const out: string[] = [];
  let buf = '';
  const pushLong = (p: string) => {
    let line = '';
    for (const w of p.split(/\s+/)) {
      if ((line + ' ' + w).trim().length > max) {
        if (line) out.push(line);
        line = w;
      } else line = line ? line + ' ' + w : w;
    }
    if (line) out.push(line);
  };
  for (const piece of raw) {
    const p = piece.trim();
    if (!p) continue;
    if (p.length > max) {
      if (buf) {
        out.push(buf);
        buf = '';
      }
      pushLong(p);
      continue;
    }
    if ((buf + ' ' + p).trim().length > max) {
      if (buf) out.push(buf);
      buf = p;
    } else buf = buf ? buf + ' ' + p : p;
  }
  if (buf) out.push(buf);
  return out.length ? out : [text];
}

export function speak(text: string, opts: SpeakOpts = {}): Promise<void> {
  const s = synth();
  if (!s) return Promise.resolve();
  const speechText = forSpeech(text);
  if (!speechText) return Promise.resolve();

  syncVoices();
  const mine = ++session;
  const pieces = chunkText(speechText);
  const wait = !primed;

  if (!primed) primeSpeech();

  if (opts.interrupt !== false) {
    try {
      s.cancel();
    } catch {
      /* ignore */
    }
  }

  return new Promise((resolve) => {
    let finished = false;
    let keepAlive = 0;
    let guard = 0;

    const done = () => {
      if (finished) return;
      finished = true;
      window.clearInterval(keepAlive);
      window.clearTimeout(guard);
      currentUtterance = null;
      opts.onEnd?.();
      resolve();
    };

    // Android Chrome sometimes pauses on its own.
    keepAlive = window.setInterval(() => {
      try {
        if (s.paused) s.resume();
      } catch {
        /* ignore */
      }
    }, 2500);

    guard = window.setTimeout(done, Math.min(60000, 6000 + speechText.length * 320));

    const start = (index: number, retried = false) => {
      if (finished || mine !== session) {
        done();
        return;
      }
      if (index >= pieces.length) {
        done();
        return;
      }
      const u = new SpeechSynthesisUtterance(pieces[index]);
      const voice = pickArabicVoice(opts.voiceName);
      if (voice) u.voice = voice;
      // Always ask for Egyptian Arabic: the phone picks its Arabic voice.
      u.lang = 'ar-EG';
      u.rate = opts.rate ?? 0.85;
      u.pitch = opts.pitch ?? 1.15;
      u.volume = 1;

      let started = false;
      u.onstart = () => {
        started = true;
      };
      u.onend = () => start(index + 1);
      u.onerror = (e: any) => {
        const err = String(e?.error ?? '');
        if (err === 'interrupted' || err === 'canceled') {
          done();
          return;
        }
        start(index + 1);
      };

      currentUtterance = u;
      try {
        s.speak(u);
      } catch {
        start(index + 1);
        return;
      }

      // If the phone swallowed it, resume once, then retry this piece once.
      window.setTimeout(() => {
        if (finished || mine !== session || started) return;
        try {
          s.resume();
        } catch {
          /* ignore */
        }
        if (!retried) start(index, true);
        else start(index + 1);
      }, 1400);
    };

    window.setTimeout(() => start(0), wait ? 260 : 60);
  });
}

export function stopSpeaking() {
  session += 1;
  const s = synth();
  if (s) {
    try {
      s.cancel();
    } catch {
      /* ignore */
    }
  }
  currentUtterance = null;
}

export function isSpeaking(): boolean {
  return !!currentUtterance;
}

export function speechInputSupported(): boolean {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/** Listen once and return the Egyptian-Arabic transcript. */
export function listenOnce(timeoutMs = 8000): Promise<string> {
  const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!Ctor) return Promise.reject(new Error('no-speech-input'));
  return new Promise((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = 'ar-EG';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    let done = false;
    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      fn();
    };
    const timer = window.setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* noop */
      }
      finish(() => reject(new Error('timeout')));
    }, timeoutMs);

    rec.onresult = (e: any) => {
      window.clearTimeout(timer);
      const parts: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        for (let j = 0; j < e.results[i].length; j++) parts.push(e.results[i][j].transcript);
      }
      finish(() => resolve(parts.join(' ').trim()));
    };
    rec.onerror = (e: any) => {
      window.clearTimeout(timer);
      finish(() => reject(new Error(e?.error ?? 'speech-error')));
    };
    rec.onend = () => {
      window.clearTimeout(timer);
      finish(() => reject(new Error('no-result')));
    };
    try {
      rec.start();
    } catch (err) {
      window.clearTimeout(timer);
      finish(() => reject(err as Error));
    }
  });
}

export interface Intent {
  target: 'home' | 'learn' | 'quran' | 'play' | 'camera' | 'report' | 'color' | 'draw' | 'math' | 'none';
  raw: string;
}

const RULES: { target: Intent['target']; words: string[] }[] = [
  { target: 'quran', words: ['قرآن', 'قران', 'سورة', 'سوره', 'جزء', 'عم'] },
  { target: 'camera', words: ['كاميرا', 'صور', 'صورة', 'صوري', 'كشكول', 'واجب'] },
  { target: 'math', words: ['حساب', 'رياضيات', 'أرقام', 'ارقام', 'جمع', 'طرح', 'مسائل'] },
  { target: 'color', words: ['تلوين', 'ألوان', 'الوان', 'لون'] },
  { target: 'draw', words: ['رسم', 'أرسم', 'ارسم', 'أرسمي'] },
  { target: 'play', words: ['ألعب', 'العب', 'لعبة', 'لعبه', 'لعب'] },
  { target: 'learn', words: ['أذاكر', 'اذاكر', 'مذاكرة', 'مذاكره', 'درس', 'عربي', 'إنجليزي', 'انجليزي', 'حروف'] },
  { target: 'report', words: ['تقرير', 'تقريري', 'نتايج', 'نتائج', 'مستوايا'] },
  { target: 'home', words: ['الرئيسية', 'الرئيسيه', 'البيت'] },
];

export function detectIntent(text: string): Intent {
  const t = text.toLowerCase().replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  for (const rule of RULES) {
    if (rule.words.some((w) => t.includes(w.replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')))) {
      return { target: rule.target, raw: text };
    }
  }
  return { target: 'none', raw: text };
}
