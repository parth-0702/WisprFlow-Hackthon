import assert from 'node:assert/strict';
import { test } from 'node:test';
import { app } from '../server/app.ts';
import {
  buildLocalLetter,
  categories,
  emptyFacts,
  letterSchema,
  letterText,
  recipientBlock,
  questionTranslations,
} from '../shared/letter.ts';

test('letter starts with the date, followed by To, designation, name and institution', () => {
  const letter = {
    ...buildLocalLetter('permission', 'en', { ...emptyFacts, recipient: 'The Principal' }),
    recipientName: 'Dr. Mira Patel',
    recipientOrganization: 'Example College',
  };
  assert.equal(recipientBlock(letter), 'To,\nThe Principal\nDr. Mira Patel\nExample College');
  assert.ok(
    letterText(letter).startsWith(
      letter.date + '\n\nTo,\nThe Principal\nDr. Mira Patel\nExample College',
    ),
  );
});

test('provided principal title is placed before a name in standard multiline input', () => {
  const letter = buildLocalLetter('permission', 'en', {
    ...emptyFacts,
    recipient: 'To,\nDr. Mira Patel\nPrincipal\nExample College',
  });
  assert.equal(recipientBlock(letter), 'To,\nThe Principal\nDr. Mira Patel\nExample College');
  const other = buildLocalLetter('request', 'en', { ...emptyFacts, recipient: 'The Manager' });
  assert.equal(recipientBlock(other), 'To,\nThe Manager');
});

test('regional recipient headings preserve supplied details without inventing a name', () => {
  for (const [language, heading] of [
    ['hi', 'सेवा में,'],
    ['gu', 'પ્રતિ,'],
  ] as const) {
    const letter = buildLocalLetter('permission', language, {
      ...emptyFacts,
      recipient: 'Example College',
    });
    assert.equal(recipientBlock(letter), `${heading}\nExample College`);
    assert.equal(letter.recipientName, '');
  }
});
test('all categories produce validated letters in all supported languages', () => {
  for (const c of categories)
    for (const language of ['en', 'hi', 'gu'] as const) {
      const l = buildLocalLetter(c.id, language, {
        senderName: 'Test Citizen',
        senderDetails: 'Example College',
        recipient: 'The Principal',
        purpose: 'Permission to attend the event.',
        dates: '30 November',
      });
      assert.ok(letterSchema.safeParse(l).success);
      assert.equal(l.language, language);
      assert.equal(l.missingFields.length, 0);
      assert.ok(letterText(l).includes('30 November'));
    }
});
test('missing facts remain visible placeholders and cause follow-up questions', () => {
  const l = buildLocalLetter('permission', 'en', emptyFacts);
  assert.deepEqual(l.missingFields, ['senderName', 'recipient', 'purpose']);
  assert.equal(l.followUpQuestions.length, 3);
  assert.match(l.signatureName, /\[/);
  assert.doesNotMatch(letterText(l), /Example College/);
});

test('leave and resignation require timing and ask for duration and both exact dates', () => {
  for (const category of ['leave', 'resignation'] as const) {
    for (const language of ['en', 'hi', 'gu'] as const) {
      const facts = {
        ...emptyFacts,
        senderName: 'Test Citizen',
        recipient: 'The Manager',
        purpose: 'Time away for personal reasons.',
      };
      const letter = buildLocalLetter(category, language, facts);
      assert.deepEqual(letter.missingFields, ['dates']);
      assert.deepEqual(letter.followUpQuestions, [questionTranslations[language].dates]);
      assert.match(letter.bodyParagraphs.join('\n'), /\[/);
      const complete = buildLocalLetter(category, language, {
        ...facts,
        dates: '3 days, from 1 December 2026 to 3 December 2026',
      });
      assert.deepEqual(complete.missingFields, []);
      assert.match(letterText(complete), /3 days, from 1 December 2026 to 3 December 2026/);
    }
  }
  assert.match(questionTranslations.en.dates, /duration.*exact start and end dates.*year/);
});
test('local templates preserve regional text and do not invent facts', () => {
  const facts = {
    ...emptyFacts,
    senderName: 'પાર્થ',
    recipient: 'આચાર્ય',
    purpose: 'હેકાથોનમાં જવા માટે પરવાનગી જોઈએ.',
    dates: '૩૦ નવેમ્બર',
  };
  const l = buildLocalLetter('permission', 'gu', facts);
  assert.match(letterText(l), /હેકાથોનમાં જવા માટે પરવાનગી જોઈએ/);
  assert.match(l.subject, /પરવાનગી/);
  assert.equal(l.signatureName, 'પાર્થ');
  assert.equal(l.missingFields.length, 0);
});
test('backend starts without keys and reports missing providers safely', async () => {
  const oldGemini = process.env.GEMINI_API_KEY,
    oldEleven = process.env.ELEVENLABS_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.ELEVENLABS_API_KEY;
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise<void>((r) => server.once('listening', r));
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const base = `http://127.0.0.1:${address.port}`;
    const config = await fetch(`${base}/api/config`);
    assert.deepEqual(await config.json(), { generation: false, transcription: false });
    const generation = await fetch(`${base}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(generation.status, 503);
    assert.equal(generation.headers.get('cache-control'), 'no-store');
    const transcription = await fetch(`${base}/api/transcribe`, { method: 'POST' });
    assert.equal(transcription.status, 503);
  } finally {
    server.close();
    if (oldGemini) process.env.GEMINI_API_KEY = oldGemini;
    if (oldEleven) process.env.ELEVENLABS_API_KEY = oldEleven;
  }
});
test('provider boundary validates output and handles quota, network and format errors', async (t) => {
  const originalFetch = globalThis.fetch,
    oldGemini = process.env.GEMINI_API_KEY,
    oldEleven = process.env.ELEVENLABS_API_KEY;
  process.env.GEMINI_API_KEY = 'test-key-not-a-secret';
  process.env.ELEVENLABS_API_KEY = 'test-key-not-a-secret';
  let upstream: () => Response = () => Response.json({});
  let providerPrompt = '';
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (
      String(input).startsWith('https://generativelanguage.googleapis.com') ||
      String(input).startsWith('https://api.elevenlabs.io')
    ) {
      if (typeof init?.body === 'string') {
        const request = JSON.parse(init.body) as {
          systemInstruction?: { parts: { text: string }[] };
        };
        providerPrompt = request.systemInstruction?.parts.map((p) => p.text).join('') || '';
      }
      return Promise.resolve().then(upstream);
    }
    return originalFetch(input, init);
  }) as typeof fetch;
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((r) => server.once('listening', r));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}`;
  const body = {
    category: 'permission',
    language: 'en',
    transcript: 'Test request',
    facts: { ...emptyFacts, purpose: 'Attend event' },
  };
  const post = (overrides: Record<string, unknown> = {}) =>
    fetch(`${base}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, ...overrides }),
    });
  try {
    await t.test('valid structured provider response', async () => {
      const l = buildLocalLetter('permission', 'en', body.facts);
      upstream = () =>
        Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(l) }] } }] });
      const r = await post();
      assert.equal(r.status, 200);
      assert.ok(letterSchema.safeParse(await r.json()).success);
      assert.match(providerPrompt, /ALL essential information/);
      assert.match(providerPrompt, /duration AND the exact starting date AND ending date/);
      assert.match(providerPrompt, /duration alone or only one endpoint is incomplete/);
      assert.match(providerPrompt, /without repeating details already confirmed/);
      assert.match(providerPrompt, /conflict between duration and endpoints/);
    });
    await t.test('invalid provider JSON is rejected', async () => {
      upstream = () =>
        Response.json({
          candidates: [{ content: { parts: [{ text: '{"subject": "incomplete"}' }] } }],
        });
      assert.equal((await post()).status, 502);
    });
    await t.test(
      'English document and Gujarati questions are requested independently',
      async () => {
        const letter = {
          ...buildLocalLetter('permission', 'en', body.facts),
          followUpQuestions: ['તમારું પૂરું નામ શું છે?'],
        };
        upstream = () =>
          Response.json({
            candidates: [{ content: { parts: [{ text: JSON.stringify(letter) }] } }],
          });
        const result = await post({ questionLanguage: 'gu' });
        assert.equal(result.status, 200);
        assert.match(providerPrompt, /document language \(en\)/);
        assert.match(providerPrompt, /questionLanguage \(gu\)/);
        assert.match((await result.json()).followUpQuestions[0], /[\u0A80-\u0AFF]/);
      },
    );
    await t.test(
      'wrong document language is rejected instead of silently ignoring the selection',
      async () => {
        const letter = buildLocalLetter('permission', 'hi', body.facts);
        upstream = () =>
          Response.json({
            candidates: [{ content: { parts: [{ text: JSON.stringify(letter) }] } }],
          });
        assert.equal((await post()).status, 502);
      },
    );
    await t.test('quota exhaustion is actionable', async () => {
      upstream = () => Response.json({}, { status: 429 });
      const r = await post();
      assert.equal(r.status, 429);
      assert.match((await r.json()).error, /quota/);
    });
    await t.test('network errors preserve a useful error response', async () => {
      upstream = () => {
        throw new Error('Network disconnected');
      };
      const r = await post();
      assert.equal(r.status, 502);
      assert.match((await r.json()).error, /retry/);
    });
    await t.test('uploaded audio is transcribed through provider boundary', async () => {
      upstream = () =>
        Response.json({ text: 'Actual provider response contract', language_code: 'guj' });
      const form = new FormData();
      form.append(
        'audio',
        new Blob(['test audio fixture'], { type: 'audio/webm' }),
        'recording.webm',
      );
      const r = await fetch(`${base}/api/transcribe`, { method: 'POST', body: form });
      assert.equal(r.status, 200);
      const result = await r.json();
      assert.equal(result.text, 'Actual provider response contract');
      assert.equal(result.language, 'gu');
    });
    await t.test('unsupported audio is rejected before transcription', async () => {
      const form = new FormData();
      form.append('audio', new Blob(['not audio'], { type: 'text/plain' }), 'file.txt');
      assert.equal(
        (await fetch(`${base}/api/transcribe`, { method: 'POST', body: form })).status,
        400,
      );
    });
  } finally {
    server.close();
    globalThis.fetch = originalFetch;
    if (oldGemini) process.env.GEMINI_API_KEY = oldGemini;
    else delete process.env.GEMINI_API_KEY;
    if (oldEleven) process.env.ELEVENLABS_API_KEY = oldEleven;
    else delete process.env.ELEVENLABS_API_KEY;
  }
});
