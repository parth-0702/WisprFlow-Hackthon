import type { Facts, Language } from '../../shared/letter';

export interface QuestionTurn {
  id: number;
  text: string;
  language: Language;
  field?: keyof Facts;
  position: number;
  total: number;
}
export type ReadQuestion = (
  text: string,
  language?: Language,
  onComplete?: () => void,
  onFailure?: () => void,
) => void;
export type TurnPhase = 'idle' | 'speaking' | 'ready' | 'manual';

export class QuestionTurnController {
  private session = 0;
  constructor(
    private actions: {
      read: ReadQuestion;
      stopReading: () => void;
      startRecording: () => void;
      cancelRecording: () => void;
      onPhase: (phase: TurnPhase) => void;
    },
  ) {}

  cancel = () => {
    this.session++;
    this.actions.stopReading();
    this.actions.cancelRecording();
    this.actions.onPhase('idle');
  };

  ask = (question: QuestionTurn) => {
    this.cancel();
    const session = this.session;
    let settled = false;
    this.actions.onPhase('speaking');
    this.actions.read(
      question.text,
      question.language,
      () => {
        if (session !== this.session || settled) return;
        settled = true;
        this.actions.onPhase('ready');
        this.actions.startRecording();
      },
      () => {
        if (session !== this.session || settled) return;
        settled = true;
        this.actions.onPhase('manual');
      },
    );
  };

  startManually = () => {
    this.cancel();
    this.actions.onPhase('ready');
    this.actions.startRecording();
  };
}

export function appendAnswer(transcript: string, text: string, question?: QuestionTurn) {
  return [transcript, question ? `Question: ${question.text}\nAnswer: ${text}` : text]
    .filter(Boolean)
    .join('\n\n');
}
