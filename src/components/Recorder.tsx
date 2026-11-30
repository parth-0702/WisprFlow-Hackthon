import { LiquidMetalButton } from './LiquidMetalButton';
import { LoaderCircle, Mic, Plus, Square, Volume2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../shared/letter';
import { useRecorder } from '../hooks/useRecorder';
import { ui, useLanguage } from '../i18n';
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
  onTranscript: (s: string, language?: Language) => void;
  hasText?: boolean;
  question?: QuestionTurn;
  readQuestion?: ReadQuestion;
  stopSpeaking?: () => void;
  onSkip?: () => void;
  disabled?: boolean;
}) {
  const { t: appCopy } = useLanguage();
  const t = question ? ui[question.language] : appCopy;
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
    idle: t.idle,
    requesting: t.requesting,
    listening: t.listening,
    silence: t.silence,
    stopped: t.stopped,
    transcribing: t.transcribing,
    error: t.recordError,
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
              {t.question} {question.position} {t.of} {question.total}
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
              ? t.listenHint
              : r.active
                ? t.answerHint
                : r.status === 'requesting'
                  ? t.permission
                  : r.status === 'transcribing'
                    ? t.transcribeHint
                    : t.answerFallback}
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
          <label htmlFor={`answer-${question.id}`}>{t.yourAnswer}</label>
          <textarea
            id={`answer-${question.id}`}
            rows={2}
            autoFocus
            value={typedAnswer}
            onChange={(event) => setTypedAnswer(event.target.value)}
            placeholder={t.answerPlaceholder}
          />
          <LiquidMetalButton
            className="button primary"
            disabled={!typedAnswer.trim() || disabled}
            type="submit"
          >
            {t.saveAnswer}
          </LiquidMetalButton>
        </form>
      )}
      <div className="voice-caption" role="status" aria-live="polite">
        {phase === 'speaking' ? t.listen : question && r.active ? t.yourTurn : labels[r.status]}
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
        <LiquidMetalButton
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
        </LiquidMetalButton>
        <span className="timer">
          {String(Math.floor(r.seconds / 60)).padStart(2, '0')}:
          {String(r.seconds % 60).padStart(2, '0')}
        </span>
      </div>
      {question && r.active && (
        <LiquidMetalButton className="button primary finish-answer" onClick={r.stop}>
          <Square size={14} fill="currentColor" /> {t.finishAnswer}
        </LiquidMetalButton>
      )}
      <p className="record-hint">
        {phase === 'speaking' ? (
          t.paused
        ) : r.active ? (
          t.tapFinish
        ) : busy ? (
          t.moment
        ) : hasText ? (
          <>
            <Plus size={13} /> {t.more}
          </>
        ) : (
          <>{t.tapBegin}</>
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
            {t.typeInstead}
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
              {t.skip}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
