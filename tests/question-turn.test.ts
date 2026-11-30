import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  appendAnswer,
  QuestionTurnController,
  type QuestionTurn,
  type TurnPhase,
} from '../src/services/questionTurn.ts';

const question = (id: number): QuestionTurn => ({
  id,
  text: 'What is your name?',
  language: 'en',
  field: 'senderName',
  position: id,
  total: 2,
});
function fixture() {
  const completions: (() => void)[] = [],
    failures: (() => void)[] = [],
    phases: TurnPhase[] = [];
  let starts = 0,
    cancellations = 0,
    stops = 0;
  const controller = new QuestionTurnController({
    read: (_text, _language, complete, failed) => {
      completions.push(complete!);
      failures.push(failed!);
    },
    startRecording: () => {
      starts++;
    },
    cancelRecording: () => {
      cancellations++;
    },
    stopReading: () => {
      stops++;
    },
    onPhase: (phase) => phases.push(phase),
  });
  return {
    controller,
    completions,
    failures,
    phases,
    get starts() {
      return starts;
    },
    get cancellations() {
      return cancellations;
    },
    get stops() {
      return stops;
    },
  };
}

test('microphone starts exactly once after the question finishes, never while it is being read', () => {
  const f = fixture();
  f.controller.ask(question(1));
  assert.equal(f.starts, 0);
  assert.equal(f.phases.at(-1), 'speaking');
  f.completions[0]();
  assert.equal(f.starts, 1);
  assert.equal(f.phases.at(-1), 'ready');
  f.completions[0]();
  assert.equal(f.starts, 1);
});

test('cancelling, typing instead, skipping or leaving cannot reopen the microphone', () => {
  const f = fixture();
  f.controller.ask(question(1));
  f.controller.cancel();
  f.completions[0]();
  assert.equal(f.starts, 0);
  assert.equal(f.phases.at(-1), 'idle');
  assert.ok(f.cancellations > 0 && f.stops > 0);
});

test('replaced questions ignore stale speech callbacks', () => {
  const f = fixture();
  f.controller.ask(question(1));
  f.controller.ask(question(2));
  f.completions[0]();
  assert.equal(f.starts, 0);
  f.completions[1]();
  assert.equal(f.starts, 1);
});

test('speech failure offers manual recording without activating the microphone automatically', () => {
  const f = fixture();
  f.controller.ask(question(1));
  f.failures[0]();
  assert.equal(f.starts, 0);
  assert.equal(f.phases.at(-1), 'manual');
  f.completions[0]();
  assert.equal(f.starts, 0);
  f.controller.startManually();
  assert.equal(f.starts, 1);
});

test('answers retain the initial description and the question they answer', () => {
  const result = appendAnswer(
    'I need permission to attend the hackathon.',
    'Test Student',
    question(1),
  );
  assert.equal(
    result,
    'I need permission to attend the hackathon.\n\nQuestion: What is your name?\nAnswer: Test Student',
  );
  assert.equal(appendAnswer('', 'My initial description.'), 'My initial description.');
});
