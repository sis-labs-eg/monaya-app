/**
 * صوت مُنايا: ملفات مسجّلة عندنا بمصري (شغالة على أي موبايل) + استماع من المتصفح.
 * مفيش speechSynthesis هنا خالص.
 */
import { playText, stopAudio } from './audio';

export type SpeechOpts = { rate?: number; pitch?: number; voiceName?: string };

export function hasSpeech(): boolean {
  return true;
}

export function speak(text: string, _opts: SpeechOpts = {}): Promise<void> {
  return playText(text);
}

export function stopSpeaking() {
  stopAudio();
}

export function loadVoices(): Promise<never[]> {
  return Promise.resolve([]);
}

export function primeSpeech() {
  /* مش محتاجينها: الصوت ملفات مسجّلة */
}

export function wakeSpeech() {
  /* مش محتاجينها */
}

export function speechStatus() {
  return { speech: true, inApp: false, voices: 1, arabic: 1 };
}

/* ---------- الاستماع (ميكروفون المتصفح) ---------- */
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
  }
}

export type Intent = { target: 'home' | 'learn' | 'quran' | 'play' | 'camera' | 'report' | 'color' | 'draw' | 'math' | 'none' };

function recog(): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  const C = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!C) return null;
  try {
    return new C();
  } catch {
    return null;
  }
}

export function speechInputSupported(): boolean {
  return !!recog();
}

export function listenOnce(): Promise<string> {
  return new Promise((resolve) => {
    const r = recog();
    if (!r) {
      resolve('');
      return;
    }
    let text = '';
    r.lang = 'ar-EG';
    r.continuous = false;
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e: any) => {
      try {
        text = e.results[0][0].transcript || '';
      } catch {
        text = '';
      }
    };
    r.onerror = () => resolve('');
    r.onend = () => resolve(text);
    try {
      r.start();
    } catch {
      resolve('');
    }
    window.setTimeout(() => {
      try {
        r.stop();
      } catch {
        /* ignore */
      }
    }, 6000);
  });
}

const RULES: [RegExp, Intent['target']][] = [
  [/قرآن|قران|سورة|سوره|مصحف|أسمع|اسمع/, 'quran'],
  [/أذاكر|اذاكر|ذاكر|حروف|حرف|أرقام|ارقام|حساب|رياض|إنجليزي|انجليزي/, 'learn'],
  [/ألعب|العب|لعبة|لعبه|لعب|أرسم|ارسم|رسم|تلوين|ألوان|الوان|ذاكرة|ذكره/, 'play'],
  [/كاميرا|صور|صورة|صوره|صحح|صحّح|كتابتي/, 'camera'],
  [/تقرير|تقارير|نتايج|نتائج|ماما|بابا/, 'report'],
  [/البيت|بيتي|الرئيسية|الرئيسيه|أول|اول/, 'home'],
];

export function detectIntent(text: string): Intent {
  const t = text.toLowerCase();
  for (const [re, target] of RULES) if (re.test(t)) return { target };
  return { target: 'none' };
}
