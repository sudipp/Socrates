# Socrates: a voice-first AI tutor

A Hey Aristotle-style tutor for **Math, Chemistry, History and Spanish**. It teaches by asking questions and giving hints, not by handing over answers.

## Run

```powershell
npm install          # once (adds pdfjs-dist for reading PDFs)
npm start            # http://localhost:3000
npm test             # engine tests
```

Voice works best in Chrome or Edge, which provide the Web Speech API.

## Modes

| Mode | How |
|------|-----|
| **Offline question bank** (default) | 23 subjects, about 70 skills and 210 problems, each with progressive Socratic hints and a worked explanation. |
| **Live AI tutor** | Set `OPENAI_API_KEY` (optional `OPENAI_MODEL`, default `gpt-4o-mini`, and `OPENAI_BASE_URL` for any OpenAI-compatible API). The server proxies chat and the tutor replies with spoken text, whiteboard lines and a correct/incorrect signal. If the API fails, the app falls back to the question bank. Also unlocks **Any topic**: type any subject or topic and the AI tutors it. |

## Subjects

- **STEM:** Math (algebra, fractions, factoring, percentages, exponents, ratios, systems), Geometry, Statistics & Probability, Calculus, Physics, Chemistry, Biology, Earth & Space, Environmental Science, Computer Science
- **Humanities:** History (Rome, American Revolution, Industrial Revolution, WWI, Egypt, Civil War, WWII, Cold War), English & Writing, Geography, Government & Civics, Economics, Psychology, Art & Music, Health & Nutrition
- **Languages:** Spanish, French, German, Italian (foreign phrases are spoken in the right voice and the mic switches language)
- **Test prep:** SAT-style algebra and vocabulary

To add more, create entries in `public/extra-stem.js` or `public/extra-humanities.js` (use `extend: '<subject id>'` to add skills to an existing subject).

## Live AI providers

Pick one by setting environment variables before `npm start`. Priority: Azure OpenAI, then `OPENAI_API_KEY`, then GitHub Models (your `gh` login).

```powershell
# Azure OpenAI (key, or omit the key to use `az login`)
$env:AZURE_OPENAI_ENDPOINT   = "https://<resource>.openai.azure.com"
$env:AZURE_OPENAI_DEPLOYMENT = "<deployment name>"
$env:AZURE_OPENAI_API_KEY    = "<key>"
# optional: AZURE_OPENAI_API_VERSION (uses the classic per-deployment route; default is the /openai/v1 route)
# optional: OPENAI_REASONING=1 if a reasoning model has a custom deployment name

# OpenAI or any OpenAI-compatible API
$env:OPENAI_BASE_URL = "https://api.openai.com/v1"
$env:OPENAI_API_KEY  = "sk-..."
$env:OPENAI_MODEL    = "gpt-5-nano"
```

The home-screen badge shows the live status; click it to retry if the provider was unavailable.

## Neural voices (optional)

By default the tutor speaks with your browser's own voices, which may not include a British one. For consistent neural voices (British "Sonia" by default) use Azure AI Speech:

```powershell
# one-time: create a Speech resource (F0 is the free tier; use S0 if F0 is unavailable)
az cognitiveservices account create --name <name> --resource-group <rg> --kind SpeechServices --sku F0 --location uksouth --yes
az cognitiveservices account keys list --name <name> --resource-group <rg>

# before npm start
$env:AZURE_SPEECH_KEY    = "<key>"
$env:AZURE_SPEECH_REGION = "uksouth"
# optional: AZURE_SPEECH_ENDPOINT (custom-domain resource), AZURE_SPEECH_VOICE_GB, AZURE_SPEECH_VOICE_US
```

The Voice menu (British or American) then uses the cloud voice, with matching Spanish, French, German and Italian voices for quoted phrases. If the cloud voice fails, the app falls back to browser voices. The key must be for a Speech or multi-service AI Services resource; an Azure OpenAI key does not work.

## Agent readiness

The site publishes what AI agents look for, all served from `public/` by `server.js`:

- `/robots.txt` (crawling allowed, `Content-Signal`, `Sitemap:`), `/sitemap.xml` (`lastmod` follows the newest file date), `/llms.txt`
- Homepage `<head>`: description, canonical, alternate links and JSON-LD (`Organization`, `WebSite`, `WebApplication`)
- Markdown version of the homepage at `/index.md`, also returned for `/` when the request says `Accept: text/markdown`
- A `Link` header on the homepage pointing at `llms.txt` and the Markdown version

URLs in these files use the `__SITE_URL__` placeholder, filled in from `SITE_URL` (default `https://www.socrates.perspireai.com`). Set `SITE_URL` when serving from another domain.

Not published yet, on purpose: an MCP server card (there is no MCP server), `sameAs` profiles, a public phone, address or email, and about, contact and terms pages. Add them when the facts exist.

## Features

- Teaches, not just quizzes: every skill opens with a short lesson and a worked example (spoken and written on the whiteboard) before the first question. "Teach me" or "I'm confused" re-explains it; wrong answers get progressive hints, then a full walkthrough. Lessons live in `public/lessons.js`. The live AI follows the same teach, try, respond loop and gets the lesson as reference notes.
- Voice in and out, with an interruptible tutor (tapping the mic stops it) and a hands-free mode.
- Spanish: quoted Spanish phrases are spoken with a Spanish voice, and the mic can listen in Spanish.
- Whiteboard: the tutor writes problems and steps, and you draw your work (pen, colors, eraser). With the live AI, your drawing is sent along with your next message (only when it changed) so the tutor can read your handwritten work. Untick "Show my drawing to the tutor" to keep it private.
- Photos and PDFs (live AI only): the 📎 button attaches up to 2 photos per message (homework, a textbook page) or one PDF. PDF text is extracted on the server and, for each question, the most relevant pages are given to the tutor, so long textbooks work. Scanned PDFs have no text; upload photos of the pages instead. Photos and drawings need a vision-capable model (for example gpt-4o or gpt-5); if the model can't read images, the app says so and carries on with text.
- Per-skill mastery tracking, session summaries and history, kept in `localStorage`.
- Sign-in is a local profile only. There is no real authentication or backend storage.

## Layout

- `server.js`: static server, `/api/config`, `/api/chat` (LLM proxy), `/api/upload` (PDF text extraction), `/api/recheck`
- `public/bank.js`: question bank, answer matching, offline Socratic engine
- `public/app.js`, `index.html`, `styles.css`: UI
