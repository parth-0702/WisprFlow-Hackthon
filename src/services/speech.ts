import type { Language } from '../../shared/letter';

export function preferredVoice(voices: SpeechSynthesisVoice[], language: Language) {
  return voices
    .filter((voice) => voice.lang.toLowerCase().replace('_', '-').split('-')[0] === language)
    .map((voice) => ({
      voice,
      score:
        (/natural|neural|premium|enhanced/i.test(voice.name) ? 100 : 0) +
        (/google/i.test(voice.name) ? 60 : 0) +
        (voice.lang.toLowerCase().replace('_', '-') === `${language}-in` ? 40 : 0) +
        (voice.default ? 5 : 0) -
        (/compact|espeak/i.test(voice.name) ? 20 : 0),
    }))
    .sort((a, b) => b.score - a.score)[0]?.voice;
}

export function speechChunks(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .flatMap((paragraph) => {
      const chunks: string[] = [];
      let current = '';
      for (const word of paragraph.trim().split(/\s+/)) {
        if (current.length + word.length > 220 && current) {
          chunks.push(current.trim());
          current = '';
        }
        current += `${word} `;
      }
      if (current.trim()) chunks.push(current.trim());
      return chunks;
    });
}

export class BrowserSpeaker {
  private session = 0;
  private pendingVoices: (() => void) | undefined;
  private current: SpeechSynthesisUtterance | undefined;

  constructor(
    private synthesis: SpeechSynthesis,
    private createUtterance = (text: string) => new SpeechSynthesisUtterance(text),
  ) {}

  stop = () => {
    this.session++;
    this.pendingVoices?.();
    this.pendingVoices = undefined;
    this.current = undefined;
    this.synthesis.cancel();
  };

  speak = async (
    text: string,
    language: Language,
    onError: (message: string) => void,
    onComplete?: () => void,
  ) => {
    this.stop();
    const session = this.session;
    if (!this.synthesis.getVoices().length) {
      await new Promise<void>((resolve) => {
        const finish = () => {
          clearTimeout(timeout);
          this.synthesis.removeEventListener('voiceschanged', finish);
          this.pendingVoices = undefined;
          resolve();
        };
        const timeout = setTimeout(finish, 1200);
        this.pendingVoices = finish;
        this.synthesis.addEventListener('voiceschanged', finish);
        if (this.synthesis.getVoices().length) finish();
      });
    }
    if (session !== this.session) return;
    const voice = preferredVoice(this.synthesis.getVoices(), language);
    const chunks = speechChunks(text);
    let finished = false;
    const next = (index: number) => {
      if (finished) return;
      if (session !== this.session || index >= chunks.length) {
        if (session === this.session && !finished) {
          finished = true;
          this.current = undefined;
          onComplete?.();
        }
        return;
      }
      const utterance = this.createUtterance(chunks[index]);
      this.current = utterance;
      utterance.lang = voice?.lang || `${language}-IN`;
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.onend = () => next(index + 1);
      utterance.onerror = (event) => {
        if (session === this.session && !['canceled', 'interrupted'].includes(event.error)) {
          finished = true;
          this.current = undefined;
          onError('Read aloud could not continue. Please try another available browser voice.');
        }
      };
      try {
        this.synthesis.speak(utterance);
      } catch {
        if (session === this.session && !finished) {
          finished = true;
          this.current = undefined;
          onError(
            'Read aloud could not start. You can answer with the microphone or type instead.',
          );
        }
      }
    };
    next(0);
  };
}
