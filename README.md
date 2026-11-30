# BolPatra

**Speak Naturally. Communicate Officially.**

An editorial voice-first letter studio for everyday access in India. React, TypeScript, Vite, Tailwind CSS, Motion, Express, Zod, ElevenLabs and Gemini. No login or API keys are required to start.

## Run locally

Requires Node.js 22.12+ (Node 24 recommended).

```sh
npm install
npm run dev
```

Open the Vite URL, normally http://127.0.0.1:5173. The same command starts the API on port 3001. Use localhost or HTTPS for microphone access. Allow microphone permission when you first record. Chrome and Edge offer the broadest browser speech support.

```sh
npm run check
npm test
npm run build
```

`npm run start` starts only the backend; serve `dist` separately and proxy `/api` to it for a self-hosted production deployment.

## Two independent enhancements

Copy `.env.example` to `.env` and fill only the keys you have. Restart the dev server after changing environment variables.

| Variable             | Purpose                                                                      |
| -------------------- | ---------------------------------------------------------------------------- |
| `ELEVENLABS_API_KEY` | Server-only speech transcription                                             |
| `GEMINI_API_KEY`     | Server-only professional generation, translation, follow-ups and revisions   |
| `GEMINI_MODEL`       | Configurable supported generation model; defaults to `gemini-3.5-flash-lite` |
| `PORT`               | Local backend port, defaults to 3001                                         |

Never prefix secrets with `VITE_`, put them into frontend code, or commit `.env`.

ElevenLabs is called at `POST https://api.elevenlabs.io/v1/speech-to-text` with multipart `file`, `model_id=scribe_v2`, optional ISO language hint, and `tag_audio_events=false`. The recorder negotiates WebM/Opus, MP4 or Ogg based on browser support. Its original media type is retained. The server limits audio to 12 MB, and the UI stops each recording after three minutes. Auto-detect is offered only with ElevenLabs.

Gemini uses `generateContent` with JSON MIME type and a JSON Schema derived from Zod. All returned letters are validated on both the server and client. Model availability may vary by account; choose a supported model via `GEMINI_MODEL` if needed.

Integration references checked during implementation:

- [ElevenLabs batch transcription](https://elevenlabs.io/docs/api-reference/speech-to-text/convert)
- [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini model catalogue](https://ai.google.dev/gemini-api/docs/models)

## Standard mode

The complete keyless workflow is: choose a category → choose a spoken detail → dictate or type → review captured details → prepare a template letter → fill missing details or skip with placeholders → review/edit → export.

Browser Web Speech recognition supplies actual recognised speech. If unsupported, denied or offline, every field can be typed. Guided recording assigns each answer to the selected detail and advances to the next question. Questions can be read aloud. You may answer everything using multiple recordings without typing. The review form lets you correct or replace details at any time.

Eight category-specific templates are supplied in English, Hindi and Gujarati. Standard mode **does not infer facts from arbitrary narrative, translate supplied details, or perform free-form voice revisions**. It keeps details exactly as provided and wraps them in the selected language's formal template. Speak/type facts in your intended document language. Missing essential facts prompt follow-ups; skipping uses explicit placeholders. No fake transcript or AI result is used. The landing illustration is labelled as an example.

When Gemini is configured, narrative speech is professionally restructured, follow-up answers are accumulated, and the current letter is supplied for revisions. Enhanced speech and generation are independently available. The standard-mode switch can be used when providers fail or run out of quota.

## Documents

### Conversational follow-ups

Missing details are asked one at a time in the voice studio. Each question scrolls into view together with the microphone. The microphone automatically starts after the question's final spoken passage ends, and the interface shows “Your turn—answer now.” Press **Finish answer** to submit a recording; the next question is then read automatically. After the last answer, **Use my answers** prepares the letter with the accumulated context.

**Type my answer instead** provides an inline answer field, and **Skip and use placeholders** ends the remaining questions with marked missing details. Cancelling, changing language/mode, skipping or leaving the studio cancels pending automatic recording. Browser permission and speech-recognition restrictions still apply; blocked or unavailable access retains manual controls. No recording is started while a question is being read, and failed speech playback falls back to manual answering.

Letters place the date at the top-right, followed by a localized recipient heading (`To,` in English), then the recipient's designation, supplied personal name, institution and address. The preview/PDF and Word export use the same date-first ordering; Word explicitly right-aligns its first paragraph. Principal titles explicitly supplied on a separate line in standard mode are placed before the name; no recipient name or role is fabricated.

Read aloud waits for the browser's voice list and prefers natural/neural voices matching the selected language, with a preference for Indian locales. It uses a slightly gentler reading rate and shorter passages for long letters. Stop reading also cancels pending voice loading and subsequent passages. Actual sound quality depends on the voices installed or provided by the browser.

PDF is a genuine A4 PDF downloaded with jsPDF. Its letter blocks are rendered by the browser using html2canvas-pro after font loading, so Devanagari/Gujarati shaping uses the browser’s shaping engine. Blocks paginate with margins and no BolPatra branding. PDF text is rasterised rather than selectable; extremely long individual paragraphs may split at a page boundary. Word export uses the `docx` library and contains editable Unicode text, A4 layout, consistent spacing and category-specific content. For Indic text, the recipient needs appropriate Noto fonts or a compatible font fallback in their Word installation.

Both export libraries load only when needed. Preview uses responsive paper proportions, while PDF output remains A4 regardless of viewport. A manual editor exposes each letter field, and revision history supports undo. Regeneration rebuilds the letter from confirmed source facts; manually edited content is preserved in history so it can be restored with Undo.

## Privacy

Drafts are stored only in React memory, never localStorage or a database. Clearing a draft or reloading removes it. Audio tracks and AudioContext are released on stop, cancellation and unmount. The backend uses memory uploads only, no audio files. It never logs transcripts or letter content. API responses use `Cache-Control: no-store`.

Browser recognition may send speech to the browser vendor. Enhanced audio goes to ElevenLabs, and generation text goes to Google. Their retention policies apply; no promise is made that external providers retain nothing. Read aloud uses the browser's installed voices and may depend on system services.

## Deployment on Vercel

1. Push this folder to your GitHub repository; do not include secrets or `node_modules`.
2. Import the repository into Vercel. Use the Vite framework preset, `npm run build`, output `dist`.
3. The included `api/index.ts` exports the Express API as a serverless function. `vercel.json` routes API requests and provides the SPA fallback.
4. Optionally set server environment variables in Vercel and redeploy. Standard mode works without them.
5. Use the HTTPS deployment URL for recording. Keep recordings short enough for your hosting plan's upload and request duration limits (Vercel may enforce a smaller body limit than the local 12 MB limit).

For public production beyond a hackathon, add a host-level rate limit / abuse protection and provider spending caps before exposing funded API keys. No authentication or tracking has been added to this prototype.

### If Vercel reports `ERR_MODULE_NOT_FOUND`

Backend source imports use `.js` extensions even though the source files are TypeScript. TypeScript and the local `tsx` runner resolve those imports to the `.ts` source during development; emitted JavaScript then points at the deployed `.js` files. Do not change these backend imports back to `.ts`.

`npm test` includes a deployment regression check that compiles the API using `tsconfig.server.json`, loads it in plain Node without a TypeScript loader, and verifies `/api/config` returns 200. After pushing a fix, deploy the new commit on Vercel and check `https://YOUR-DOMAIN/api/config`. No separate Render service is required for this architecture.

## Project structure

```text
api/                 Vercel entry point
server/              Express API and local startup
shared/letter.ts     Zod contracts, categories, localised templates
src/components/      Landing, recorder and document presentation
src/hooks/           Microphone lifecycle and recognition
src/services/        API client and lazy document exports
tests/               Template contracts and keyless API checks
```

## Verification and limitations

See `QA.md` for checks actually run in the implementation environment. Provider calls require real keys. Live microphone capture requires user permission and a physical microphone; automated input does not establish recognition quality. Regional speech support and read-aloud voices depend on browser, operating system and provider availability. Browser recognition can need a network connection even in standard mode. Mixed-language recognition is best attempted in enhanced mode using auto-detect.

The UI respects reduced motion, provides visible keyboard focus, accessible recording controls, status announcements, optional manual input, and layouts for phones/tablets/desktops. The app-language control switches the main interface between English, Hindi and Gujarati and defaults the spoken language to that choice. Spoken language and document language can then be selected independently. AI follow-up questions use the spoken language, including normalized ElevenLabs language detection in auto mode; letter fields use the document language. Review has its own document-language selector, so changing the interface language does not rewrite the letter. AI mode translates existing letters; standard mode changes template wording and preserves entered facts in their original language.

Buttons have pointer-position ink-ripple feedback and keyboard press feedback. Language summaries and document language changes use short Motion transitions. Reduced-motion users receive the same functionality without those movement effects.
