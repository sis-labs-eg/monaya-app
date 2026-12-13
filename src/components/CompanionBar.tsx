import { useCompanion } from '../lib/companion';
import { useStore } from '../lib/store';
import { Mascot } from './Mascot';

export function CompanionBar({ onMic }: { onMic: () => void }) {
  const { caption, speaking, listening, say, stop, error, supportsVoiceInput, voiceHint, fixVoice } = useCompanion();
  const { state } = useStore();
  const name = state.profile.name;

  return (
    <>
    {voiceHint && (
      <div className="voice-hint">
        <span>🔇 {voiceHint}</span>
        <button type="button" onClick={fixVoice}>
          شغّلي الصوت
        </button>
      </div>
    )}
    <div className={`companion-bar ${listening ? 'listening' : ''}`}>
      <button
        type="button"
        className="companion-avatar"
        onClick={() => say(`أنا مُنايا، صحبتك يا ${name}. قوليلي: عايزة ألعب، أو نذاكر، أو قرآن.`)}
        aria-label="مُنايا"
      >
        <Mascot size={44} mood={speaking ? 'wow' : 'happy'} />
      </button>

      <p className="companion-caption" aria-live="polite">
        {error || caption || `قوليلي يا ${name}: «عايزة ألعب» أو «نذاكر»`}
      </p>

      <div className="companion-buttons">
        {caption && (
          <button type="button" className="c-btn" onClick={() => (speaking ? stop() : say(caption))} aria-label="اسمعي تاني">
            {speaking ? '⏹️' : '🔊'}
          </button>
        )}
        <button
          type="button"
          className={`c-btn mic ${listening ? 'live' : ''}`}
          onClick={onMic}
          aria-label="اتكلمي مع مُنايا"
          disabled={!supportsVoiceInput && false}
        >
          {listening ? '👂' : '🎤'}
        </button>
      </div>
    </div>
    </>
  );
}
