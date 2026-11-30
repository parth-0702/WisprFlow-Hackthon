import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { conversationLanguage, normalizeLanguageCode } from '../shared/language.ts';
import { buildLocalLetter, emptyFacts, questionTranslations } from '../shared/letter.ts';
import { Document } from '../src/components/Document.tsx';
import { LetterSelection } from '../src/components/LetterSelection.tsx';
import { LanguageContext, ui } from '../src/i18n.tsx';

test('spoken question language is independent of output language and supports auto-detection', () => {
  assert.equal(conversationLanguage('gu', 'An English output letter.', 'en'), 'gu');
  assert.equal(conversationLanguage('hi', 'An English output letter.', 'gu'), 'hi');
  assert.equal(conversationLanguage('auto', 'મને પરવાનગી જોઈએ.', 'en'), 'gu');
  assert.equal(conversationLanguage('auto', 'मुझे अनुमति चाहिए।', 'en'), 'hi');
  assert.equal(conversationLanguage('auto', '', 'gu'), 'gu');
  assert.equal(normalizeLanguageCode('guj'), 'gu');
  assert.equal(normalizeLanguageCode('hi-IN'), 'hi');
  assert.equal(normalizeLanguageCode('eng'), 'en');
  assert.equal(normalizeLanguageCode('unknown'), undefined);
});

test('Hindi and Gujarati language choices render translated headings, category titles and prompts', () => {
  for (const locale of ['hi', 'gu'] as const) {
    const html = renderToStaticMarkup(
      createElement(
        LanguageContext.Provider,
        { value: locale },
        createElement(LetterSelection, {
          category: null,
          onSelect: () => {},
          onContinue: () => {},
        }),
      ),
    );
    assert.ok(html.includes(ui[locale].selectTitle));
    assert.ok(html.includes(locale === 'hi' ? 'अनुमति पत्र' : 'પરવાનગી પત્ર'));
    assert.ok(!html.includes('What would you like to write?'));
    assert.match(
      questionTranslations[locale].senderName,
      locale === 'hi' ? /[\u0900-\u097F]/ : /[\u0A80-\u0AFF]/,
    );
    assert.deepEqual(Object.keys(ui[locale]).sort(), Object.keys(ui.en).sort());
  }
});

test('review document places the date before the recipient for every document language', () => {
  for (const language of ['en', 'hi', 'gu'] as const) {
    const letter = buildLocalLetter('permission', language, {
      ...emptyFacts,
      recipient: 'The Principal',
      senderName: 'Test Student',
      purpose: 'Permission to attend the event.',
    });
    const html = renderToStaticMarkup(createElement(Document, { letter }));
    assert.ok(html.indexOf('class="letter-date"') < html.indexOf('class="letter-recipient"'));
    assert.match(html, new RegExp(`lang="${language}"`));
    assert.ok(html.includes(letter.date));
  }
});
