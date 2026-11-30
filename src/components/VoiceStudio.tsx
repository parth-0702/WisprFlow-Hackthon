import { LiquidMetalButton } from './LiquidMetalButton';
import { ChevronDown, Feather, FileText, LoaderCircle, ShieldCheck, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { Dispatch, SetStateAction } from 'react';
import {
  languages,
  questionTranslations,
  type categories,
  type Facts,
  type Language,
} from '../../shared/letter';
import { categoryDetails, categoryTitle, useLanguage } from '../i18n';
import type { QuestionTurn, ReadQuestion } from '../services/questionTurn';
import { Recorder } from './Recorder';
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
  setSpoken: (language: string) => void;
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
  const { t, locale } = useLanguage();
  const speechLanguage = spoken === 'hi' || spoken === 'gu' ? spoken : 'en';
  const prompts = questionTranslations[speechLanguage];
  return (
    <section className="studio-screen">
      <div className="screen-heading">
        <motion.div layoutId="selected-category" className="category-chip">
          <FileText size={13} />
          {selected && categoryTitle(selected.id, locale)}
        </motion.div>
        <h1>
          {t.studioFirst}
          <br className="mobile-break" /> <em>{t.studioSecond}</em>
        </h1>
        <p>{t.studioDescription}</p>
      </div>
      <div className="studio-layout">
        <aside className="guidance">
          <span className="eyebrow">{t.things}</span>
          <h3>{t.guidance}</h3>
          <ul>
            <li>{t.who}</li>
            <li>{selected && categoryDetails(selected, locale).hint}</li>
            <li>{t.datesHint}</li>
            <li>{t.nameHint}</li>
          </ul>
          <p>{t.friend}</p>
        </aside>
        <div className="studio-main">
          <div className="language-row">
            <label>
              {t.speaking}{' '}
              <span className="select-wrap">
                <select
                  aria-label="Spoken language"
                  disabled={busy}
                  value={spoken}
                  onChange={(e) => setSpoken(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी</option>
                  <option value="gu">ગુજરાતી</option>
                  {stt && <option value="auto">{t.auto}</option>}
                </select>
                <ChevronDown size={12} />
              </span>
            </label>
            <span className="language-divider" />
            <label>
              {t.writeIn}{' '}
              <span className="select-wrap">
                <select
                  aria-label="Document language"
                  disabled={busy}
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                >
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
          <motion.p
            className="language-summary"
            key={`${spoken}-${language}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {t.speaking}: {languages[spoken as Language] || t.auto}{' '}
            <span aria-hidden="true">·</span> {t.writeIn}: {languages[language]}
          </motion.p>
          {!ai && !questions.length && (
            <div className="guided-question">
              <div className="guided-top">
                <span>{t.guided}</span>
                <button
                  className="icon-button"
                  onClick={() => askField(field)}
                  aria-label="Read question aloud"
                >
                  <Volume2 size={16} />
                </button>
              </div>
              <label htmlFor="dictation-field">{t.which}</label>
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
              <p>{t.captured}</p>
              <LiquidMetalButton
                className="button primary"
                disabled={busy}
                onClick={() => void prepare()}
              >
                <Feather size={16} /> {t.useAnswers}
              </LiquidMetalButton>
            </div>
          )}
          <div className="transcript-panel">
            <div>
              <label htmlFor="transcript">{ai ? t.yourWords : t.transcript}</label>
              <span>{t.editable}</span>
            </div>
            <textarea
              id="transcript"
              placeholder={t.transcriptPlaceholder}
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
                {t.details} <span>{t.detailsHint}</span>
              </summary>
              <div className="facts-grid">
                {Object.entries(prompts).map(([key, label]) => (
                  <label key={key}>
                    {
                      (
                        {
                          purpose: t.purpose,
                          recipient: t.recipient,
                          dates: t.dates,
                          senderName: t.name,
                          senderDetails: t.senderDetails,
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
              <p>{t.localNote}</p>
            </details>
          )}
          <div className="studio-bottom">
            <span>
              <ShieldCheck size={14} />
              {stt
                ? 'Audio is sent to ElevenLabs for transcription.'
                : 'Browser speech may use your browser provider’s servers.'}
            </span>
            <LiquidMetalButton
              className="button primary"
              disabled={busy || (!transcript.trim() && !facts.purpose.trim())}
              onClick={() => void prepare()}
            >
              {busy ? (
                <>
                  <LoaderCircle className="spin" size={17} /> {t.understanding}
                </>
              ) : (
                <>
                  <Feather size={17} /> {t.prepare}
                </>
              )}
            </LiquidMetalButton>
          </div>
        </div>
      </div>
    </section>
  );
}
