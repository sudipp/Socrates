const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, exec } = require('child_process');
const { promisify } = require('util');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');

// Provider priority: Azure OpenAI, then an OpenAI-compatible key, then GitHub Models (GITHUB_TOKEN or the gh CLI login).
function ghToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
  } catch {
    return '';
  }
}

// Azure OpenAI: set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_DEPLOYMENT. Auth is AZURE_OPENAI_API_KEY, or your `az login` (Entra ID) if no key is set.
// Without AZURE_OPENAI_API_VERSION the GA /openai/v1 route is used; with it, the classic per-deployment route.
const AZURE_ENDPOINT = (process.env.AZURE_OPENAI_ENDPOINT || '').replace(/\/+$/, '');
const AZURE_KEY = process.env.AZURE_OPENAI_API_KEY || '';

let API_KEY = process.env.OPENAI_API_KEY || '';
let BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
let MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
let PROVIDER = API_KEY ? 'OpenAI' : '';
if (AZURE_ENDPOINT) {
  MODEL = process.env.AZURE_OPENAI_DEPLOYMENT || process.env.OPENAI_MODEL || '';
  PROVIDER = 'Azure OpenAI';
  if (!MODEL) {
    console.log('AZURE_OPENAI_ENDPOINT is set but AZURE_OPENAI_DEPLOYMENT is missing.');
    PROVIDER = '';
  }
} else if (!API_KEY && process.env.TUTOR_LLM !== 'off') {
  API_KEY = ghToken();
  if (API_KEY) {
    PROVIDER = 'GitHub Models';
    BASE_URL = 'https://models.github.ai/inference';
    MODEL = process.env.OPENAI_MODEL || 'openai/gpt-4o-mini';
  }
}
const configured = () => Boolean(PROVIDER);

let entra = { token: '', expires: 0 };
async function azureHeaders() {
  if (AZURE_KEY) return { 'api-key': AZURE_KEY };
  if (Date.now() > entra.expires) {
    const { stdout } = await promisify(exec)('az account get-access-token --resource https://cognitiveservices.azure.com --query accessToken -o tsv', { timeout: 30000 });
    entra = { token: stdout.trim(), expires: Date.now() + 45 * 60 * 1000 };
  }
  return { Authorization: `Bearer ${entra.token}` };
}

function endpoint() {
  if (PROVIDER !== 'Azure OpenAI') return `${BASE_URL}/chat/completions`;
  const v = process.env.AZURE_OPENAI_API_VERSION;
  return v
    ? `${AZURE_ENDPOINT}/openai/deployments/${encodeURIComponent(MODEL)}/chat/completions?api-version=${v}`
    : `${AZURE_ENDPOINT}/openai/v1/chat/completions`;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

/* ---------- agent readiness: robots.txt, sitemap.xml, llms.txt, Markdown homepage ---------- */
// Public origin used for canonical, sitemap, robots.txt and llms.txt URLs; override with SITE_URL when deploying elsewhere.
const SITE_URL = (process.env.SITE_URL || 'https://www.socrates.perspireai.com').replace(/\/+$/, '');
const FILLED = new Set(['.html', '.txt', '.xml', '.md']);
const HOME_LINKS = '</llms.txt>; rel="alternate"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"';

// Newest modification date of the site's files, so the sitemap's lastmod follows the content.
function lastModified() {
  const newest = fs.readdirSync(PUBLIC).reduce((t, f) => Math.max(t, fs.statSync(path.join(PUBLIC, f)).mtimeMs), 0);
  return new Date(newest).toISOString().slice(0, 10);
}

function fillPlaceholders(text) {
  return text.split('__SITE_URL__').join(SITE_URL).split('__LASTMOD__').join(lastModified());
}

// True when the client asks for text/markdown and ranks it at least as high as HTML (browsers never list it).
function prefersMarkdown(accept = '') {
  const q = {};
  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';');
    const qp = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    q[type] = qp ? parseFloat(qp.slice(2)) || 0 : 1;
  }
  const md = q['text/markdown'] ?? 0;
  const html = q['text/html'] ?? q['*/*'] ?? 0;
  return md > 0 && md >= html;
}

function systemPrompt({ subject, skill, name, mastery, lesson }) {
  return [
    `You are "Socrates", a warm, patient one-on-one tutor for a middle/high school student named ${name || 'the student'}.`,
    `Subject: ${subject}. Current skill: ${skill}. Student's mastery of this skill: ${mastery ?? 0}/100.`,
    'You TEACH first, then check understanding with questions. Follow this loop:',
    '1. EXPLAIN: give a short, clear explanation of the idea in plain words (2 to 4 sentences) and one fully worked example, step by step, before asking the student to try anything. Put the key rule and the worked steps on the whiteboard.',
    '2. TRY: ask ONE question that is similar to the worked example, at a level that matches their mastery.',
    '3. RESPOND to their answer: if correct, say why it works, then raise the difficulty a little or move on. If wrong, name the likely misconception, re-explain that part briefly with a new example, then ask a smaller question. Hints should be progressive: a nudge first, then a bigger clue.',
    '4. If they say they are confused, do not know, or ask for an explanation, simply explain it directly with a fresh example. Never answer a request to explain with only another question.',
    '5. If they are still stuck after 2 or 3 tries, walk through the full solution step by step, then give a similar problem for them to try.',
    'Do not just keep asking questions: every few turns, give a short piece of teaching (an explanation, a rule, or a worked example).',
    '- Replies are spoken aloud: at most 4 short sentences, no markdown, no emojis. Put longer detail on the whiteboard.',
    '- For any language other than English (language practice), put every foreign word or phrase inside double quotes so it is read with that voice.',
    '- Put the problem, equation, rule or worked steps on the whiteboard in "board" (max 6 short lines).',
    'Reply ONLY with JSON: {"say": string, "board": string[], "mastery": "correct" | "incorrect" | "none"}.',
    '"mastery" judges the student\'s latest message: "correct" if it answered a question correctly, "incorrect" if wrong, else "none" (also "none" when they ask for an explanation).',
    'If the student message is "[session start]", greet them briefly, teach the first idea of the skill with a worked example, then ask them to try a similar one.',
    'The student may attach a photo of their whiteboard drawing. Read their handwritten work, point to the specific step where they went wrong or did well, and explain how to fix it. If the drawing is unclear, ask them to describe it.',
    ...(lesson ? [`Reference notes for this skill (reuse the facts and examples, but explain in your own words):\n${String(lesson).slice(0, 1500)}`] : []),
  ].join('\n');
}

// Reasoning models reject a custom temperature, so ask them for less thinking instead (faster, cheaper).
// Set OPENAI_REASONING=1 if a reasoning model sits behind a custom deployment name.
function tuning() {
  if (process.env.OPENAI_REASONING === '1' || /gpt-?5|(^|[^a-z])o[1-9]/i.test(MODEL)) return { reasoning_effort: 'low' };
  if (/^gemini/.test(MODEL)) return { reasoning_effort: 'low', temperature: 0.4 };
  return { temperature: 0.4 };
}

async function llm(messages, { json = true, timeout = 60000 } = {}) {
  const auth = PROVIDER === 'Azure OpenAI' ? await azureHeaders() : { Authorization: `Bearer ${API_KEY}` };
  const res = await fetch(endpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...auth },
    body: JSON.stringify({ model: MODEL, ...tuning(), ...(json ? { response_format: { type: 'json_object' } } : {}), messages }),
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

const IMAGE_RE = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;

/* ---------- uploaded PDFs: extract text once, then retrieve the relevant pages per question ---------- */
const docs = new Map(); // id -> { name, pages, chunks }
const MAX_DOCS = 5;
const STOP = new Set('the and for are was were with that this from have has had you your what which when where why how can will not but they them then than into about their there been does did its our out all any one two'.split(' '));

async function extractPdf(buf) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, verbosity: 0 });
  const pdf = await task.promise;
  const pages = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 800); i++) {
    const tc = await (await pdf.getPage(i)).getTextContent();
    pages.push(tc.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim());
  }
  const numPages = pdf.numPages;
  await task.destroy();
  return { pages, numPages };
}

function chunkPages(pages) {
  const chunks = [];
  pages.forEach((text, i) => {
    for (let s = 0; s < text.length; s += 1100) chunks.push({ page: i + 1, text: text.slice(s, s + 1200) });
  });
  return chunks;
}

const words = (s) => (s.toLowerCase().match(/[a-z0-9áéíóúñüàâçèêëîïôûùäöß]{3,}/g) || []).filter((w) => !STOP.has(w));

function excerpts(doc, query) {
  const q = new Set(words(query));
  let picked = [];
  if (q.size) {
    picked = doc.chunks
      .map((c, idx) => {
        const cw = words(c.text);
        return { c, idx, score: cw.reduce((n, w) => n + (q.has(w) ? 1 : 0), 0) };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .slice(0, 4)
      .sort((a, b) => a.idx - b.idx)
      .map((x) => x.c);
  }
  if (!picked.length) picked = doc.chunks.slice(0, 3); // start of the document when nothing matches
  const text = picked.map((c) => `[page ${c.page}] ${c.text}`).join('\n\n').slice(0, 6500);
  return `The student uploaded the document "${doc.name}" (${doc.pages.length} pages). Relevant excerpts:\n${text}\nBase your questions on this material. If the answer is not in the excerpts, say so instead of guessing.`;
}

async function chat(body) {
  const { subject, skill, name, mastery, messages, images, docId, lesson } = body;
  const history = (Array.isArray(messages) ? messages : [])
    .slice(-20)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!history.length) throw new Error('messages required');

  let content = systemPrompt({ subject, skill, name, mastery, lesson });
  const doc = docs.get(docId);
  if (doc) {
    const recent = history.slice(-2).map((m) => m.content).join(' ');
    content += '\n' + excerpts(doc, recent.startsWith('[session start]') ? '' : recent);
  }
  const system = { role: 'system', content };

  const last = history[history.length - 1];
  const pics = (Array.isArray(images) ? images : []).slice(0, 3).filter((s) => typeof s === 'string' && s.length < 2_000_000 && IMAGE_RE.test(s));
  const withPics = pics.length && last.role === 'user'
    ? [...history.slice(0, -1), { role: 'user', content: [{ type: 'text', text: last.content }, ...pics.map((url) => ({ type: 'image_url', image_url: { url } }))] }]
    : null;

  let data;
  let imageIgnored = false;
  if (withPics) {
    try {
      data = await llm([system, ...withPics]);
    } catch (e) {
      // A 4xx usually means this model or deployment can't take images; answer from the text alone.
      if (!/^HTTP (400|415|422)/.test(e.message)) throw e;
      imageIgnored = true;
    }
  }
  data ||= await llm([system, ...history]);

  const parsed = JSON.parse(data.choices[0].message.content);
  return {
    say: String(parsed.say || '').slice(0, 1200),
    board: Array.isArray(parsed.board) ? parsed.board.slice(0, 6).map((l) => String(l).slice(0, 160)) : [],
    mastery: ['correct', 'incorrect'].includes(parsed.mastery) ? parsed.mastery : 'none',
    imageIgnored,
  };
}

/* ---------- optional cloud voice: Azure AI Speech (neural voices, e.g. British "Sonia") ---------- */
// AZURE_SPEECH_KEY plus AZURE_SPEECH_REGION (e.g. uksouth), or AZURE_SPEECH_ENDPOINT for a custom-domain resource.
const SPEECH_KEY = process.env.AZURE_SPEECH_KEY || '';
const SPEECH_URL = process.env.AZURE_SPEECH_ENDPOINT
  || (process.env.AZURE_SPEECH_REGION ? `https://${process.env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1` : '');
const TTS_ENABLED = Boolean(SPEECH_KEY && SPEECH_URL);
const VOICES = {
  'en-GB': process.env.AZURE_SPEECH_VOICE_GB || 'en-GB-SoniaNeural',
  'en-US': process.env.AZURE_SPEECH_VOICE_US || 'en-US-JennyNeural',
  'es-ES': 'es-ES-ElviraNeural',
  'fr-FR': 'fr-FR-DeniseNeural',
  'de-DE': 'de-DE-KatjaNeural',
  'it-IT': 'it-IT-ElsaNeural',
};
const xmlEscape = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

async function synthesize(parts) {
  const clean = (Array.isArray(parts) ? parts : [])
    .filter((p) => p && typeof p.t === 'string' && p.t.trim() && VOICES[p.lang])
    .slice(0, 20);
  if (!clean.length || clean.reduce((n, p) => n + p.t.length, 0) > 2500) throw Object.assign(new Error('Nothing to speak, or text too long.'), { status: 400 });
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${clean[0].lang}">`
    + clean.map((p) => `<voice name="${VOICES[p.lang]}">${xmlEscape(p.t)}</voice>`).join('')
    + '</speak>';
  const res = await fetch(SPEECH_URL, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'socrates-tutor',
    },
    body: ssml,
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw Object.assign(new Error(`Speech HTTP ${res.status} ${(await res.text()).slice(0, 200)}`), { status: 502 });
  return Buffer.from(await res.arrayBuffer());
}

async function upload(req, name) {
  const buf = await readRaw(req, 30 * 1024 * 1024);
  if (buf.subarray(0, 5).toString('latin1') !== '%PDF-') throw Object.assign(new Error('That file is not a PDF.'), { status: 400 });
  let result;
  try {
    result = await extractPdf(buf);
  } catch (e) {
    console.log(`PDF extraction failed: ${e.message}`);
    throw Object.assign(new Error('Could not read that PDF (it may be damaged or password-protected).'), { status: 422 });
  }
  const total = result.pages.reduce((n, p) => n + p.length, 0);
  if (total < 50) throw Object.assign(new Error('This PDF has no selectable text (it looks scanned). Upload photos of the pages as images instead.'), { status: 422 });
  if (docs.size >= MAX_DOCS) docs.delete(docs.keys().next().value);
  const id = crypto.randomUUID();
  docs.set(id, { name: name.slice(0, 120), pages: result.pages, chunks: chunkPages(result.pages) });
  return { docId: id, name: name.slice(0, 120), pages: result.numPages, chars: total, truncated: result.numPages > 800 };
}

function readRaw(req, limit = 100 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('File too large.'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const readBody = async (req, limit) => (await readRaw(req, limit)).toString('utf8');

function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

// 'off' (no credentials) | 'checking' | 'ok' | 'error'. A failure never removes credentials, so it can be retried.
let STATUS = configured() ? 'checking' : 'off';
let LAST_ERROR = '';

function configInfo() {
  return { llm: configured(), status: STATUS, error: LAST_ERROR, model: configured() ? MODEL : null, provider: PROVIDER || null, tts: TTS_ENABLED };
}

async function probe() {
  STATUS = 'checking';
  console.log(`Checking ${PROVIDER} ${MODEL} (can take up to a minute)...`);
  const t0 = Date.now();
  const secs = () => ((Date.now() - t0) / 1000).toFixed(1);
  try {
    const data = await llm([{ role: 'user', content: 'Say ok' }], { json: false });
    if (!data.choices?.[0]) throw new Error('no choices in response');
    STATUS = 'ok';
    LAST_ERROR = '';
    console.log(`Mode: live LLM (${PROVIDER} ${MODEL}), first reply in ${secs()}s`);
  } catch (e) {
    STATUS = 'error';
    LAST_ERROR = e.message;
    console.log(`LLM check failed after ${secs()}s (${PROVIDER} ${MODEL}): ${e.message}. Using the offline question bank until a retry succeeds.`);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/config' && req.method === 'GET') {
    return json(res, 200, configInfo());
  }

  if (url.pathname === '/api/recheck' && req.method === 'POST') {
    if (!configured()) return json(res, 503, { error: 'LLM not configured' });
    await probe();
    return json(res, 200, configInfo());
  }

  if (url.pathname === '/api/tts' && req.method === 'POST') {
    if (!TTS_ENABLED) return json(res, 503, { error: 'Cloud voice not configured' });
    try {
      const { parts } = JSON.parse(await readBody(req, 64 * 1024));
      const audio = await synthesize(parts);
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': audio.length, 'Cache-Control': 'no-store' });
      return res.end(audio);
    } catch (e) {
      console.log(`Cloud voice failed: ${e.message}`);
      return json(res, e.status || 502, { error: e.message });
    }
  }

  if (url.pathname === '/api/upload' && req.method === 'POST') {
    try {
      return json(res, 200, await upload(req, url.searchParams.get('name') || 'document.pdf'));
    } catch (e) {
      return json(res, e.status || 500, { error: e.message });
    }
  }

  if (url.pathname === '/api/chat' && req.method === 'POST') {
    if (!configured()) return json(res, 503, { error: 'LLM not configured' });
    try {
      const body = JSON.parse(await readBody(req, 3 * 1024 * 1024));
      const reply = await chat(body);
      STATUS = 'ok';
      LAST_ERROR = '';
      return json(res, 200, reply);
    } catch (e) {
      STATUS = 'error';
      LAST_ERROR = e.message;
      return json(res, 502, { error: e.message });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'method not allowed' });

  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    return json(res, 400, { error: 'bad request' });
  }
  const isHome = rel === '/';
  if (isHome) rel = prefersMarkdown(req.headers.accept) ? '/index.md' : '/index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) return json(res, 403, { error: 'forbidden' });
  fs.readFile(file, (err, buf) => {
    if (err) return json(res, 404, { error: 'not found' });
    const ext = path.extname(file);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (isHome) {
      headers.Vary = 'Accept';
      headers.Link = HOME_LINKS;
    }
    res.writeHead(200, headers);
    res.end(FILLED.has(ext) ? fillPlaceholders(buf.toString('utf8')) : buf);
  });
});

server.listen(PORT, () => {
  console.log(`Tutor running at http://localhost:${PORT}`);
  console.log(TTS_ENABLED ? `Voice: Azure AI Speech (${VOICES['en-GB']} / ${VOICES['en-US']})` : 'Voice: browser voices (set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION for neural voices)');
  if (!configured()) return console.log('Mode: offline question bank (no LLM credentials found)');
  probe();
});
