<div align="center">

![BolPatra — Speak naturally. Communicate officially.](docs/readme-banner.svg)

**बोलिए · બોલો · Just speak.**

Turn everyday thoughts into thoughtful, formal letters — in English, Hindi, or Gujarati.

![React 19](https://img.shields.io/badge/React-19-214e40?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-214e40?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-214e40?style=flat-square&logo=vite&logoColor=white)
![Languages](https://img.shields.io/badge/Languages-EN%20%7C%20HI%20%7C%20GU-e7eff3?style=flat-square&labelColor=214e40)
![No signup](https://img.shields.io/badge/Signup-Not%20required-f1dfd0?style=flat-square&labelColor=214e40)

[The idea](#the-idea) · [Features](#made-for-real-life) · [Quick start](#up-and-running) · [AI setup](#add-the-ai-optional) · [Deployment](#ship-it)

</div>

---

## The idea

You know what you want to say. Getting it into an official letter can be the hard part.

**BolPatra** closes that gap. Pick a letter type, speak or type your thoughts, answer the missing questions, and leave with a document you can actually use. Ask your principal for permission, request leave from work, raise a complaint, or put an important request into words.

Start with **zero API keys**. Add Gemini for professional writing and ElevenLabs for enhanced transcription whenever you need them.

## Made for real life

| | What you get |
| :--- | :--- |
| 🎙️ **Speak your way** | Dictate through browser speech recognition, use enhanced transcription, or type every answer. |
| 🌐 **Three languages** | English, हिन्दी, and ગુજરાતી across the interface and letter templates. Select spoken and document languages independently. |
| 💬 **Guided conversation** | Follow-ups collect missing details. Questions can be read aloud, followed by your spoken or typed answer. |
| 📅 **Details that matter** | AI instructions ask for required duration and exact start/end dates, clarify incomplete timing, and preserve confirmed facts. |
| ✍️ **Your final say** | Edit letter fields, listen to the draft, and restore previous revisions with Undo. |
| 📄 **Ready to hand over** | Export an A4 PDF or an editable Word document, without BolPatra branding on the letter. |
| 🎨 **A little craft** | Editorial typography, distinct section colors, a paper preview, liquid-metal buttons, and reduced-motion support. |
| 🔑 **Start without signup** | Standard templates work without provider keys or an account. |

### Eight ways to put it in writing

| Letter | For the moment when… |
| :--- | :--- |
| **Permission** | An opportunity needs a formal yes. |
| **Complaint** | A concern deserves attention. |
| **Leave** | You need a little time away. |
| **Request** | You need someone to take action. |
| **Apology** | You want to make things right. |
| **Academic** | Your next step needs a document or assistance. |
| **Resignation** | It is time to close a chapter thoughtfully. |
| **Custom** | Life needs something else put into words. |

## From a thought to a letter

```mermaid
flowchart LR
    A[Choose a letter type] --> B[Speak or type]
    B --> C[Answer missing details]
    C --> D[Review and refine]
    D --> E[Export PDF or Word]
    style A fill:#f8f7f2,stroke:#214e40,color:#191b19
    style B fill:#214e40,stroke:#214e40,color:#ffffff
    style C fill:#e7eff3,stroke:#476675,color:#191b19
    style D fill:#f1dfd0,stroke:#795c46,color:#191b19
    style E fill:#214e40,stroke:#214e40,color:#ffffff
```

Follow-ups appear **one at a time**. Once a question finishes being read, the microphone can start automatically. Select **Finish answer** to move on, then **Use my answers** to prepare the letter. **Type my answer instead** and **Skip and use placeholders** keep you in control.

Pending automatic recording is cancelled when you cancel, switch language or mode, skip, or leave the studio. If playback or microphone access is unavailable, manual answering remains available.

## Two modes. One studio.

| Capability | Standard · no keys | Enhanced · optional providers |
| :--- | :--- | :--- |
| Input | Browser speech recognition or typing | ElevenLabs transcription when configured |
| Letter writing | Category-specific templates in three languages | Gemini restructures narrative into formal prose |
| Missing details | Guided fields; leave and resignation require timing | Context-aware follow-ups based on the request |
| Translation | Template wording changes; supplied facts stay as entered | Gemini translates content into the document language |
| Revisions | Manual editing and Undo | Natural-language revisions with Gemini, plus manual editing |
| Export | PDF and Word | PDF and Word |

> **Standard mode keeps your supplied details as written.** Enter them in your intended document language. It does not infer facts from a free-form narrative, translate those facts, or perform free-form voice revisions. Browser speech recognition may still need an internet connection.

The providers are independent: enable transcription, generation, or both. Switch to standard mode if a provider is unavailable or out of quota. The landing-page transformation is an illustrative example, not a generated user result.

## Up and running

**Requires Node.js 22.12+**; Node 24 is recommended.

```bash
git clone https://github.com/parth-0702/WisprFlow-Hackthon.git
cd WisprFlow-Hackthon
npm install
npm run dev
```

Open the Vite URL printed in your terminal, normally **http://127.0.0.1:5173**. The same command starts the Express API on port **3001**.

Allow microphone access when prompted. Use localhost or HTTPS for recording; Chrome and Edge offer broad browser speech support. Every field also accepts typed input.

### Commands worth knowing

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the frontend and API together |
| `npm run check` | Run TypeScript checks |
| `npm test` | Run the automated test suite |
| `npm run build` | Type-check and build the frontend into `dist/` |
| `npm start` | Start the API only |

For self-hosted production, serve `dist/` separately and proxy `/api` to the backend.

## Add the AI (optional)

Copy [`.env.example`](.env.example) to `.env`, fill in the keys you have, and restart the development server.

```dotenv
ELEVENLABS_API_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=3001
```

| Variable | Unlocks |
| :--- | :--- |
| `ELEVENLABS_API_KEY` | Server-side speech transcription and spoken-language auto-detection |
| `GEMINI_API_KEY` | Professional generation, translation, contextual follow-ups, and revisions |
| `GEMINI_MODEL` | Generation model override; use a model supported by your account |
| `PORT` | Local API port; defaults to `3001` |

Keep keys **server-side**. Never prefix them with `VITE_`, add them to frontend code, or commit `.env`. If you change the API port, update the proxy target in [`vite.config.ts`](vite.config.ts) too.

<details>
<summary><strong>Under the hood: provider contracts</strong></summary>

ElevenLabs receives multipart audio at its speech-to-text endpoint using `model_id=scribe_v2`, an optional ISO language hint, and `tag_audio_events=false`. The recorder negotiates WebM/Opus, MP4, or Ogg based on browser support and retains the original media type. Local uploads are limited to **12 MB**, and each recording stops after **three minutes**. Hosting limits can be lower. Auto-detect is offered only with ElevenLabs.

Gemini uses `generateContent` with JSON output and a JSON Schema derived from Zod. Letters are validated on both the server and client. Model availability depends on the provider account; override `GEMINI_MODEL` when needed.

</details>

## Built with

| Layer | Tools |
| :--- | :--- |
| Interface | React 19 · TypeScript · Vite · Tailwind CSS |
| Visuals and motion | Motion · Paper Design shaders · Lucide · Instrument Serif · Inter · Noto fonts |
| API and contracts | Express · Multer · Zod |
| Optional intelligence | Gemini · ElevenLabs |
| Documents | jsPDF · html2canvas-pro · docx |
| Deployment | Vercel frontend + Express serverless entry |

```text
BolPatra
├── api/                   Vercel serverless entry point
├── server/                Express routes and local startup
├── shared/                Letter schemas, languages, and templates
├── src/
│   ├── components/        Landing page, voice studio, and letter review
│   ├── hooks/             Recording and microphone lifecycle
│   ├── services/          API client, speech, questions, and exports
│   └── i18n.tsx           English, Hindi, and Gujarati interface copy
├── tests/                 Letter, speech, follow-up, and deployment checks
├── docs/                  README artwork
└── QA.md                  Verification notes and limitations
```

## Your words, handled thoughtfully

- **Drafts stay in React memory.** No localStorage or draft database. Reloading or clearing removes the draft.
- **Audio uploads stay in server memory.** The backend does not save audio files or log transcripts and letter content. Microphone tracks and audio contexts are released on stop, cancellation, and unmount. API responses use `Cache-Control: no-store`.
- **Providers have their own policies.** Browser recognition may send speech to the browser vendor. Enhanced audio goes to ElevenLabs; generation text goes to Google. Their data and retention policies apply.
- **Read aloud uses browser voices.** Availability and quality depend on the browser, operating system, and voice services.

## Ship it

### Deploy on Vercel

1. Import this repository into Vercel.
2. Select the **Vite** preset, build command **`npm run build`**, and output directory **`dist`**.
3. Keep [`api/index.ts`](api/index.ts) and [`vercel.json`](vercel.json): they provide the Express serverless API and SPA routing.
4. Add optional provider keys as server environment variables, then deploy.
5. Open the HTTPS URL and check **`/api/config`** to confirm API availability.

Standard mode works without provider keys. No separate Render service is required. Keep recordings within your hosting plan's upload and request-duration limits; these may be lower than the local 12 MB limit. Before a wider public launch with funded keys, add host-level rate limiting and provider spending caps.

<details>
<summary><strong>Troubleshooting: ERR_MODULE_NOT_FOUND on Vercel</strong></summary>

Backend TypeScript imports intentionally use **`.js` extensions**. TypeScript and `tsx` resolve these to source files during development; compiled JavaScript resolves them to deployed `.js` files. Keep those extensions.

The deployment regression test compiles the API with `tsconfig.server.json`, loads it in plain Node without a TypeScript loader, and checks that `/api/config` returns `200`.

</details>

<details>
<summary><strong>Document fidelity and export details</strong></summary>

Letters use a date-first layout: date, localized recipient heading, designation, supplied name, institution, and address. Word right-aligns the date. Explicitly supplied principal titles on separate lines in standard mode are placed before the name; the renderer does not invent recipient names or roles.

PDF export renders letter blocks after font loading using the browser's font-shaping engine, then places them on A4 pages with margins. This supports Devanagari and Gujarati shaping. **PDF text is rasterized, rather than selectable**, and very long paragraphs may split across pages. The preview stays responsive while exported pages remain A4.

Word export contains editable Unicode text. Indic text needs appropriate Noto fonts or compatible fallbacks on the recipient's system. Export libraries load on demand.

Manual edits are retained in revision history. Regeneration rebuilds from confirmed source facts, and Undo can restore a previous version.

Read aloud waits for available voices and prefers natural/neural voices matching the selected language and Indian locale. Long letters are split into shorter passages. Stopping playback cancels pending voice loading and subsequent passages.

</details>

## Verification and practical limits

See [`QA.md`](QA.md) for implementation verification notes. Automated checks cover templates, API response contracts, conversational turn handling, speech playback, and compiled deployment behavior. Real provider quality requires valid keys, and microphone quality requires a physical device and user permission.

The interface supports keyboard focus, status announcements, manual input, responsive layouts, and reduced motion. Spoken language, document language, and interface language can be selected separately; changing the interface does not rewrite an existing letter. AI follow-ups use the spoken language; letter fields use the document language.

Speech recognition, regional voices, and mixed-language input depend on browser and provider support. Enhanced auto-detection is available with ElevenLabs. This prototype does not include authentication or tracking.

---

<div align="center">

**A little voice. A world of possibility.**

Built for everyday access, one letter at a time.

[Explore the code](src/) · [Review verification notes](QA.md) · [Report an issue](https://github.com/parth-0702/WisprFlow-Hackthon/issues)

</div>
