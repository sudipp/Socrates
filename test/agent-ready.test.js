// Starts the real server and checks the agent-readiness files, headers and homepage markup.
const assert = require('assert');
const { spawn } = require('child_process');
const path = require('path');

const PORT = 3410;
const SITE = 'https://example.test';
const B = `http://localhost:${PORT}`;

const srv = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, '..'),
  // Clean env so no real LLM or speech credentials are picked up.
  env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, PORT: String(PORT), TUTOR_LLM: 'off', SITE_URL: SITE },
});

const get = (p, headers = {}, method = 'GET') => fetch(B + p, { method, headers });
const text = async (p, headers) => { const r = await get(p, headers); return { r, body: await r.text() }; };

async function run() {
  // robots.txt: present, allows crawling, declares sitemap and content signals
  let { r, body } = await text('/robots.txt');
  assert.strictEqual(r.status, 200);
  assert(/text\/plain/.test(r.headers.get('content-type')));
  assert(new RegExp(`^Sitemap: ${SITE}/sitemap\\.xml$`, 'm').test(body), 'robots.txt Sitemap line');
  assert(/^Content-Signal: \w[\w-]*=(yes|no)(, \w[\w-]*=(yes|no))*$/m.test(body), 'robots.txt Content-Signal line');
  assert(!/^Disallow:\s*\/\s*$/m.test(body), 'robots.txt must not block /');

  // sitemap: valid urlset, live origin, fresh lastmod, no leftover placeholders
  ({ r, body } = await text('/sitemap.xml'));
  assert.strictEqual(r.status, 200);
  assert(/xml/.test(r.headers.get('content-type')) && /<urlset[\s>]/.test(body));
  assert(body.includes(`<loc>${SITE}/</loc>`) && !body.includes('__'));
  const lastmod = body.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)[1];
  assert((Date.now() - Date.parse(lastmod)) / 864e5 <= 180, 'lastmod within 180 days');

  // llms.txt: Markdown, a heading and an absolute link
  ({ r, body } = await text('/llms.txt'));
  assert.strictEqual(r.status, 200);
  assert(!/<html/i.test(body.slice(0, 200)) && /^# \S/.test(body) && new RegExp(`\\]\\(${SITE}/`).test(body));

  // homepage HTML: head tags, one h1, valid JSON-LD with an Organization and 3+ types, Link header
  ({ r, body } = await text('/', { Accept: 'text/html,application/xhtml+xml,*/*;q=0.8' }));
  assert(/text\/html/.test(r.headers.get('content-type')) && /Accept/i.test(r.headers.get('vary')));
  assert(/<title>[^<]+<\/title>/.test(body));
  assert(/<meta name="description" content="[^"]{20,}"/.test(body));
  assert(body.includes(`<link rel="canonical" href="${SITE}/"`));
  assert.strictEqual((body.match(/<h1[ >]/g) || []).length, 1);
  assert(!body.includes('__SITE_URL__'));
  assert(/rel="alternate"; type="text\/plain"/.test(r.headers.get('link')));
  const blocks = [...body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const nodes = blocks.flatMap((b) => b['@graph'] || b);
  const org = nodes.find((n) => n['@type'] === 'Organization');
  assert(org && org.name && org.url === `${SITE}/`, 'Organization node');
  assert(new Set(nodes.map((n) => n['@type'])).size >= 3, 'at least 3 schema types');

  // Markdown negotiation: agents get Markdown, browsers and plain curl keep getting HTML
  ({ r, body } = await text('/', { Accept: 'text/markdown, text/plain;q=0.5' }));
  assert(/text\/markdown/.test(r.headers.get('content-type')) && /^# Socrates/.test(body));
  assert(/Accept/i.test(r.headers.get('vary')) && r.headers.get('link'));
  assert(/text\/html/.test((await get('/')).headers.get('content-type')));
  assert(/text\/html/.test((await get('/', { Accept: 'text/html, text/markdown;q=0.1' })).headers.get('content-type')));

  // headers via HEAD, real 404s, malformed URLs don't crash the server
  assert.strictEqual((await get('/', {}, 'HEAD')).status, 200);
  assert.strictEqual((await get('/__agent-readiness-probe-0123456789ab')).status, 404);
  assert.strictEqual((await get('/%E0%A4%A')).status, 400);
  assert.strictEqual((await get('/robots.txt')).status, 200);
}

let ready = false;
srv.stdout.on('data', (d) => {
  if (ready || !/Mode:/.test(d)) return;
  ready = true;
  run().then(() => console.log('agent-readiness tests passed'), (e) => { console.error(e); process.exitCode = 1; }).finally(() => srv.kill());
});
srv.on('error', (e) => { console.error(e); process.exit(1); });
setTimeout(() => { if (!ready) { console.error('server did not start'); srv.kill(); process.exit(1); } }, 15000).unref();
