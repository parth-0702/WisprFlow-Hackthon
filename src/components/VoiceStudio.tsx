import { ChevronDown, Feather, FileText, LoaderCircle, ShieldCheck, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { Dispatch, SetStateAction } from 'react';
import {
  questionTranslations,
  languages,
  type categories,
  type Facts,
  type Language,
} from '../../shared/letter';
import { Recorder } from './Recorder';
import type { QuestionTurn, ReadQuestion } from '../services/questionTurn';
type Setter<T> = Dispatch<SetStateAction<T>>;
type Selected = (typeof categories)[number] | undefined;
type Prepare = (
  skipMissing?: boolean,
  revision?: string,
  targetLanguage?: Language,
) => Promise<void>;

interface Props {
  ai: boolean;
  stt: boolean;
  selected: Selected;
  spoken: string;
  setSpoken: Setter<string>;
  language: Language;
  setLanguage: Setter<Language>;
  field: keyof Facts;
  setField: Setter<keyof Facts>;
  questions: QuestionTurn[];
  answeredQuestions: boolean;
  askField: (field: keyof Facts) => void;
  prepare: Prepare;
  append: (text: string) => void;
  transcript: string;
  setTranscript: Setter<string>;
  facts: Facts;
  setFacts: Setter<Facts>;
  busy: boolean;
  speak: ReadQuestion;
  stopSpeaking: () => void;
}
export function VoiceStudio({
  ai,
  stt,
  selected,
  spoken,
  setSpoken,
  language,
  setLanguage,
  field,
  setField,
  questions,
  answeredQuestions,
  askField,
  prepare,
  append,
  transcript,
  setTranscript,
  facts,
  setFacts,
  busy,
  speak,
  stopSpeaking,
}: Props) {
  const speechLanguage = spoken === 'hi' || spoken === 'gu' ? spoken : 'en';
  const prompts = questionTranslations[speechLanguage];
  return (
    <section className="studio-screen">
      <div className="screen-heading">
        <motion.div layoutId="selected-category" className="category-chip">
          <FileText size={13} />
          {selected?.title}
        </motion.div>
        <h1>
          Speak freely.
          <br className="mobile-break" /> <em>We’ll find the right words.</em>
        </h1>
        <p>Your thoughts don’t need to be perfect. Just yours.</p>
      </div>
      <div className="studio-layout">
        <aside className="guidance">
          <span className="eyebrow">THINGS YOU CAN MENTION</span>
          <h3>
            A little guidance,
            <br />
            if you need it.
          </h3>
          <ul>
            <li>Who you’re writing to</li>
            <li>{selected?.hint}</li>
            <li>Any important dates</li>
            <li>Your name and organisation</li>
          </ul>
          <p>Speak naturally, as if you’re explaining it to a friend.</p>
        </aside>
        <div className="studio-main">
          <div className="language-row">
            <label>
              I’m speaking{' '}
              <span className="select-wrap">
                <select value={spoken} onChange={(e) => setSpoken(e.target.value)}>
                  <option value="en">English</option>
                  <option value="hi">हिन्दी</option>
                  <option value="gu">ગુજરાતી</option>
                  {stt && <option value="auto">Auto-detect</option>}
                </select>
                <ChevronDown size={12} />
              </span>
            </label>
            <span className="language-divider" />
            <label>
              Write in{' '}
              <span className="select-wrap">
                <select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                  {Object.entries(languages).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <ChevronDown size={12} />
              </span>
            </label>
          </div>
          {!ai && !questions.length && (
            <div className="guided-question">
              <div className="guided-top">
                <span>GUIDED DICTATION</span>
                <button
                  className="icon-button"
                  onClick={() => askField(field)}
                  aria-label="Read question aloud"
                >
                  <Volume2 size={16} />
                </button>
              </div>
              <label htmlFor="dictation-field">Which detail are you speaking?</label>
              <select
                id="dictation-field"
                value={field}
                onChange={(e) => setField(e.target.value as keyof Facts)}
              >
                {Object.entries(prompts).map(([key, label]) => (
                  <option value={key} key={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <Recorder
            key={`${stt}-${spoken}`}
            enhanced={stt}
            language={spoken}
            onTranscript={append}
            hasText={!!transcript}
            question={questions[0]}
            readQuestion={speak}
            stopSpeaking={stopSpeaking}
            onSkip={() => void prepare(true)}
            disabled={busy}
          />
          {answeredQuestions && !questions.length && (
            <div className="answers-ready" role="status">
              <p>Your answers are captured. Let’s put them into your letter.</p>
              <button className="button primary" disabled={busy} onClick={() => void prepare()}>
                <Feather size={16} /> Use my answers
              </button>
            </div>
          )}
          <div className="transcript-panel">
            <div>
              <label htmlFor="transcript">{ai ? 'Your words' : 'Your recording transcript'}</label>
              <span>Editable, always</span>
            </div>
            <textarea
              id="transcript"
              placeholder="Prefer to type? Tell us what your letter should say…"
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                if (!ai) setFacts((f) => ({ ...f, [field]: e.target.value }));
              }}
              rows={3}
            />
          </div>
          {!ai && (
            <details className="facts-details" open>
              <summary>
                Review your details <span>Speak or edit each detail</span>
              </summary>
              <div className="facts-grid">
                {Object.entries(prompts).map(([key, label]) => (
                  <label key={key}>
                    {
                      (
                        {
                          purpose: 'Your request / reason',
                          recipient: 'Recipient & organisation',
                          dates: 'Important dates',
                          senderName: 'Your name',
                          senderDetails: 'Your organisation / details',
                        } as Record<string, string>
                      )[key]
                    }
                    <textarea
                      rows={key === 'purpose' ? 3 : 1}
                      value={facts[key as keyof Facts]}
                      placeholder={label}
                      onChange={(e) => setFacts((f) => ({ ...f, [key]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>
              <p>
                Templates keep your details in the language you provide. Choose that language above
                for matching formal wording.
              </p>
            </details>
          )}
          <div className="studio-bottom">
            <span>
              <ShieldCheck size={14} />
              {stt
                ? 'Audio is sent to ElevenLabs for transcription.'
                : 'Browser speech may use your browser provider’s servers.'}
            </span>
            <button
              className="button primary"
              disabled={busy || (!transcript.trim() && !facts.purpose.trim())}
              onClick={() => void prepare()}
            >
              {busy ? (
                <>
                  <LoaderCircle className="spin" size={17} /> Understanding your words…
                </>
              ) : (
                <>
                  <Feather size={17} /> Prepare my letter
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
