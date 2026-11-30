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
  return (
    <section className="review-screen">
      <div className="review-heading">
        <div>
          <span className="eyebrow">YOUR VOICE, NOW ON PAPER.</span>
          <h1>
            Ready to be <em>heard.</em>
          </h1>
        </div>
        <span className="ready-status">
          <Check size={15} /> {ai ? 'Your letter is ready' : 'Your template letter is ready'}
        </span>
      </div>
      <div className="workspace">
        <div className="document-mat">
          <div className="document-toolbar">
            <span>
              <FileText size={14} />
              {selected?.title}
            </span>
            <span>A4 · {languages[letter.language]}</span>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
          >
            <Document ref={documentRef} letter={letter} />
          </motion.div>
        </div>
        <aside className="document-controls">
          <div className="control-intro">
            <Feather size={22} strokeWidth={1.4} />
            <h3>Make your next move.</h3>
            <p>
              Read it over. Make it yours.
              <br />
              Send it with confidence.
            </p>
          </div>
          {letter.missingFields.length > 0 && (
            <div className="placeholder-note">
              Fill the marked placeholders before sending your letter.
            </div>
          )}
          <button className="button primary" onClick={() => void exportFile('pdf')} disabled={busy}>
            <Download size={17} /> Download PDF
          </button>
          <button
            className="button secondary"
            onClick={() => void exportFile('docx')}
            disabled={busy}
          >
            <FileText size={17} /> Download Word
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
              <Copy size={16} /> Copy letter
            </button>
            <button
              onClick={() => {
                if (!edit) setHistory((h) => [...h, letter]);
                setEdit((v) => !v);
              }}
            >
              <PenLine size={16} />
              {edit ? 'Finish editing' : 'Edit manually'}
            </button>
            {ai && (
              <button onClick={() => setVoiceEdit((v) => !v)}>
                <Mic size={16} /> Edit using voice
              </button>
            )}
            <button onClick={() => speak(letterText(letter))}>
              <Volume2 size={16} /> Read aloud
            </button>
            <button onClick={stopSpeaking}>
              <SquareIcon /> Stop reading
            </button>
            <button onClick={() => void prepare(true)} disabled={busy}>
              <RotateCcw size={16} /> Regenerate letter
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
              <Undo2 size={16} /> Undo last change
            </button>
          </div>
          <button className="text-link new-letter" onClick={reset}>
            Create another letter <Feather size={15} />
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
          <h2>A final personal touch.</h2>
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
                {key.replace(/([A-Z])/g, ' $1')}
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
          <button className="button primary" onClick={() => setEdit(false)}>
            Save changes
          </button>
        </section>
      )}
      {voiceEdit && (
        <section className="voice-edit-panel">
          <div className="panel-heading">
            <h3>What would you like to change?</h3>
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
            placeholder="Make it shorter, add a request, or change a detail…"
          />
          <button
            className="button primary"
            disabled={!instruction.trim() || busy}
            onClick={() => void prepare(true, instruction)}
          >
            {busy ? 'Revising your letter…' : 'Apply changes'}
          </button>
        </section>
      )}
      <div className="mobile-document-actions" aria-label="Document downloads">
        <button className="button primary" disabled={busy} onClick={() => void exportFile('pdf')}>
          <Download size={17} /> Download PDF
        </button>
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => void exportFile('docx')}
        >
          <FileText size={17} /> Word
        </button>
      </div>
    </section>
  );
}
function SquareIcon() {
  return <span aria-hidden="true" className="stop-icon" />;
}
