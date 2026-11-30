import {
  Check,
  ChevronDown,
  ChevronLeft,
  Feather,
  Globe2,
  LoaderCircle,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildLocalLetter,
  categories,
  emptyFacts,
  factQuestions,
  questionTranslations,
  languages,
  type Category,
  type Facts,
  type Language,
  type Letter,
} from '../shared/letter';
import { Landing } from './components/Landing';
import { AppEntrance } from './components/AppEntrance';
import { BrandMark } from './components/BrandMark';
import { LetterSelection } from './components/LetterSelection';
import { ReviewWorkspace } from './components/ReviewWorkspace';
import { VoiceStudio } from './components/VoiceStudio';
import { generate, request } from './services/api';
import { BrowserSpeaker } from './services/speech';
import { appendAnswer, type QuestionTurn } from './services/questionTurn';

type View = 'home' | 'select' | 'speak' | 'review';
export default function App() {
  const [entranceComplete, setEntranceComplete] = useState(false);
  const finishEntrance = useCallback(() => setEntranceComplete(true), []);
  const [view, setView] = useState<View>('home'),
    [category, setCategory] = useState<Category | null>(null),
    [language, setLanguage] = useState<Language>('en'),
    [spoken, setSpoken] = useState('en'),
    [config, setConfig] = useState({ transcription: false, generation: false }),
    [standard, setStandard] = useState(false),
    [transcript, setTranscript] = useState(''),
    [facts, setFacts] = useState<Facts>({ ...emptyFacts }),
    [field, setField] = useState<keyof Facts>('purpose'),
    [letter, setLetter] = useState<Letter | null>(null),
    [history, setHistory] = useState<Letter[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [questions, setQuestions] = useState<QuestionTurn[]>([]),
    [answeredQuestions, setAnsweredQuestions] = useState(false),
    [edit, setEdit] = useState(false),
    [voiceEdit, setVoiceEdit] = useState(false),
    [instruction, setInstruction] = useState(''),
    [privacy, setPrivacy] = useState(false);
  const documentRef = useRef<HTMLElement>(null),
    headingRef = useRef<HTMLDivElement>(null);
  const speaker = useRef<BrowserSpeaker | null>(null);
  const questionSequence = useRef(0);
  const ai = config.generation && !standard,
    stt = config.transcription && !standard;
  const selected = categories.find((c) => c.id === category);
  useEffect(() => {
    request<typeof config>('config')
      .then(setConfig)
      .catch(() => setNotice('Backend unavailable. Standard mode is ready to use.'));
    return () => speaker.current?.stop();
  }, []);
  useEffect(() => {
    if (!(view === 'speak' && questions.length)) window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, [view]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5500);
    return () => clearTimeout(timer);
  }, [notice]);
  function speak(
    text: string,
    speechLanguage: Language = language,
    onComplete?: () => void,
    onFailure?: () => void,
  ) {
    if (!('speechSynthesis' in window)) {
      setNotice('Read aloud is not supported in this browser.');
      onFailure?.();
      return;
    }
    speaker.current ??= new BrowserSpeaker(window.speechSynthesis);
    void speaker.current.speak(
      text,
      speechLanguage,
      (message) => {
        setNotice(message);
        onFailure?.();
      },
      onComplete,
    );
  }
  function stopSpeaking() {
    speaker.current?.stop();
  }
  function navigate(next: View) {
    if (busy) return;
    stopSpeaking();
    setQuestions([]);
    setError('');
    setView(next);
  }
  function append(text: string) {
    const current = questions[0];
    setTranscript((t) => appendAnswer(t, text, current));
    if (!ai) {
      const answerField = current?.field || field;
      setFacts((f) => ({ ...f, [answerField]: [f[answerField], text].filter(Boolean).join(' ') }));
    }
    if (current) {
      const remaining = questions.slice(1);
      setQuestions(remaining);
      if (remaining[0]?.field) setField(remaining[0].field);
      if (!remaining.length) setAnsweredQuestions(true);
    } else if (!ai) {
      const keys = Object.keys(factQuestions) as (keyof Facts)[];
      askFields(keys.slice(keys.indexOf(field) + 1).filter((key) => !facts[key].trim()));
    }
  }
  function askFields(fields: (keyof Facts)[]) {
    const speechLanguage = spoken === 'hi' || spoken === 'gu' ? spoken : 'en';
    setAnsweredQuestions(false);
    setQuestions(
      fields.map((key, index) => ({
        id: ++questionSequence.current,
        text: questionTranslations[speechLanguage][key],
        language: speechLanguage,
        field: key,
        position: index + 1,
        total: fields.length,
      })),
    );
    if (fields[0]) setField(fields[0]);
  }
  async function prepare(skipMissing = false, revision?: string, targetLanguage = language) {
    if (!category) return;
    stopSpeaking();
    setQuestions([]);
    setAnsweredQuestions(false);
    setBusy(true);
    setError('');
    try {
      const result = ai
        ? await generate({
            category,
            language: targetLanguage,
            transcript,
            facts,
            existing: letter || undefined,
            instruction: revision,
            skipMissing,
          })
        : buildLocalLetter(category, targetLanguage, facts);
      if (result.followUpQuestions.length && !skipMissing) {
        if (!ai) {
          askFields(result.missingFields.filter((key): key is keyof Facts => key in emptyFacts));
        } else {
          setQuestions(
            result.followUpQuestions
              .filter((q) => q.trim())
              .map((text, index) => ({
                id: ++questionSequence.current,
                text,
                language: result.language,
                position: index + 1,
                total: result.followUpQuestions.length,
              })),
          );
        }
        setView('speak');
        return;
      }
      if (letter) setHistory((h) => [...h, letter]);
      setLetter(result);
      setLanguage(result.language);
      setQuestions([]);
      setView('review');
      setVoiceEdit(false);
      setInstruction('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'We couldn’t prepare your letter. Please retry.');
    } finally {
      setBusy(false);
    }
  }
  async function exportFile(type: 'pdf' | 'docx') {
    if (!letter || !documentRef.current) return;
    setBusy(true);
    setError('');
    try {
      const service = await import('./services/export');
      if (type === 'pdf') await service.downloadPdf(documentRef.current, letter);
      else await service.downloadDocx(letter);
      setNotice(`${type.toUpperCase()} downloaded.`);
    } catch {
      setError('The document could not be exported. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  function reset() {
    if (busy) return;
    stopSpeaking();
    setTranscript('');
    setFacts({ ...emptyFacts });
    setLetter(null);
    setHistory([]);
    setQuestions([]);
    setAnsweredQuestions(false);
    setCategory(null);
    setField('purpose');
    setEdit(false);
    setVoiceEdit(false);
    setInstruction('');
    navigate('select');
    setNotice('Draft and recordings cleared.');
  }
  function updateLetter(key: keyof Letter, value: string) {
    if (!letter) return;
    setLetter({ ...letter, [key]: key === 'bodyParagraphs' ? value.split('\n\n') : value });
  }
  return (
    <div className="app-shell">
      <AppEntrance onComplete={finishEntrance} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <button className="brand" onClick={() => navigate('home')} aria-label="BolPatra home">
          <BrandMark />
          <span>
            bolpatra<span className="brand-period">.</span>
          </span>
        </button>
        <nav aria-label="Main navigation">
          {view === 'home' ? (
            <>
              <a href="#how-it-works">How it works</a>
              <button onClick={() => navigate('select')}>Letter types</button>
            </>
          ) : (
            <span className="nav-tagline">Speak naturally. Communicate officially.</span>
          )}
        </nav>
        <div className="header-actions">
          <label className="header-language">
            <Globe2 size={16} />
            <span className="sr-only">Document language</span>
            <select
              value={language}
              onChange={(e) => {
                const l = e.target.value as Language;
                if (view === 'review')
                  void prepare(true, 'Translate this letter, preserving every fact.', l);
                else setLanguage(l);
              }}
              disabled={busy}
            >
              {Object.entries(languages).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <ChevronDown size={12} />
          </label>
          {view === 'home' ? (
            <button className="button header-cta" onClick={() => navigate('select')}>
              Create a letter <Feather size={15} />
            </button>
          ) : (
            <button
              className="clear-button"
              onClick={reset}
              disabled={busy}
              title="Clear all draft information"
            >
              <Trash2 size={16} />
              <span>Clear draft</span>
            </button>
          )}
        </div>
      </header>
      <main id="main" ref={headingRef} tabIndex={-1}>
        {view === 'home' ? (
          <Landing onStart={() => navigate('select')} entranceDelay={entranceComplete ? 0 : 0.95} />
        ) : (
          <>
            <div className="workflow-top">
              <button
                className="back-button"
                onClick={() =>
                  navigate(view === 'select' ? 'home' : view === 'speak' ? 'select' : 'speak')
                }
                disabled={busy}
              >
                <ChevronLeft size={15} /> Back
              </button>
              <ol className="progress">
                {(['select', 'speak', 'review'] as View[]).map((v, i) => (
                  <li
                    className={
                      view === v
                        ? 'current'
                        : ['select', 'speak', 'review'].indexOf(view) > i
                          ? 'complete'
                          : ''
                    }
                    key={v}
                  >
                    <button
                      onClick={() => navigate(v)}
                      disabled={busy || (v === 'speak' && !category) || (v === 'review' && !letter)}
                      aria-current={view === v ? 'step' : undefined}
                    >
                      <span>
                        {['select', 'speak', 'review'].indexOf(view) > i ? (
                          <Check size={12} />
                        ) : (
                          String(i + 1).padStart(2, '0')
                        )}
                      </span>
                      {v[0].toUpperCase() + v.slice(1)}
                    </button>
                  </li>
                ))}
              </ol>
              <span className="private-label">
                <ShieldCheck size={14} /> Your words, in safe hands
              </span>
            </div>
            <div className="mode-note">
              <span className={`mode-light ${ai ? 'enhanced' : ''}`} />
              <strong>{ai ? 'Enhanced AI mode' : 'Standard mode'}</strong>
              <span>
                {ai
                  ? 'Professional writing, powered by your words.'
                  : 'Guided dictation & local templates. Translation and free-form rewriting require AI mode.'}
              </span>
              {config.generation && (
                <button
                  onClick={() => {
                    setQuestions([]);
                    stopSpeaking();
                    setStandard((s) => !s);
                  }}
                  disabled={busy}
                >
                  Use {ai ? 'standard' : 'AI'} mode
                </button>
              )}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                {view === 'select' && (
                  <LetterSelection
                    category={category}
                    onSelect={setCategory}
                    onContinue={() => navigate('speak')}
                  />
                )}
                {view === 'speak' && (
                  <VoiceStudio
                    ai={ai}
                    stt={stt}
                    selected={selected}
                    spoken={spoken}
                    setSpoken={(value) => {
                      setQuestions([]);
                      stopSpeaking();
                      setSpoken(value);
                    }}
                    language={language}
                    setLanguage={setLanguage}
                    field={field}
                    setField={(value) => {
                      setQuestions([]);
                      stopSpeaking();
                      setField(value);
                    }}
                    questions={questions}
                    answeredQuestions={answeredQuestions}
                    askField={(key) => askFields([key])}
                    prepare={prepare}
                    append={append}
                    transcript={transcript}
                    setTranscript={setTranscript}
                    facts={facts}
                    setFacts={setFacts}
                    busy={busy}
                    speak={speak}
                    stopSpeaking={stopSpeaking}
                  />
                )}
                {view === 'review' && letter && (
                  <ReviewWorkspace
                    letter={letter}
                    selected={selected}
                    ai={ai}
                    documentRef={documentRef}
                    exportFile={exportFile}
                    busy={busy}
                    edit={edit}
                    setEdit={setEdit}
                    setHistory={setHistory}
                    history={history}
                    setLetter={setLetter}
                    setLanguage={setLanguage}
                    setNotice={setNotice}
                    setError={setError}
                    speak={speak}
                    stopSpeaking={stopSpeaking}
                    prepare={prepare}
                    reset={reset}
                    voiceEdit={voiceEdit}
                    setVoiceEdit={setVoiceEdit}
                    updateLetter={updateLetter}
                    stt={stt}
                    spoken={spoken}
                    setInstruction={setInstruction}
                    instruction={instruction}
                  />
                )}
              </motion.div>
            </AnimatePresence>
            {error && (
              <div className="global-error" role="alert">
                {error}
                {config.generation && !standard && (
                  <button
                    onClick={() => {
                      setStandard(true);
                      setError('');
                    }}
                  >
                    Use standard mode
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </main>
      <footer className="site-footer">
        <span className="footer-tagline">A little voice. A lasting impression.</span>
        <span>Made for everyday access. Made for everyone.</span>
        <button onClick={() => setPrivacy(true)}>
          Privacy & your words <ShieldCheck size={13} />
        </button>
      </footer>
      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice}
        </div>
      )}
      {busy && view === 'review' && (
        <div className="processing-toast" role="status">
          <LoaderCircle className="spin" size={17} /> Preparing your document…
        </div>
      )}
      {privacy && (
        <div className="modal-backdrop" onClick={() => setPrivacy(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-title"
            className="privacy-dialog"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setPrivacy(false);
              if (e.key !== 'Tab') return;
              const buttons = e.currentTarget.querySelectorAll('button');
              const first = buttons[0],
                last = buttons[buttons.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }}
          >
            <button
              className="icon-button modal-close"
              onClick={() => setPrivacy(false)}
              aria-label="Close privacy information"
              autoFocus
            >
              <X size={20} />
            </button>
            <ShieldCheck size={28} />
            <h2 id="privacy-title">Your words stay yours.</h2>
            <p>
              Drafts live only in this tab’s memory. We don’t save recordings, transcripts or
              letters to a database. Reloading or clearing your draft removes them.
            </p>
            <p>
              Standard voice recognition may send audio to your browser provider. Standard templates
              run on your device.
            </p>
            <p>
              In enhanced mode, recordings are sent to ElevenLabs and text is sent to Google Gemini.
              Their data and retention policies apply. Only record information you’re comfortable
              sharing.
            </p>
            <button className="button primary" onClick={() => setPrivacy(false)}>
              Understood
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
