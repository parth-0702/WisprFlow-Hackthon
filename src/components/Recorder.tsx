import { LoaderCircle, Mic, Plus, Square, X } from 'lucide-react';
import { useRecorder } from '../hooks/useRecorder';
export function Recorder({
  enhanced,
  language,
  onTranscript,
  hasText = false,
}: {
  enhanced: boolean;
  language: string;
  onTranscript: (s: string) => void;
  hasText?: boolean;
}) {
  const r = useRecorder(enhanced, language, onTranscript);
  const busy = r.status === 'requesting' || r.status === 'transcribing';
  const labels = {
    idle: 'Your words belong here.',
    requesting: 'Opening your microphone…',
    listening: 'Listening. Take your time.',
    silence: 'Still here. Speak when you’re ready.',
    stopped: 'Got it. Anything else?',
    transcribing: 'Transcribing your words…',
    error: 'Let’s try that again.',
  };
  return (
    <div className={`voice-interface ${r.active ? 'recording' : ''}`}>
      <div className="voice-caption" role="status" aria-live="polite">
        {labels[r.status]}
      </div>
      <div className="wave-area">
        <canvas ref={r.canvas} width={328} height={80} aria-hidden="true" />
        {!r.active && <div className="quiet-line" />}
      </div>
      <div className="voice-dock">
        <button
          className="icon-button"
          onClick={r.cancel}
          disabled={r.status === 'idle'}
          aria-label="Cancel recording"
        >
          <X size={18} />
        </button>
        <button
          className={`mic-button ${r.active ? 'active' : ''}`}
          disabled={busy}
          onClick={r.active ? r.stop : r.start}
          aria-label={r.active ? 'Stop recording' : 'Start recording'}
        >
          {busy ? (
            <LoaderCircle className="spin" />
          ) : r.active ? (
            <Square size={22} fill="currentColor" />
          ) : (
            <Mic size={26} />
          )}
        </button>
        <span className="timer">
          {String(Math.floor(r.seconds / 60)).padStart(2, '0')}:
          {String(r.seconds % 60).padStart(2, '0')}
        </span>
      </div>
      <p className="record-hint">
        {r.active ? (
          'Tap to finish recording'
        ) : busy ? (
          'One moment, please'
        ) : hasText ? (
          <>
            <Plus size={13} /> Record more information
          </>
        ) : (
          <>Tap the microphone to begin</>
        )}
      </p>
      {r.interim && <p className="live-transcript">{r.interim}</p>}
      {r.error && (
        <p className="error-message" role="alert">
          {r.error}
        </p>
      )}
    </div>
  );
}
