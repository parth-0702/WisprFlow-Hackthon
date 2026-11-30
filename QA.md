# Verification record

## Date, multilingual controls and click feedback — 30 November 2026

- 32 automated checks passed, including date-first document rendering for all three languages, localized selection screens, independent spoken/output languages, normalized transcription language codes, and rejecting an incorrect AI output-language code. The production build passed.
- A generated DOCX was inspected as OOXML: its first paragraph contained the date with `w:jc="right"`, followed by the recipient block.
- Browser checks confirmed the preview's first block is the date and its computed alignment is right. Gujarati and Hindi review interfaces had no horizontal overflow at 375, 768, 1024 and 1440 pixels.
- Gujarati app-language selection changed navigation, primary marketing text, category choices, studio labels and review actions. With English output selected, Gujarati spoken-language selection produced Gujarati questions; changing spoken language to Hindi changed the active questions and answer instructions to Hindi.
- A live browser translation through the review language selector produced a Gujarati letter. Separate live Gemini calls using synthetic content returned Gujarati questions with an English document, Hindi questions with an English document, and successful Hindi/Gujarati document translations (HTTP 200). This updates the earlier historical note that live generation had not been verified.
- Button click feedback was observed in the DOM as an active ink ripple. Reduced-motion handling is implemented; live subjective audio quality and new physical microphone accuracy checks were not performed.

## Conversational follow-ups — 30 November 2026

All 27 automated tests and the production build passed. New tests cover automatic microphone activation only after speech completion, duplicate/stale completion callbacks, cancellation, speech failure, manual fallback and preserving question/answer context. Speech completion is tested across multiple passages.

In the local browser, a missing-detail question scrolled into view together with its microphone. After question playback, the UI automatically entered “Opening your microphone…” without pressing the microphone button. Permission remained pending in the in-app browser, so physical audio capture was not verified. The typing fallback cancelled that request, advanced from question 1 to question 2, retained both answers in the correct fields, and produced a letter containing the original request and supplied details through **Use my answers**. The narrow-screen question layout was visually inspected.

## Recipient opening and read-aloud refinement — 30 November 2026

The letter preview was inspected with supplied test details and correctly began `To, → The Principal → Dr. Mira Patel → Example College`, followed by the date. The shared recipient formatter is used by preview, clipboard and Word export; PDF renders the preview. All 20 tests and the production build passed, including natural voice selection, deferred voice loading, passage playback, cancellation and recipient ordering/localization. Tests use mocked speech engines and do not establish subjective audio quality. A browser export recheck timed out and produced no new download, so a new PDF/Word export verification is not claimed for this refinement.

## Backend deployment fix — 30 November 2026

The supplied Vercel runtime log showed `ERR_MODULE_NOT_FOUND` for `/var/task/server/app.ts`, imported by emitted `api/index.js`. Backend imports now reference their `.js` output names, including the transitive shared-schema import. A dedicated NodeNext compiler configuration checks the backend's native ESM imports.

All 12 tests and the production build passed after this change. The new deployment regression test emits JavaScript into a temporary project directory, starts the compiled API entry with plain Node and no TypeScript loader, and confirms `/api/config` returns 200. The emitted test directory is removed afterward. This verifies the local fix; production verification requires deploying the updated commit to Vercel.

Checks performed locally on 29 November 2026. This record distinguishes real browser checks from provider contract tests.

## Passed

- `npm run check`: TypeScript validation.
- `npm test`: 11 passing checks, including all eight local templates in English/Hindi/Gujarati, explicit placeholders, keyless backend startup and API response contracts.
- `npm run build`: production Vite bundle generated. Export dependencies are separate lazy-loaded chunks. Rollup reports harmless annotation warnings inside Zod; the build succeeds.
- Installed dependency audit: no reported vulnerabilities at installation time.
- Browser: landing, Select, Speak and Review layouts inspected; widths checked at 375, 768, 1024 and 1440 pixels. Document width never exceeded the viewport after fixing the decorative-ring overflow.
- Browser: disabled Continue until a category is chosen; keyless manual input to template letter; required-detail follow-ups; independent spoken/output language selection; backward navigation preserves facts.
- Browser: manual subject editing, Save and Undo restore the previous subject.
- Browser: genuine PDF and editable DOCX downloads for English, Hindi and Gujarati.
- Downloaded PDFs were opened with pypdf/pdfium, confirmed as A4, rendered to images and visually inspected for English, Hindi and Gujarati. Indic-script glyphs and shaping appeared correct.
- DOCX downloads were opened as OOXML ZIP packages and their editable document XML was checked for the actual names, subjects and body text in each language. Native Microsoft Word rendering was not tested.
- A long letter exported as a three-page A4 PDF; page dimensions and rendered output were checked. Export pagination avoids splitting ordinary letter blocks and searches whitespace at long-block page boundaries.
- The final single-render export was rechecked with a Gujarati letter and a two-page Gujarati stress case. Both PDFs were rendered and visually inspected; the single-page file was approximately 79 KB.
- Browser: the mobile PDF/Word action bar remains accessible while reading a long letter.
- Browser: privacy dialog Shift+Tab focus wrap and Escape dismissal; Clear/Create another removes the test draft.
- Browser: replayable illustrative voice-to-letter animation.
- Local frontend proxy successfully reaches `/api/config` without keys.

## Provider contracts tested with mocked upstream responses

- Valid structured Gemini response is schema-validated.
- Incomplete/invalid Gemini JSON is rejected.
- Provider 429 quota response produces a useful retry/standard-mode error.
- Network failure produces a useful error without exposing upstream details.
- Multipart audio upload follows the transcription response contract.
- Unsupported audio media type is rejected before an upstream call.

These are integration-boundary tests, not evidence of successful live provider requests.

## Not verified in this environment

- Physical microphone capture, real audio-reactive waveform behaviour, and recognition accuracy: the in-app browser kept microphone permission pending. Cancellation was checked, then manual input was used. No microphone audio was fabricated.
- Browser speech recognition for live English, Hindi, Gujarati and mixed-language speech; browser permission-denied behaviour is implemented but was not forced in the browser.
- Live ElevenLabs transcription and Gemini writing/revision/translation: no API credentials were supplied. Failure paths were tested using mocked upstream responses only.
- End-to-end voice-only completion and voice revisions require live microphone access; the implementation is present, but those paths were not declared passed.
- Read-aloud pronunciation/availability of installed Hindi/Gujarati system voices.
- Native Word pagination/font substitution on another computer.
- Actual Vercel deployment. Configuration and instructions are included; no hosted deployment was created.

## Known product limits

- Standard mode collects explicit details and uses deterministic templates. It does not infer information from arbitrary narration or translate entered facts. AI mode supplies those capabilities.
- PDF uses browser-shaped raster text; it is visually portable but not selectable/searchable. DOCX remains editable.
- Drafts do not survive reload. No database, authentication or analytics is used.
- Browser speech recognition may require network access and is not supported by every browser. Manual input is always available.
- Provider keys enable publicly callable endpoints. Apply hosting-level rate limits and spending caps before exposing funded keys beyond a controlled prototype.

### 30 November 2026 — landing preview and revision crash
- Reproduced Apply Changes blanking the React root: the global ripple portal targeted a button whose text changed during loading, causing removeChild/NotFoundError.
- Moved ripple rendering to a separate clipped body overlay. Button content changes and unmounts no longer remove portal children.
- Put the sample letter, spoken example and caption in normal document flow; removed overlapping decorative waveform and ready badge.
- Browser verified at 398px and 1280px: sample letter and spoken card do not intersect, and no horizontal page overflow.
- Real provider regression: generated a permission letter, revised event date from 2 to 5 December 2026 through the voice-edit panel's transcript field, confirmed review remained visible, then Undo restored 2 December. No new React errors. Physical microphone input was not tested (browser access denied).
- Full test suite: 33 passed.
