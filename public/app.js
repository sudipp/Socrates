(() => {
  const { SUBJECTS } = window.Tutor;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- tiny helpers ---------- */
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k === 'style') el.setAttribute('style', v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null) el.append(kid);
    return el;
  };
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('socrates.' + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem('socrates.' + k, JSON.stringify(v)),
  };
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 3500);
  }

  let user = store.get('user', null);
  let progress = store.get('progress', {});
  let history = store.get('history', []);
  let config = { llm: false, model: null };
  let S = null; // active session

  const views = ['signin', 'home', 'session'];
  function show(name) {
    views.forEach((v) => $('#view-' + v).classList.toggle('hidden', v !== name));
    if (name === 'session') requestAnimationFrame(resizePad);
  }

  /* ---------- sign in ---------- */
  $('#signin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    user = { name: $('#si-name').value.trim(), email: $('#si-email').value.trim() };
    store.set('user', user);
    renderHome();
  });
  $('#signout').addEventListener('click', () => {
    localStorage.removeItem('socrates.user');
    user = null;
    show('signin');
  });

  async function recheckLLM() {
    toast('Checking the live AI… this can take up to a minute.');
    try {
      config = await (await fetch('/api/recheck', { method: 'POST' })).json();
      toast(config.status === 'ok' ? 'Live AI is working.' : `Still unavailable: ${config.error || 'no response'}`);
    } catch {
      toast('Could not reach the server.');
    }
    if (user && !S) renderHome();
  }
  $('#mode-badge').addEventListener('click', () => { if (config.llm && config.status === 'error') recheckLLM(); });

  /* ---------- home ---------- */
  const LANG_NAMES = { 'en-US': 'English', 'es-ES': 'Español', 'fr-FR': 'Français', 'de-DE': 'Deutsch', 'it-IT': 'Italiano' };
  let activeCat = 'All';

  function renderSubjects() {
    const q = $('#search').value.trim().toLowerCase();
    const cats = ['All', ...new Set(SUBJECTS.map((s) => s.cat))];
    $('#cats').replaceChildren(...cats.map((c) =>
      h('button', { type: 'button', class: 'chip' + (c === activeCat ? ' on' : ''), onclick: () => { activeCat = c; renderSubjects(); } }, c)));

    const list = SUBJECTS.filter((sub) => {
      if (activeCat !== 'All' && sub.cat !== activeCat) return false;
      if (!q) return true;
      return sub.name.toLowerCase().includes(q) || sub.skills.some((sk) => sk.name.toLowerCase().includes(q));
    });
    $('#no-results').classList.toggle('hidden', list.length > 0);
    $('#subjects').replaceChildren(...list.map((sub) =>
      h('div', { class: 'subject', style: `--c:${sub.color}` },
        h('h3', {}, h('span', { class: 'ic' }, sub.icon), sub.name),
        ...sub.skills.map((sk) => {
          const m = progress[`${sub.id}/${sk.id}`]?.mastery || 0;
          return h('button', { class: 'skill', onclick: () => startSession(sub, sk) },
            h('div', { class: 'nm' }, h('span', {}, sk.name), h('span', { class: 'muted' }, `${m}%`)),
            h('div', { class: 'bar' }, h('i', { style: `width:${m}%` })));
        }))));
  }
  $('#search').addEventListener('input', renderSubjects);

  $('#custom-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!config.llm) return toast('Custom topics need the live AI tutor. Run the server with a GitHub login (gh auth login) or an API key.');
    const topic = $('#custom-topic').value.trim();
    const subject = $('#custom-subject').value;
    const sub = { id: 'custom', name: subject, icon: '★', color: '#4f46e5', micLang: { Spanish: 'es-ES', French: 'fr-FR', German: 'de-DE', Italian: 'it-IT' }[subject] || 'en-US', skills: [] };
    startSession(sub, { id: topic.toLowerCase().replace(/\W+/g, '-').slice(0, 40), name: topic, problems: [] });
  });

  function renderHome() {
    $('#hello').textContent = `Hi, ${user.name}`;
    const badge = $('#mode-badge');
    const down = config.llm && config.status === 'error';
    badge.textContent = !config.llm ? 'Offline question bank'
      : down ? 'Live AI unavailable — click to retry'
      : config.status === 'checking' ? 'Checking live AI…'
      : `Live AI · ${config.provider} · ${config.model}`;
    badge.classList.toggle('off', !config.llm || down);
    badge.classList.toggle('retry', down);
    badge.title = down ? `Last error: ${config.error}` : '';
    $('#custom-note').textContent = config.llm ? '' : 'Requires the live AI tutor (gh login or API key).';
    $('#custom-subject').replaceChildren(...['General', ...SUBJECTS.map((s) => s.name)].map((n) => h('option', {}, n)));

    const langs = [...new Set(SUBJECTS.map((s) => s.micLang))];
    $('#mic-lang').replaceChildren(...langs.map((l) => h('option', { value: l }, `Mic: ${LANG_NAMES[l] || l}`)));
    renderSubjects();

    const hist = $('#history');
    if (!history.length) hist.replaceChildren(h('p', { class: 'muted' }, 'No sessions yet — pick a skill above to begin.'));
    else hist.replaceChildren(...history.slice(0, 8).map((x) =>
      h('div', { class: 'hist' },
        h('b', {}, `${x.subject} · ${x.skill}`),
        h('span', { class: 'muted' }, `${new Date(x.ts).toLocaleString()} — ${x.correct} correct, ${x.missed} missed, ${x.hints} hints · mastery ${x.mastery}%`))));
    show('home');
  }

  /* ---------- voice out ---------- */
  const synth = window.speechSynthesis;
  let speakToken = 0;

  const speakable = (t) =>
    t.replace(/\^2|²/g, ' squared').replace(/[−–]/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ')
      .replace(/=/g, ' equals ').replace(/→/g, ' yields ').replace(/___/g, ' blank ').replace(/\s+/g, ' ').trim();

  function segments(text) {
    const english = $('#accent').value;
    const target = S?.subject.micLang;
    if (!target || target === 'en-US') return [{ t: text, lang: english }];
    return text.split(/("[^"]+"|“[^”]+”|«[^»]+»)/).filter(Boolean).map((p) =>
      /^["“«]/.test(p) ? { t: p.slice(1, -1), lang: target } : { t: p, lang: english });
  }

  let currentAudio = null;
  let cloudVoiceFailed = false;
  const speed = () => parseFloat($('#speed').value) || 1;

  function stopSpeaking() {
    speakToken++;
    synth?.cancel();
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
  }

  // Prefer natural/neural voices (e.g. Edge's "Online (Natural)" ones), then well-known good ones, then any match.
  const normLang = (l) => l.replace('_', '-');
  function pickVoice(lang, voices) {
    const exact = voices.filter((v) => normLang(v.lang) === lang);
    const pool = exact.length ? exact : voices.filter((v) => normLang(v.lang).startsWith(lang.slice(0, 2)));
    const rank = (v) => (/natural|online/i.test(v.name) ? 0 : /google|sonia|libby|ryan|hazel|george|daniel|samantha/i.test(v.name) ? 1 : 2);
    return [...pool].sort((a, b) => rank(a) - rank(b))[0] || null;
  }

  // Cloud neural voice (Azure AI Speech) when the server has it; otherwise the browser's own voices.
  async function speakCloud(parts, token, onDone) {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parts: parts.map((p) => ({ t: speakable(p.t), lang: p.lang })) }),
    });
    if (!res.ok) throw new Error('tts ' + res.status);
    const url = URL.createObjectURL(await res.blob());
    if (token !== speakToken) return URL.revokeObjectURL(url); // interrupted while loading
    const audio = new Audio(url);
    audio.playbackRate = speed();
    currentAudio = audio;
    const finish = () => {
      URL.revokeObjectURL(url);
      if (currentAudio === audio) currentAudio = null;
      if (token === speakToken) onDone?.();
    };
    audio.onended = finish;
    audio.onerror = finish;
    await audio.play();
  }

  function speakBrowser(parts, token, onDone) {
    const voices = synth.getVoices();
    let i = 0;
    const next = () => {
      if (token !== speakToken) return;
      if (i >= parts.length) return onDone?.();
      const { t, lang } = parts[i++];
      const u = new SpeechSynthesisUtterance(speakable(t));
      u.lang = lang;
      u.rate = speed();
      u.voice = pickVoice(lang, voices);
      u.onend = next;
      u.onerror = next;
      synth.speak(u);
    };
    next();
  }

  function speak(text, onDone) {
    stopSpeaking();
    if (!$('#voice-on').checked) return onDone?.();
    const token = ++speakToken;
    const parts = segments(text);
    if (config.tts && !cloudVoiceFailed) {
      speakCloud(parts, token, onDone).catch((e) => {
        if (token !== speakToken) return;
        if (e?.name === 'NotAllowedError') { toast('Your browser blocked audio. Click anywhere on the page, then try again.'); return onDone?.(); }
        cloudVoiceFailed = true;
        toast('Cloud voice unavailable, using your browser voice instead.');
        if (synth) speakBrowser(parts, token, onDone); else onDone?.();
      });
    } else if (synth) {
      speakBrowser(parts, token, onDone);
    } else {
      onDone?.();
    }
  }

  $('#speed').value = store.get('speed', '1.15');
  $('#speed').addEventListener('change', (e) => {
    store.set('speed', e.target.value);
    if (currentAudio) currentAudio.playbackRate = speed();
    speak('This is how fast I will speak.');
  });

  $('#accent').value = store.get('accent', 'en-GB');
  $('#accent').addEventListener('change', (e) => {
    store.set('accent', e.target.value);
    const lang = e.target.value;
    const cloud = config.tts && !cloudVoiceFailed;
    const have = synth && pickVoice(lang, synth.getVoices());
    if (!cloud && have && normLang(have.lang) !== lang) toast(`No ${lang === 'en-GB' ? 'British' : 'American'} voice is installed on this device, so a similar one is used.`);
    speak(lang === 'en-GB' ? "Hello, I'm your tutor. Shall we begin?" : "Hi, I'm your tutor. Ready to get started?");
  });

  /* ---------- voice in ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;

  function setListening(on) {
    $('#mic').classList.toggle('on', on);
    $('#listening').classList.toggle('hidden', !on);
  }

  function startListening() {
    if (!SR) return toast('Voice input is not supported in this browser. Try Chrome or Edge, or type instead.');
    if (rec) return;
    stopSpeaking(); // the learner can interrupt the tutor at any time
    const r = new SR();
    rec = r;
    r.lang = $('#mic-lang').value === 'en-US' ? $('#accent').value : $('#mic-lang').value;
    r.interimResults = true;
    r.continuous = false;
    let finalText = '';
    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      $('#chat-input').value = (finalText + interim).trim();
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Microphone permission was denied.');
      else if (e.error !== 'no-speech' && e.error !== 'aborted') toast('Mic error: ' + e.error);
    };
    r.onend = () => {
      rec = null;
      setListening(false);
      const t = finalText.trim();
      if (t) {
        $('#chat-input').value = '';
        submit(t);
      }
    };
    try { r.start(); setListening(true); } catch { rec = null; }
  }

  function stopListening() {
    if (rec) rec.stop();
  }

  $('#mic').addEventListener('click', () => (rec ? stopListening() : startListening()));
  $('#voice-on').addEventListener('change', (e) => { if (!e.target.checked) stopSpeaking(); });

  /* ---------- session ---------- */
  function startSession(subject, skill) {
    const key = `${subject.id}/${skill.id}`;
    S = {
      subject, skill, key,
      engine: window.Tutor.createSession(subject, skill, user.name),
      engineStarted: false,
      messages: [],
      stats: { correct: 0, incorrect: 0, hints: 0, revealed: 0, turns: 0 },
      busy: false,
      llmFailed: false,
      docId: null,
      docName: '',
      pendingImages: [],
      noImage: false,
    };
    $('#s-icon').textContent = subject.icon;
    $('#s-title').textContent = `${subject.name}: ${skill.name}`;
    $('#mic-lang').value = subject.micLang;
    $('#log').replaceChildren();
    setBoard([]);
    clearPad();
    $('#retry-llm').classList.add('hidden');
    // Reading drawings, photos and PDFs needs the live AI tutor.
    $('#attach').classList.toggle('hidden', !config.llm);
    $('#share-wrap').classList.toggle('hidden', !config.llm);
    $('#share-drawing').disabled = false;
    $('#pad-hint').textContent = config.llm ? 'Work out your thinking here, then send a message.' : 'Work out your thinking here (only you can see it).';
    renderAttachments();
    show('session');
    respond('[session start]');
  }

  $('#retry-llm').addEventListener('click', () => {
    if (!S || S.busy) return;
    S.llmFailed = false;
    $('#retry-llm').classList.add('hidden');
    if (S.skill.problems.length) return toast('The live tutor will be tried again on your next message.');
    // Custom topics have no offline fallback, so redo the turn that failed.
    S.messages.pop();
    const text = S.messages.pop()?.content;
    $('#log').querySelector('.msg.tutor:last-child')?.remove();
    if (text) respond(text);
  });

  function addMessage(role, text, cls = '', images = []) {
    const m = h('div', { class: `msg ${role} ${cls}` }, text, ...images.map((src) => h('img', { src, alt: 'Attached image' })));
    $('#log').append(m);
    $('#log').scrollTop = $('#log').scrollHeight;
    return m;
  }

  /* ---------- attachments: photos and PDFs (live AI only) ---------- */
  function renderAttachments() {
    const box = $('#attachments');
    const chips = [];
    if (S?.docId) {
      chips.push(h('div', { class: 'att' }, `📄 ${S.docName}`, h('button', { type: 'button', title: 'Remove document', onclick: () => { S.docId = null; S.docName = ''; renderAttachments(); } }, '×')));
    }
    (S?.pendingImages || []).forEach((src, i) => {
      chips.push(h('div', { class: 'att' }, h('img', { src, alt: '' }), 'Photo', h('button', { type: 'button', title: 'Remove photo', onclick: () => { S.pendingImages.splice(i, 1); renderAttachments(); } }, '×')));
    });
    box.replaceChildren(...chips);
    box.classList.toggle('hidden', !chips.length);
  }

  async function fileToJpeg(file, max = 1280) {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  }

  async function uploadPdf(file) {
    toast(`Reading ${file.name}…`);
    const r = await fetch('/api/upload?name=' + encodeURIComponent(file.name), { method: 'POST', body: file });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Upload failed');
    return d;
  }

  $('#attach').addEventListener('click', () => $('#file-input').click());
  $('#file-input').addEventListener('change', async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!S) return;
    const session = S;
    for (const f of files) {
      try {
        if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
          const d = await uploadPdf(f);
          if (S !== session) return;
          S.docId = d.docId;
          S.docName = d.name;
          renderAttachments();
          toast(`Loaded ${d.name}: ${d.pages} pages${d.truncated ? ' (first 800 used)' : ''}.`);
          submit(`I uploaded "${d.name}". Please start by asking me a question about it.`);
        } else if (f.type.startsWith('image/')) {
          if (S.pendingImages.length >= 2) { toast('You can attach up to 2 photos per message.'); continue; }
          S.pendingImages.push(await fileToJpeg(f));
          renderAttachments();
        } else {
          toast(`${f.name}: only images and PDFs are supported.`);
        }
      } catch (err) {
        toast(f.type.startsWith('image/') ? `Could not read ${f.name} (try a JPG or PNG).` : err.message);
      }
    }
  });

  function setBoard(lines) {
    const n = $('#notes');
    if (!lines.length) {
      if (!n.children.length || !n.querySelector('.line')) n.replaceChildren(h('span', { class: 'empty' }, 'The tutor will write problems and steps here.'));
      return;
    }
    n.replaceChildren(...lines.map((l) => h('div', { class: 'line' }, l)));
  }

  async function callLLM(images = []) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: S.subject.name,
        skill: S.skill.name,
        name: user.name,
        mastery: progress[S.key]?.mastery || 0,
        messages: S.messages,
        images,
        docId: S.docId,
        lesson: window.Tutor.LESSONS[S.key]?.say,
      }),
    });
    if (!res.ok) throw new Error('LLM ' + res.status);
    const r = await res.json();
    if (!r.say) throw new Error('empty reply');
    if (r.imageIgnored) {
      S.noImage = true;
      $('#share-drawing').checked = false;
      $('#share-drawing').disabled = true;
      toast('This AI model cannot read images, so your drawing and photos were ignored. Describe your work in words instead.');
    }
    const events = r.mastery === 'correct' ? [{ type: 'correct', hinted: false }] : r.mastery === 'incorrect' ? [{ type: 'incorrect' }] : [];
    return { say: r.say, board: r.board || [], events };
  }

  function applyEvents(events) {
    const p = (progress[S.key] ||= { correct: 0, wrong: 0, hints: 0, mastery: 0 });
    for (const ev of events) {
      if (ev.type === 'correct') { S.stats.correct++; p.correct++; p.mastery = Math.min(100, p.mastery + (ev.hinted ? 10 : 18)); }
      else if (ev.type === 'incorrect') { S.stats.incorrect++; p.wrong++; p.mastery = Math.max(0, p.mastery - 3); }
      else if (ev.type === 'hint') { S.stats.hints++; p.hints++; }
      else if (ev.type === 'reveal') { S.stats.revealed++; p.wrong++; p.mastery = Math.max(0, p.mastery - 5); }
    }
    store.set('progress', progress);
  }

  async function respond(text, images = []) {
    const mySession = S;
    S.busy = true;
    const typing = addMessage('tutor', 'Thinking…', 'typing');
    S.messages.push({ role: 'user', content: text });

    let reply = null;
    if (config.llm && !S.llmFailed) {
      try { reply = await callLLM(images); }
      catch {
        S.llmFailed = true;
        $('#retry-llm').classList.remove('hidden');
        toast('Live tutor unavailable. Using the built-in question bank. Tap "Retry live AI" to try again.');
      }
    }
    if (S !== mySession) return; // session ended while waiting
    if (!reply && !S.skill.problems.length) {
      reply = { say: 'The live tutor is unavailable right now, and custom topics need it. Tap "Retry live AI" below to try again.', board: [], events: [] };
    }
    if (!reply) {
      if (!S.engineStarted) { S.engineStarted = true; reply = window.Tutor.start(S.engine); }
      else reply = window.Tutor.turn(S.engine, text);
    }

    typing.remove();
    S.messages.push({ role: 'assistant', content: reply.say });
    addMessage('tutor', reply.say);
    if (reply.board?.length) setBoard(reply.board);
    applyEvents(reply.events || []);
    S.busy = false;
    speak(reply.say, () => {
      if (S === mySession && $('#hands-free').checked && !S.busy) startListening();
    });
  }

  function submit(text) {
    text = text.trim();
    if (!S) return;
    if (S.busy) return toast('One moment, the tutor is thinking.');
    const live = config.llm && !S.llmFailed && !S.noImage;
    const shareDrawing = live && $('#share-drawing').checked && hasInk && inkVersion !== inkSent;
    if (!text && (shareDrawing || S.pendingImages.length)) text = 'Here is my work.';
    if (!text) return;

    // Only images the live tutor can read are sent; the drawing goes once per change.
    const images = live ? [...S.pendingImages] : [];
    if (shareDrawing) {
      images.push(snapshotPad());
      inkSent = inkVersion;
    }
    S.pendingImages = [];
    renderAttachments();

    stopSpeaking();
    S.stats.turns++;
    addMessage('me', text, '', images);
    respond(text, images);
  }

  $('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#chat-input');
    const t = input.value;
    input.value = '';
    stopListening();
    submit(t);
  });
  $('.quick').addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]')?.dataset.q;
    if (q) submit(q);
  });

  $('#end').addEventListener('click', () => {
    stopSpeaking();
    stopListening();
    const s = S;
    S = null;
    const mastery = progress[s.key]?.mastery || 0;
    const { correct, incorrect, hints, revealed, turns } = s.stats;
    if (turns > 0) {
      history.unshift({ ts: Date.now(), subject: s.subject.name, skill: s.skill.name, correct, missed: incorrect + revealed, hints, mastery });
      history = history.slice(0, 30);
      store.set('history', history);
    }
    const note = turns === 0 ? 'You ended the session before answering anything. Come back any time.'
      : mastery >= 70 ? 'Strong command of this skill. Try the next one!'
      : correct > 0 ? 'Good progress. A bit more practice will lock it in.'
      : 'Tough start, and that is how learning works. Try again and lean on the hints.';
    $('#summary-body').replaceChildren(
      h('p', { class: 'muted' }, `${s.subject.name} · ${s.skill.name}`),
      h('div', { class: 'stat' },
        h('div', {}, h('b', {}, String(correct)), 'correct'),
        h('div', {}, h('b', {}, String(incorrect + revealed)), 'missed'),
        h('div', {}, h('b', {}, String(hints)), 'hints')),
      h('div', { style: `--c:${s.subject.color}` }, h('div', { class: 'bar' }, h('i', { style: `width:${mastery}%` })), h('p', { class: 'tiny muted' }, `Skill mastery: ${mastery}%`)),
      h('p', {}, note));
    $('#summary').showModal();
  });
  $('#summary').addEventListener('close', renderHome);

  /* ---------- whiteboard ---------- */
  const pad = $('#pad');
  const ctx = pad.getContext('2d');
  let color = '#1e293b', erasing = false, drawing = false, last = null;
  // inkVersion bumps on every stroke or clear; inkSent is the version the tutor has already seen.
  let hasInk = false, inkVersion = 0, inkSent = 0;

  function resizePad() {
    const r = pad.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(r.width * dpr), hgt = Math.round(r.height * dpr);
    if (pad.width === w && pad.height === hgt) return;
    const snap = document.createElement('canvas');
    snap.width = pad.width;
    snap.height = pad.height;
    snap.getContext('2d').drawImage(pad, 0, 0);
    pad.width = w;
    pad.height = hgt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(snap, 0, 0, snap.width / dpr, snap.height / dpr);
  }
  new ResizeObserver(resizePad).observe(pad);

  const clearPad = () => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, pad.width, pad.height); ctx.restore();
    hasInk = false;
    inkVersion++;
  };

  function snapshotPad() {
    const s = Math.min(1, 900 / pad.width);
    const c = document.createElement('canvas');
    c.width = Math.round(pad.width * s);
    c.height = Math.round(pad.height * s);
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(pad, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.75);
  }
  const pt = (e) => { const r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  pad.addEventListener('pointerdown', (e) => { drawing = true; last = pt(e); pad.setPointerCapture(e.pointerId); });
  pad.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pt(e);
    ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.lineWidth = erasing ? 20 : 3;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
  });
  ['pointerup', 'pointercancel'].forEach((ev) => pad.addEventListener(ev, () => {
    if (drawing) {
      inkVersion++;
      if (!erasing) hasInk = true;
    }
    drawing = false;
  }));

  document.querySelectorAll('.swatch').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    color = b.dataset.color;
    erasing = false;
    $('#eraser').classList.remove('primary');
  }));
  $('#eraser').addEventListener('click', (e) => { erasing = !erasing; e.currentTarget.classList.toggle('primary', erasing); });
  $('#clear').addEventListener('click', clearPad);

  /* ---------- boot ---------- */
  synth?.getVoices();
  fetch('/api/config').then((r) => r.json()).then((c) => { config = c; }).catch(() => {}).finally(() => {
    if (user) renderHome(); else show('signin');
  });
})();
