import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BrowserSpeaker, preferredVoice, speechChunks } from '../src/services/speech.ts';

const voice = (name: string, lang: string) =>
  ({ name, lang, default: false }) as SpeechSynthesisVoice;

test('read aloud prefers natural voices in the selected language and Indian locale', () => {
  const voices = [
    voice('Basic', 'en-IN'),
    voice('Natural US', 'en-US'),
    voice('Natural India', 'en-IN'),
    voice('Google हिन्दी', 'hi-IN'),
  ];
  assert.equal(preferredVoice(voices, 'en')?.name, 'Natural India');
  assert.equal(preferredVoice(voices, 'hi')?.name, 'Google हिन्दी');
  assert.equal(preferredVoice(voices, 'gu'), undefined);
});

test('long reading keeps all words and punctuation while preserving paragraph boundaries', () => {
  const paragraph = 'Dr. Patel requests permission on 30/11/2026. Please confirm attendance. '
    .repeat(15)
    .trim();
  const chunks = speechChunks(paragraph + '\n\nThank you.');
  assert.ok(chunks.length > 2);
  assert.ok(chunks.every((chunk) => chunk.length <= 220));
  assert.equal(chunks.join(' '), paragraph + ' Thank you.');
  assert.equal(chunks.at(-1), 'Thank you.');
  assert.deepEqual(speechChunks('  \n\n '), []);
});

class FakeSynthesis extends EventTarget {
  voices: SpeechSynthesisVoice[] = [];
  spoken: SpeechSynthesisUtterance[] = [];
  cancellations = 0;
  getVoices = () => this.voices;
  cancel = () => {
    this.cancellations++;
  };
  speak = (utterance: SpeechSynthesisUtterance) => {
    this.spoken.push(utterance);
  };
}
const makeUtterance = (text: string) => ({ text }) as SpeechSynthesisUtterance;

test('read aloud waits for voices, then selects the natural matching voice', async () => {
  const synth = new FakeSynthesis();
  const speaker = new BrowserSpeaker(synth as unknown as SpeechSynthesis, makeUtterance);
  const reading = speaker.speak('Hello there.', 'en', assert.fail);
  assert.equal(synth.spoken.length, 0);
  synth.voices = [voice('Natural India', 'en-IN')];
  synth.dispatchEvent(new Event('voiceschanged'));
  await reading;
  assert.equal(synth.spoken[0].voice?.name, 'Natural India');
  assert.equal(synth.spoken[0].rate, 0.95);
  speaker.stop();
});

test('stop cancels both a pending voice load and subsequent passages', async () => {
  const synth = new FakeSynthesis();
  const speaker = new BrowserSpeaker(synth as unknown as SpeechSynthesis, makeUtterance);
  const pending = speaker.speak('Should not play.', 'en', assert.fail);
  speaker.stop();
  await pending;
  assert.equal(synth.spoken.length, 0);
  synth.voices = [voice('Natural India', 'en-IN')];
  await speaker.speak('First paragraph.\n\nSecond paragraph.', 'en', assert.fail);
  assert.equal(synth.spoken.length, 1);
  speaker.stop();
  synth.spoken[0].onend?.({} as SpeechSynthesisEvent);
  assert.equal(synth.spoken.length, 1);
});

test('paragraph playback continues without losing the chosen voice', async () => {
  const synth = new FakeSynthesis();
  synth.voices = [voice('Google Gujarati', 'gu-IN')];
  const speaker = new BrowserSpeaker(synth as unknown as SpeechSynthesis, makeUtterance);
  await speaker.speak('નમસ્તે.\n\nઆભાર.', 'gu', assert.fail);
  synth.spoken[0].onend?.({} as SpeechSynthesisEvent);
  assert.equal(synth.spoken[1].text, 'આભાર.');
  assert.equal(synth.spoken[1].voice?.lang, 'gu-IN');
  speaker.stop();
});

test('completion callback waits for the final spoken passage and never runs after cancellation', async () => {
  const synth = new FakeSynthesis();
  synth.voices = [voice('Natural India', 'en-IN')];
  const speaker = new BrowserSpeaker(synth as unknown as SpeechSynthesis, makeUtterance);
  let completed = 0;
  await speaker.speak('First part.\n\nLast part.', 'en', assert.fail, () => {
    completed++;
  });
  assert.equal(completed, 0);
  synth.spoken[0].onend?.({} as SpeechSynthesisEvent);
  assert.equal(completed, 0);
  synth.spoken[1].onend?.({} as SpeechSynthesisEvent);
  assert.equal(completed, 1);
  synth.spoken[1].onend?.({} as SpeechSynthesisEvent);
  assert.equal(completed, 1);
  await speaker.speak('Cancelled question.', 'en', assert.fail, () => {
    completed++;
  });
  speaker.stop();
  synth.spoken[2].onend?.({} as SpeechSynthesisEvent);
  assert.equal(completed, 1);
});

test('speech errors do not signal a completed question', async () => {
  const synth = new FakeSynthesis();
  synth.voices = [voice('Natural India', 'en-IN')];
  const speaker = new BrowserSpeaker(synth as unknown as SpeechSynthesis, makeUtterance);
  let completed = false,
    failed = false;
  await speaker.speak(
    'First part.\n\nLast part.',
    'en',
    () => {
      failed = true;
    },
    () => {
      completed = true;
    },
  );
  synth.spoken[0].onerror?.({ error: 'synthesis-failed' } as SpeechSynthesisErrorEvent);
  synth.spoken[0].onend?.({} as SpeechSynthesisEvent);
  assert.equal(failed, true);
  assert.equal(completed, false);
  assert.equal(synth.spoken.length, 1);
});
