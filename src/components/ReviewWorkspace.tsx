import { LiquidMetalButton } from './LiquidMetalButton';
import {
  Check,
  Copy,
  Download,
  Feather,
  FileText,
  Mic,
  PenLine,
  RotateCcw,
  Undo2,
  Volume2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { Dispatch, RefObject, SetStateAction } from 'react';
import {
  languages,
  letterText,
  type categories,
  type Language,
  type Letter,
} from '../../shared/letter';
import { categoryTitle, letterFieldLabels, useLanguage } from '../i18n';
import { Document } from './Document';
import { Recorder } from './Recorder';
type Setter<T> = Dispatch<SetStateAction<T>>;
type Selected = (typeof categories)[number] | undefined;
type Prepare = (
  skipMissing?: boolean,
  revision?: string,
  targetLanguage?: Language,
) => Promise<void>;

interface Props {
  letter: Letter;
  selected: Selected;
  ai: boolean;
  documentRef: RefObject<HTMLElement | null>;
  exportFile: (type: 'pdf' | 'docx') => Promise<void>;
  busy: boolean;
  edit: boolean;
  setEdit: Setter<boolean>;
  setHistory: Setter<Letter[]>;
  history: Letter[];
  setLetter: Setter<Letter | null>;
  setLanguage: Setter<Language>;
  onDocumentLanguageChange: (language: Language) => void;
  setNotice: Setter<string>;
  setError: Setter<string>;
  speak: (text: string) => void;
  stopSpeaking: () => void;
  prepare: Prepare;
  reset: () => void;
  voiceEdit: boolean;
  setVoiceEdit: Setter<boolean>;
  updateLetter: (key: keyof Letter, value: string) => void;
  stt: boolean;
  spoken: string;
  setInstruction: Setter<string>;
  instruction: string;
}
export function ReviewWorkspace({
  letter,
  selected,
  ai,
  documentRef,
  exportFile,
  busy,
  edit,
  setEdit,
  setHistory,
  history,
  setLetter,
  setLanguage,
  onDocumentLanguageChange,
  setNotice,
  setError,
  speak,
  stopSpeaking,
  prepare,
  reset,
  voiceEdit,
  setVoiceEdit,
  updateLetter,
  stt,
  spoken,
  setInstruction,
  instruction,
}: Props) {
  const { t, locale } = useLanguage();
  return (
    <section className="review-screen">
      <div className="review-heading">
        <div>
          <span className="eyebrow">{t.reviewEyebrow}</span>
          <h1>{t.reviewTitle}</h1>
        </div>
        <span className="ready-status">
          <Check size={15} /> {ai ? t.ready : t.templateReady}
        </span>
      </div>
      <div className="workspace">
        <div className="document-mat">
          <div className="document-toolbar">
            <span>
              <FileText size={14} />
              {selected && categoryTitle(selected.id, locale)}
            </span>
            <span>A4 · {languages[letter.language]}</span>
          </div>
          <motion.div
            key={letter.language}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
          >
            <Document ref={documentRef} letter={letter} />
          </motion.div>
        </div>
        <aside className="document-controls">
          <label className="document-language-control">
            <span>{t.documentLanguage}</span>
            <select
              aria-label="Document language"
              value={letter.language}
              disabled={busy}
              onChange={(event) => onDocumentLanguageChange(event.target.value as Language)}
            >
              {Object.entries(languages).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <div className="control-intro">
            <Feather size={22} strokeWidth={1.4} />
            <h3>{t.nextMove}</h3>
            <p>{t.reviewDescription}</p>
          </div>
          {letter.missingFields.length > 0 && (
            <div className="placeholder-note">{t.placeholders}</div>
          )}
          <LiquidMetalButton
            className="button primary"
            onClick={() => void exportFile('pdf')}
            disabled={busy}
          >
            <Download size={17} /> {t.pdf}
          </LiquidMetalButton>
          <button
            className="button secondary"
            onClick={() => void exportFile('docx')}
            disabled={busy}
          >
            <FileText size={17} /> {t.word}
          </button>
          <div className="control-list">
            <button
              onClick={() => {
                navigator.clipboard
                  .writeText(letterText(letter))
                  .then(() => setNotice('Letter copied to clipboard.'))
                  .catch(() =>
                    setError('Clipboard access failed. Select and copy the letter text.'),
                  );
              }}
            >
              <Copy size={16} /> {t.copy}
            </button>
            <button
              onClick={() => {
                if (!edit) setHistory((h) => [...h, letter]);
                setEdit((v) => !v);
              }}
            >
              <PenLine size={16} />
              {edit ? t.finishEdit : t.edit}
            </button>
            {ai && (
              <button onClick={() => setVoiceEdit((v) => !v)}>
                <Mic size={16} /> {t.editVoice}
              </button>
            )}
            <button onClick={() => speak(letterText(letter))}>
              <Volume2 size={16} /> {t.read}
            </button>
            <button onClick={stopSpeaking}>
              <SquareIcon /> {t.stopRead}
            </button>
            <button onClick={() => void prepare(true)} disabled={busy}>
              <RotateCcw size={16} /> {t.regenerate}
            </button>
            <button
              disabled={!history.length || busy}
              onClick={() => {
                const previous = history.at(-1);
                if (previous) {
                  setLetter(previous);
                  setLanguage(previous.language);
                  setHistory((h) => h.slice(0, -1));
                }
              }}
            >
              <Undo2 size={16} /> {t.undo}
            </button>
          </div>
          <button className="text-link new-letter" onClick={reset}>
            {t.another} <Feather size={15} />
          </button>
          <p className="review-note">
            Your document is yours.
            <br />
            No watermark. No added branding.
          </p>
        </aside>
      </div>
      {edit && (
        <section className="manual-editor">
          <h2>{t.editTitle}</h2>
          <div className="edit-fields">
            {(
              [
                'date',
                'recipientName',
                'recipientDesignation',
                'recipientOrganization',
                'recipientAddress',
                'subject',
                'salutation',
                'bodyParagraphs',
                'closing',
                'signatureName',
                'senderDetails',
              ] as const
            ).map((key) => (
              <label key={key}>
                {letterFieldLabels[locale][key]}
                <textarea
                  rows={key === 'bodyParagraphs' ? 9 : 2}
                  value={
                    key === 'bodyParagraphs' ? letter.bodyParagraphs.join('\n\n') : letter[key]
                  }
                  onChange={(e) => updateLetter(key, e.target.value)}
                />
              </label>
            ))}
          </div>
          <LiquidMetalButton className="button primary" onClick={() => setEdit(false)}>
            {t.save}
          </LiquidMetalButton>
        </section>
      )}
      {voiceEdit && (
        <section className="voice-edit-panel">
          <div className="panel-heading">
            <h3>{t.changeVoice}</h3>
            <button
              className="icon-button"
              onClick={() => setVoiceEdit(false)}
              aria-label="Close voice editing"
            >
              <X size={18} />
            </button>
          </div>
          <Recorder
            enhanced={stt}
            language={spoken}
            onTranscript={(t) => setInstruction((s) => [s, t].join(' ').trim())}
          />
          <textarea
            aria-label="Revision instruction"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder={t.changeVoice}
          />
          <LiquidMetalButton
            className="button primary"
            disabled={!instruction.trim() || busy}
            onClick={() => void prepare(true, instruction)}
          >
            {busy ? t.revising : t.apply}
          </LiquidMetalButton>
        </section>
      )}
      <div className="mobile-document-actions" aria-label="Document downloads">
        <LiquidMetalButton
          className="button primary"
          disabled={busy}
          onClick={() => void exportFile('pdf')}
        >
          <Download size={17} /> {t.pdf}
        </LiquidMetalButton>
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => void exportFile('docx')}
        >
          <FileText size={17} /> {t.word}
        </button>
      </div>
    </section>
  );
}
function SquareIcon() {
  return <span aria-hidden="true" className="stop-icon" />;
}
