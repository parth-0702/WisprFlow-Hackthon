import type { Language } from './letter.js';
export function normalizeLanguageCode(code?: string): Language | undefined {
  const normalized = code?.toLowerCase().split(/[-_]/)[0];
  return (
    { en: 'en', eng: 'en', hi: 'hi', hin: 'hi', gu: 'gu', guj: 'gu' } as Record<string, Language>
  )[normalized || ''];
}

export function conversationLanguage(
  spoken: string,
  transcript: string,
  fallback: Language = 'en',
): Language {
  if (spoken === 'hi' || spoken === 'gu' || spoken === 'en') return spoken;
  const gujarati = (transcript.match(/[\u0A80-\u0AFF]/g) || []).length;
  const hindi = (transcript.match(/[\u0900-\u097F]/g) || []).length;
  if (gujarati || hindi) return gujarati > hindi ? 'gu' : 'hi';
  return /[a-z]/i.test(transcript) ? 'en' : fallback;
}
