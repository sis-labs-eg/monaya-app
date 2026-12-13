import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useStore } from './store';
import { detectIntent, listenOnce, speak, speechInputSupported, stopSpeaking, wakeSpeech, type Intent } from './voice';

interface CompanionCtx {
  caption: string;
  speaking: boolean;
  listening: boolean;
  supportsVoiceInput: boolean;
  voiceHint: string;
  fixVoice: () => void;
  say: (text: string) => void;
  stop: () => void;
  listen: () => Promise<Intent | null>;
  error: string;
}

const Ctx = createContext<CompanionCtx | null>(null);

export function CompanionProvider({ children }: { children: ReactNode }) {
  const { state } = useStore();
  const { voiceOn, rate, pitch, voiceName } = state.settings;
  const [caption, setCaption] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [voiceHint, setVoiceHint] = useState('');
  const voiceOnRef = useRef(voiceOn);
  voiceOnRef.current = voiceOn;

  useEffect(() => {
    setVoiceHint('');
  }, []);

  const say = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      setCaption(text);
      if (!voiceOnRef.current) return;
      setSpeaking(true);
      speak(text, { rate, pitch, voiceName }).finally(() => setSpeaking(false));
    },
    [rate, pitch, voiceName]
  );

  const fixVoice = useCallback(() => {
    wakeSpeech();
    say('أهلاً يا مُنايا، أنا ماشا صحبتك. تقدر تسمعني دلوقتي؟');
    window.setTimeout(() => setVoiceHint(''), 6000);
  }, [say]);

  const stop = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
  }, []);

  const listen = useCallback(async (): Promise<Intent | null> => {
    if (!speechInputSupported()) {
      setError('الموبايل ده مش بيدعم الاستماع. استخدمي الزراير الكبيرة.');
      return null;
    }
    stopSpeaking();
    setError('');
    setListening(true);
    try {
      const transcript = await listenOnce();
      if (!transcript) {
        setError('مسمعتش كلام. جرّبي تاني وأنا سامعاكي.');
        return null;
      }
      setCaption(transcript);
      const intent = detectIntent(transcript);
      if (intent.target === 'none') {
        say(`معلش يا ${state.profile.name}، مفهمتش. قوليلي: عايزة ألعب، أو نذاكر، أو قرآن.`);
      }
      return intent;
    } catch {
      setError('معلش، مسمعتش. جرّبي تاني أو استخدمي الزراير.');
      return null;
    } finally {
      setListening(false);
    }
  }, [say, state.profile.name]);

  const value = useMemo<CompanionCtx>(
    () => ({ caption, speaking, listening, supportsVoiceInput: speechInputSupported(), say, stop, listen, error, voiceHint, fixVoice }),
    [caption, speaking, listening, say, stop, listen, error, voiceHint, fixVoice]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCompanion(): CompanionCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCompanion outside provider');
  return ctx;
}

/** Speak once when a screen opens. */
export function useWelcome(line: string) {
  const { say } = useCompanion();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const t = window.setTimeout(() => say(line), 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
