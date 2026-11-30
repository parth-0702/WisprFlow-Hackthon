import { LoaderCircle, Mic, Plus, Square, X, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useRecorder } from '../hooks/useRecorder';
import {
  QuestionTurnController,
  type QuestionTurn,
  type ReadQuestion,
  type TurnPhase,
} from '../services/questionTurn';
export function Recorder({
  enhanced,
  language,
  onTranscript,
  hasText = false,
  question,
  readQuestion,
  stopSpeaking,
  onSkip,
  disabled = false,
}: {
  enhanced: boolean;
  language: string;
  onTranscript: (s: string) => void;
  hasText?: boolean;
  question?: QuestionTurn;
  readQuestion?: ReadQuestion;
  stopSpeaking?: () => void;
  onSkip?: () => void;
  disabled?: boolean;
}) {
  const r = useRecorder(enhanced, language, onTranscript);
  const [phase, setPhase] = useState<TurnPhase>('idle');
  const [typedAnswer, setTypedAnswer] = useState('');
  const container = useRef<HTMLDivElement>(null);
  const actions = useRef({ r, readQuestion, stopSpeaking });
  actions.current = { r, readQuestion, stopSpeaking };
  const controller = useRef<QuestionTurnController | null>(null);
  controller.current ??= new QuestionTurnController({
    read: (text, lang, onComplete, onFailure) => {
      if (actions.current.readQuestion)
        actions.current.readQuestion(text, lang, onComplete, onFailure);
      else onFailure?.();
    },
    stopReading: () => actions.current.stopSpeaking?.(),
    startRecording: () => {
      void actions.current.r.start();
    },
    cancelRecording: () => actions.current.r.cancel(),
    onPhase: setPhase,
  });
  useEffect(() => {
    if (!question || disabled) return;
    setTypedAnswer('');
    controller.current!.ask(question);
    container.current?.scrollIntoView({
      block: 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
    return () => controller.current!.cancel();
  }, [question?.id, disabled]);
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
    <div
      ref={container}
      className={`voice-interface ${r.active ? 'recording' : ''} ${question ? 'question-recorder' : ''}`}
    >
      {question && (
        <div className="conversation-question">
          <div className="conversation-question-top">
            <span>
              QUESTION {question.position} OF {question.total}
            </span>
            <button
              className="icon-button"
              disabled={disabled}
              onClick={() => controller.current!.ask(question)}
              aria-label="Repeat question and listen for answer"
            >
              <Volume2 size={17} />
            </button>
          </div>
          <p lang={question.language}>{question.text}</p>
          <span className="question-instruction">
            {phase === 'speaking'
              ? 'Listen first. Your microphone will turn on when the question ends.'
              : r.active
                ? 'Speak your answer naturally. Tap Finish answer when you’re done.'
                : r.status === 'requesting'
                  ? 'Allow microphone access if your browser asks.'
                  : r.status === 'transcribing'
                    ? 'Turning your answer into words…'
                    : 'Answer using the microphone below, or type your answer.'}
          </span>
        </div>
      )}
      {question && phase === 'manual' && (
        <form
          className="typed-answer"
          onSubmit={(event) => {
            event.preventDefault();
            if (!typedAnswer.trim()) return;
            controller.current!.cancel();
            onTranscript(typedAnswer.trim());
            setTypedAnswer('');
          }}
        >
          <label htmlFor={`answer-${question.id}`}>Your answer</label>
          <textarea
            id={`answer-${question.id}`}
            rows={2}
            autoFocus
            value={typedAnswer}
            onChange={(event) => setTypedAnswer(event.target.value)}
            placeholder="Type your answer to this question…"
          />
          <button
            className="button primary"
            disabled={!typedAnswer.trim() || disabled}
            type="submit"
          >
            Save answer
          </button>
        </form>
      )}
      <div className="voice-caption" role="status" aria-live="polite">
        {phase === 'speaking'
          ? 'Listen to the question…'
          : question && r.active
            ? 'Your turn—answer now.'
            : labels[r.status]}
      </div>
      <div className="wave-area">
        <canvas ref={r.canvas} width={328} height={80} aria-hidden="true" />
        {!r.active && <div className="quiet-line" />}
      </div>
      <div className="voice-dock">
        <button
          className="icon-button"
          onClick={() => controller.current!.cancel()}
          disabled={disabled || (r.status === 'idle' && phase === 'idle')}
          aria-label="Cancel recording"
        >
          <X size={18} />
        </button>
        <button
          className={`mic-button ${r.active ? 'active' : ''}`}
          disabled={busy || disabled}
          aria-pressed={r.active}
          onClick={r.active ? r.stop : controller.current.startManually}
          aria-label={r.active ? 'Stop recording' : 'Start recording'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              className="mic-glyph"
              key={busy ? 'busy' : r.active ? 'recording' : 'idle'}
              initial={{ opacity: 0, scale: 0.7, rotate: -12 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.7, rotate: 12 }}
              transition={{ duration: 0.13 }}
            >
              {busy ? (
                <LoaderCircle className="spin" />
              ) : r.active ? (
                <Square size={22} fill="currentColor" />
              ) : (
                <Mic size={26} />
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        <span className="timer">
          {String(Math.floor(r.seconds / 60)).padStart(2, '0')}:
          {String(r.seconds % 60).padStart(2, '0')}
        </span>
      </div>
      {question && r.active && (
        <button className="button primary finish-answer" onClick={r.stop}>
          <Square size={14} fill="currentColor" /> Finish answer
        </button>
      )}
      <p className="record-hint">
        {phase === 'speaking' ? (
          'Microphone paused while the question is read aloud'
        ) : r.active ? (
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
      {question && (
        <div className="question-alternatives">
          <button
            className="text-link"
            onClick={() => {
              controller.current!.cancel();
              setPhase('manual');
            }}
          >
            Type my answer instead
          </button>
          {onSkip && (
            <button
              className="text-link"
              disabled={disabled}
              onClick={() => {
                controller.current!.cancel();
                onSkip();
              }}
            >
              Skip and use placeholders
            </button>
          )}
        </div>
      )}
    </div>
  );
}
