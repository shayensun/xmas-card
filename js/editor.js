// Card maker: a 6-level, game-like flow. Each level unlocks the next one.
import {
  defaultCard, normalizeCard, encodeCard, uid, PAGE_W, PAGE_H, PALETTES, TEMPLATES, SHAPES, ROLE_FONT,
  TEXT_COLORS, ENV_COLORS, SEAL_COLORS, EMBLEMS,
} from './data.js';
import { STICKERS, stickerSVG, POP_FRIENDLY } from './stickers.js';
import { loadStickers, ensureFonts, renderPage, getBackground, itemSize, inkFor, shapeOutline, shapePath, renderSceneBg } from './render2d.js';
import { CardScene } from './scene3d.js';
import { musicBox } from './music.js';
import { bindSceneInput, charmHandler, tapHandler, autoFxHandler, bindPaperSounds, mountCharms, escapeHTML } from './viewer.js';
import { recordCard, recordingSupported } from './recorder.js';
import { icon } from './icons.js';

const DRAFT_KEY = 'holiday-card-draft-v2';
const M = 130; // empty margin around the page so handles & toolbar never get cut off
const svgURL = id => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stickerSVG(id));
const DECOR = Object.keys(STICKERS).filter(k => k !== 'bulb');

const STEPS = [
  { key: 'env', icon: 'envelope', name: 'Envelope', view: '3d',
    tip: 'Level 1 — pick an envelope! Tap the wax seal on the right to try it out.',
    need: c => c.env.to.trim().length > 0, needMsg: 'Write who the card is for' },
  { key: 'shape', icon: 'shape', name: 'Shape', view: 'pv',
    tip: 'Level 2 — pick a card shape, a pattern and colors.',
    need: () => true },
  { key: 'cover', icon: 'cover', name: 'Cover', view: 'edit', page: 'cover',
    tip: 'Level 3 — give the cover a title, then add stickers. Drag them around, ⤡ to resize, ↻ to rotate.',
    need: c => roleText(c, 'cover', 'title').trim().length > 0, needMsg: 'Add a cover title' },
  { key: 'inside', icon: 'message', name: 'Message', view: 'edit', page: 'back',
    tip: 'Level 4 — write your message on the inside of the card.',
    need: c => roleText(c, 'back', 'msg').trim().length > 0, needMsg: 'Write your message' },
  { key: 'pop', icon: 'pop', name: 'Pop-ups', view: 'edit', page: 'floor',
    tip: 'Level 5 — place pop-ups on the base. They spring up when the card opens! Higher up = further back.',
    need: c => c.pages.floor.some(i => i.k === 'st' && i.pop), needMsg: 'Add at least one pop-up' },
  { key: 'done', icon: 'send', name: 'Send', view: '3d',
    tip: 'You did it! Tap the seal, then tap the card to open it — just like your friend will. Then share the link or export a video.',
    need: () => true },
];
function roleText(card, page, role) { const it = card.pages[page].find(i => i.k === 'tx' && i.role === role); return it ? it.tx : ''; }

export async function startEditor(app) {
  await loadStickers();
  const saved = loadDraft();
  let card = saved?.card || defaultCard();
  let step = saved?.step || 0, maxStep = saved?.maxStep || 0, selId = null, pvView = 'cover';

  app.innerHTML = `
  <div class="wiz">
    <header class="top">
      <div class="brand">${icon('holiday', 'brand-ico')}<b>Holiday Card Workshop</b></div>
      <ol class="levels" id="levels"></ol>
      <button class="btn ghost small" data-act="new" title="Start a new card">↺ Start over</button>
    </header>
    <main class="main" id="main">
      <aside class="panel">
        <div class="mascot"><div class="m-face">${icon('snowman')}</div><div class="bubble" id="tip"></div></div>
        <div class="pbody" id="pbody"></div>
      </aside>
      <section class="stage">
        <div class="v3d" id="v3d"><canvas></canvas><div class="v-hint" id="vhint"></div></div>
        <div class="v2d" id="v2d">
          <div class="frame" id="frame"><canvas id="cv" width="${PAGE_W + 2 * M}" height="${PAGE_H + 2 * M}"></canvas><div class="itembar" id="itembar"></div></div>
          <div class="fold-note" id="foldNote"></div>
        </div>
        <div class="vpv" id="vpv"><canvas></canvas>
          <div class="badge">Live 3D · drag to turn</div>
        </div>
      </section>
    </main>
    <footer class="nav">
      <button class="btn" id="back">← Back</button>
      <div class="req" id="req"></div>
      <button class="btn primary big" id="next">Next →</button>
    </footer>
  </div>`;
  const $ = s => app.querySelector(s);
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const pageCanvas = document.createElement('canvas'); pageCanvas.width = PAGE_W; pageCanvas.height = PAGE_H;
  await ensureFonts(card);

  // ---------- 3D scenes ----------
  const pv = new CardScene($('#vpv canvas'), { mode: 'preview', fx: { lights: true, snow: true, sparkle: true } });
  pv.onCharm = charmHandler(); pv.onTap = tapHandler();
  bindSceneInput(pv, $('#vpv'));
  await pv.setCard(card);
  let vs = null; // viewer scene (envelope / final)
  async function viewer() {
    if (!vs) {
      vs = new CardScene($('#v3d canvas'), { mode: 'viewer', demoEnvelope: true });
      vs.onCharm = (id, on) => { charmHandler()(id, on); $('#vhint').classList.add('gone'); };
      vs.onTap = tapHandler(); bindPaperSounds(vs);
      vs.onAutoFx = () => { if (STEPS[step].key === 'done') autoFxHandler()(); const h = $('#vhint'); h.textContent = '✨ Tap the characters · pull a charm to switch it off/on'; h.classList.remove('gone'); };
      vs.onHold = () => { const h = $('#vhint'); h.textContent = '💌 Tap the card to open it'; h.classList.remove('gone'); };
      bindSceneInput(vs, $('#v3d'), {
        onStart: () => { musicBox.ensure(); vs.play(); $('#vhint').classList.add('gone'); },
        onContinue: () => $('#vhint').classList.add('gone'),
      });
      mountCharms($('#v3d'), vs);
    }
    await vs.setCard(card);
    return vs;
  }
  let pvT = null, vsT = null;
  const refreshPv = () => { clearTimeout(pvT); pvT = setTimeout(() => pv.setCard(card), 140); };
  const refreshVs = () => { clearTimeout(vsT); vsT = setTimeout(() => vs && vs.setCard(card), 140); };

  function save() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ card, step, maxStep })); } catch { } }
  const changed = (opts = {}) => { save(); updateReq(); if (opts.stage !== false) drawStage(); refreshPv(); if (opts.env) refreshVs(); };

  // ---------- level map ----------
  function renderLevels() {
    $('#levels').innerHTML = STEPS.map((s, i) => {
      const state = i < step ? 'done' : i === step ? 'current' : i <= maxStep ? 'open' : 'locked';
      return `<li class="lv ${state}" data-step="${i}" title="${s.name}"><span class="dot">${icon(s.icon)}${state === 'locked' ? '<i class="badge-lock">🔒</i>' : state === 'done' ? '<i class="badge-done">✓</i>' : ''}</span><span class="lbl">${i + 1}. ${s.name}</span></li>`;
    }).join('<li class="path" aria-hidden="true"></li>');
  }
  $('#levels').addEventListener('click', e => {
    const li = e.target.closest('[data-step]'); if (!li) return;
    const i = +li.dataset.step;
    if (i > maxStep) { toast('🔒 Finish the current level first!'); shake($('#next')); return; }
    goStep(i);
  });

  function updateReq() {
    const s = STEPS[step], ok = s.need(card);
    $('#next').disabled = false;
    $('#next').classList.toggle('locked', !ok);
    $('#req').innerHTML = ok ? (step === STEPS.length - 1 ? '🎉 Your card is ready!' : '✅ Level complete — on to the next one!') : `🔒 ${s.needMsg}`;
    $('#req').classList.toggle('ok', ok);
    $('#next').textContent = step === STEPS.length - 2 ? 'Finish ✨' : step === STEPS.length - 1 ? 'Edit again ↺' : 'Next →';
    $('#back').disabled = step === 0;
  }
  $('#next').addEventListener('click', () => {
    if (step === STEPS.length - 1) { goStep(0); return; }
    if (!STEPS[step].need(card)) { shake($('#req')); toast('🔒 ' + STEPS[step].needMsg); return; }
    confetti($('#next')); musicBox.sfx('levelup');
    maxStep = Math.max(maxStep, step + 1);
    goStep(step + 1);
  });
  $('#back').addEventListener('click', () => step > 0 && goStep(step - 1));

  async function goStep(i) {
    step = i; selId = null; save();
    const s = STEPS[step];
    const main = $('#main');
    main.className = 'main view-' + s.view + ' step-' + s.key;
    $('#tip').textContent = s.tip;
    renderLevels(); renderPanel(); updateReq(); renderItemBar();
    musicBox.stop();
    if (s.view === '3d') {
      pv.pause();
      const v = await viewer(); v.resume();
      v.demoEnvelope = s.key === 'env';
      v.resetSeq();
      const hint = $('#vhint'); hint.classList.remove('gone');
      if (s.key === 'env') hint.textContent = '👆 Tap the wax seal to test it';
      else hint.textContent = '👆 Tap the wax seal to open the envelope';
    } else {
      if (vs) vs.pause();
      if (s.view === 'solo') pv.pause(); else pv.resume();
      pvView = s.key === 'shape' || s.key === 'cover' ? 'cover' : 'inside';
      pv.setPreviewView(pvView);
      requestAnimationFrame(() => { fitStage(); drawStage(); });
    }
  }

  // ---------- panels ----------
  const sw = (attr, entries, cur) => `<div class="swatches">${entries.map(([k, v]) => `<button class="sw ${k === cur ? 'on' : ''}" data-${attr}="${k}" title="${v.name}" style="background:${v.c}"></button>`).join('')}</div>`;
  const textColors = (role, cur) => `<div class="swatches small">${TEXT_COLORS.map(c => `<button class="sw ${c === cur ? 'on' : ''}" data-tcolor="${c}" data-role="${role}" style="background:${c}"></button>`).join('')}</div>`;
  const stickerGrid = (list, pop) => `<div class="st-grid">${list.map(k => `<button class="st" draggable="true" data-st="${k}" title="${STICKERS[k].name}"><img src="${svgURL(k)}" alt="${STICKERS[k].name}">${pop ? '<i>pop-up</i>' : ''}</button>`).join('')}</div>`;
  function shapeIcon(shape) {
    const pts = shapeOutline(shape, false, 160, 120);
    return `<svg viewBox="-6 -6 172 132"><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L')} Z" fill="#fff8ec" stroke="#5a3a2e" stroke-width="5" stroke-linejoin="round"/><path d="M0 120 H160" stroke="#e0564f" stroke-width="5" stroke-dasharray="8 7"/></svg>`;
  }

  function renderPanel() {
    const P = $('#pbody'), s = STEPS[step].key;
    if (s === 'env') {
      P.innerHTML = `
        <label class="field"><span>To <em>*</em></span><input type="text" data-env="to" maxlength="24" placeholder="Who is it for?" value="${attr(card.env.to)}"></label>
        <label class="field"><span>From</span><input type="text" data-env="from" maxlength="24" placeholder="Your name (optional)" value="${attr(card.env.from)}"></label>
        <h4>Envelope</h4>${sw('envc', Object.entries(ENV_COLORS), card.env.color)}
        <h4>Wax seal</h4>${sw('seal', Object.entries(SEAL_COLORS), card.env.seal)}
        <h4>Seal stamp</h4><div class="chips">${Object.entries(EMBLEMS).map(([k, v]) => `<button class="chip ${k === card.env.emblem ? 'on' : ''}" data-emb="${k}">${v}</button>`).join('')}</div>
        <label class="field ${card.env.emblem === 'char' ? '' : 'hidden'}" id="chField"><span>Letter on the seal</span><input type="text" data-env="ch" maxlength="2" value="${attr(card.env.ch)}"></label>`;
    } else if (s === 'shape') {
      P.innerHTML = `
        <h4>Card shape</h4><div class="shape-grid">${Object.entries(SHAPES).map(([k, v]) => `<button class="tile ${k === card.shape ? 'on' : ''}" data-shape="${k}">${shapeIcon(k)}<span>${v.name}</span></button>`).join('')}</div>
        <h4>Pattern</h4><div class="tpl-grid">${Object.entries(TEMPLATES).map(([k, v]) => `<button class="tile ${k === card.tpl ? 'on' : ''}" data-tpl="${k}"><canvas width="160" height="120"></canvas><span>${v.name}</span></button>`).join('')}</div>
        <h4>Colors</h4><div class="swatches">${Object.entries(PALETTES).map(([k, p]) => `<button class="sw ${k === card.pal ? 'on' : ''}" data-pal="${k}" title="${p.name}" style="background:linear-gradient(135deg,${p.main} 50%,${p.accent} 50%)"></button>`).join('')}</div>`;
      P.querySelectorAll('[data-tpl] canvas').forEach(c => {
        const x = c.getContext('2d'); x.save(); shapePath(x, card.shape, true, 160, 120); x.clip();
        x.drawImage(getBackground(c.parentElement.dataset.tpl, card.pal, 'cover'), 0, 0, 160, 120); x.restore();
      });
    } else if (s === 'cover') {
      const t = roleItem('cover', 'title');
      P.innerHTML = `
        <label class="field"><span>Cover title <em>*</em></span><textarea data-role="title" rows="2" maxlength="60" placeholder="e.g. Merry Christmas">${escapeHTML(t.tx)}</textarea></label>
        ${textColors('title', t.c)}
        <h4>Stickers <small>tap or drag onto the card</small></h4>${stickerGrid(DECOR)}`;
    } else if (s === 'inside') {
      const m = roleItem('back', 'msg'), g = roleItem('back', 'sign');
      P.innerHTML = `
        <label class="field"><span>Your message <em>*</em></span><textarea data-role="msg" rows="3" maxlength="200" placeholder="Write something warm…">${escapeHTML(m.tx)}</textarea></label>
        ${textColors('msg', m.c)}
        <label class="field"><span>Signed</span><input type="text" data-role="sign" maxlength="40" placeholder="— With love" value="${attr(g.tx)}"></label>
        <h4>Stickers <small>tap or drag onto the card</small></h4>${stickerGrid(DECOR)}`;
    } else if (s === 'pop') {
      P.innerHTML = `<h4>Pop-ups <small>tap or drag onto the base</small></h4>${stickerGrid(POP_FRIENDLY, true)}
        <p class="tipbox">✨ <b>Tip:</b> in the finished card, tap the pop-ups for little surprises — the house, snowman, tree, snow globe, candles, lantern and fence light up!</p>
        <p class="note">Select a pop-up on the card to flip it or lay it flat.</p>`;
    } else if (s === 'done') {
      P.innerHTML = `
        <button class="btn green wide" data-act="replay">↺ Start over the preview</button>
        <h4>Share</h4>
        <button class="btn primary wide" data-act="link">${icon('send', 'btn-ico')} Copy share link</button>
        <div class="linkbox hidden" id="linkbox"><input readonly id="linkInput"><a class="btn small" id="linkOpen" target="_blank" rel="noopener">Open</a></div>
        <h4>Video</h4>
        <div class="chips" id="aspects"><button class="chip on" data-asp="portrait">9:16</button><button class="chip" data-asp="landscape">16:9</button></div>
        <button class="btn wide" data-act="video">${icon('video', 'btn-ico')} Export video</button>
        <p class="note">The video opens the envelope and the card, then plays the Jingle Bells chorus once with lights, snow and sparkle.</p>
        <a class="btn kofi wide" href="https://ko-fi.com/shayenwishyouamagicday" target="_blank" rel="noopener">☕ Buy me a coffee</a>`;
    }
    P.querySelectorAll('.st').forEach(b => b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/sticker', b.dataset.st); e.dataTransfer.effectAllowed = 'copy'; }));
  }

  $('#pbody').addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.env) {
      card.env[t.dataset.env] = t.value; changed({ env: true, stage: false });
    } else if (t.dataset.role) {
      const page = t.dataset.role === 'title' ? 'cover' : 'back';
      roleItem(page, t.dataset.role).tx = t.value;
      changed(); ensureFonts(card).then(() => { drawStage(); refreshPv(); });
    }
  });
  $('#pbody').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.envc) { card.env.color = d.envc; changed({ env: true, stage: false }); mark(b); }
    else if (d.seal) { card.env.seal = d.seal; changed({ env: true, stage: false }); mark(b); }
    else if (d.emb) { card.env.emblem = d.emb; changed({ env: true, stage: false }); mark(b); $('#chField').classList.toggle('hidden', d.emb !== 'char'); }
    else if (d.shape) { card.shape = d.shape; changed(); renderPanel(); }
    else if (d.tpl) { applyTemplate(d.tpl, card.pal); }
    else if (d.pal) { applyTemplate(card.tpl, d.pal); }
    else if (d.tcolor) { roleItem(d.role === 'title' ? 'cover' : 'back', d.role).c = d.tcolor; if (d.role === 'msg') roleItem('back', 'sign').c = d.tcolor; changed(); mark(b); }
    else if (d.st) addSticker(d.st);
    else if (d.asp) { app.querySelectorAll('[data-asp]').forEach(x => x.classList.toggle('on', x === b)); }
    else if (d.act === 'replay') { if (vs) { musicBox.stop(); vs.resetSeq(); const h = $('#vhint'); h.textContent = '👆 Tap the wax seal to open the envelope'; h.classList.remove('gone'); } }
    else if (d.act === 'link') shareLink();
    else if (d.act === 'video') exportVideo(app.querySelector('[data-asp].on')?.dataset.asp || 'portrait');
  });
  function mark(b) { b.parentElement.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
  function applyTemplate(tpl, pal) {
    for (const p of ['cover', 'back']) {
      const oldInk = inkFor(card.tpl, card.pal, p), newInk = inkFor(tpl, pal, p);
      for (const it of card.pages[p]) if (it.k === 'tx' && it.c.toLowerCase() === oldInk.toLowerCase()) it.c = newInk;
      if (tpl === 'night' && card.tpl !== 'night') for (const it of card.pages[p]) if (it.k === 'tx' && /^#(5b3a2c|a9443e|5f8450|4f6587|3e4c6b|3f4f36|6b3a42)$/i.test(it.c)) it.c = it.role === 'title' ? '#fff3c4' : '#ffffff';
      if (tpl !== 'night' && card.tpl === 'night') for (const it of card.pages[p]) if (it.k === 'tx' && /^#(ffffff|fff3c4|fff6dc)$/i.test(it.c)) it.c = PALETTES[pal].ink;
    }
    card.tpl = tpl; card.pal = pal; changed(); renderPanel();
  }
  function roleItem(page, role) {
    let it = card.pages[page].find(i => i.k === 'tx' && i.role === role);
    if (!it) {
      const pos = { title: [0.5, 0.47, 0.15], msg: [0.5, 0.42, 0.08], sign: [0.64, 0.66, 0.07] }[role];
      it = { id: uid(), k: 'tx', role, x: pos[0], y: pos[1], s: pos[2], r: 0, tx: '', f: ROLE_FONT[role], c: inkFor(card.tpl, card.pal, page) };
      card.pages[page].push(it);
    }
    return it;
  }

  // ---------- 2D stage ----------
  const page = () => STEPS[step].page;
  const items = () => card.pages[page()] || [];
  const sel = () => items().find(i => i.id === selId) || null;
  let bgKey = '';
  function paintStageBg() {
    const box = $('#v2d'), w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const key = card.pal + w + 'x' + h; if (key === bgKey) return; bgKey = key;
    const c = document.createElement('canvas'); c.width = Math.round(w / 2); c.height = Math.round(h / 2);
    renderSceneBg(c.getContext('2d'), card);
    box.style.backgroundImage = `url(${c.toDataURL('image/jpeg', 0.85)})`;
  }
  function fitStage() {
    paintStageBg();
    const box = $('#v2d'); if (!box.clientWidth) return;
    const W = box.clientWidth - 8, H = box.clientHeight - 34;
    const AR = (PAGE_W + 2 * M) / (PAGE_H + 2 * M); let w = W, h = w / AR; if (h > H) { h = H; w = h * AR; }
    Object.assign($('#frame').style, { width: w + 'px', height: h + 'px' });
  }
  new ResizeObserver(() => { fitStage(); drawStage(); }).observe($('#v2d'));
  const sf = () => cv.width / (cv.clientWidth || cv.width);

  function drawStage() {
    if (!['edit', 'solo'].includes(STEPS[step].view)) return;
    const pg = page();
    const pc = pageCanvas.getContext('2d');
    renderPage(pc, card, pg);
    pc.save(); shapePath(pc, card.shape, pg !== 'back', PAGE_W, PAGE_H);
    pc.strokeStyle = 'rgba(90,58,46,.35)'; pc.lineWidth = 4; pc.setLineDash([14, 10]); pc.stroke(); pc.restore();
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(pageCanvas, M, M);
    positionItemBar();
    $('#foldNote').textContent = pg === 'floor' ? '↑ Fold line — the backdrop stands up along the top edge' : pg === 'back' ? '↓ Fold line is at the bottom edge' : 'This is the front of the closed card';
    const it = sel(); if (!it) return;
    const { w, h } = itemSize(it), k = sf(), pad = 8 * k;
    ctx.save();
    ctx.translate(M + it.x * PAGE_W, M + it.y * PAGE_H); ctx.rotate(it.r * Math.PI / 180);
    ctx.strokeStyle = '#e0564f'; ctx.lineWidth = 2.5 * k; ctx.setLineDash([8 * k, 6 * k]);
    ctx.strokeRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(0, -h / 2 - pad); ctx.lineTo(0, -h / 2 - 34 * k); ctx.stroke();
    const hp = handlePos(it);
    const handle = (p, color, glyph) => {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = color; ctx.lineWidth = 3 * k;
      ctx.beginPath(); ctx.arc(p.lx, p.ly, 13 * k, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.font = `bold ${15 * k}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph, p.lx, p.ly + k);
    };
    handle(hp.rot, '#4f9a6a', '↻'); handle(hp.scale, '#e0564f', '⤡');
    if (it.k === 'st') handle(hp.del, '#8c6a5a', '✕');
    ctx.restore();
  }
  function handlePos(it) {
    const { w, h } = itemSize(it), k = sf(), pad = 8 * k;
    const mk = (lx, ly) => { const a = it.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { lx, ly, x: it.x * PAGE_W + lx * c - ly * s, y: it.y * PAGE_H + lx * s + ly * c }; };
    return { rot: mk(0, -h / 2 - 36 * k), scale: mk(w / 2 + pad, h / 2 + pad), del: mk(-w / 2 - pad, -h / 2 - pad) };
  }
  function toLocal(it, p) {
    const a = -it.r * Math.PI / 180, dx = p.x - it.x * PAGE_W, dy = p.y - it.y * PAGE_H;
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
  }
  function hitItem(p) {
    const arr = items();
    for (let i = arr.length - 1; i >= 0; i--) { const it = arr[i], l = toLocal(it, p), { w, h } = itemSize(it); if (Math.abs(l.x) <= w / 2 + 6 && Math.abs(l.y) <= h / 2 + 6) return it; }
    return null;
  }
  const toCanvas = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width - M, y: (e.clientY - r.top) * cv.height / r.height - M }; };

  let drag = null;
  cv.addEventListener('pointerdown', e => {
    const p = toCanvas(e), cur = sel();
    if (cur) {
      const hp = handlePos(cur), R = 24 * sf();
      for (const kind of ['rot', 'scale', 'del']) if (Math.hypot(p.x - hp[kind].x, p.y - hp[kind].y) <= R) {
        if (kind === 'del') { if (cur.k === 'st') removeSel(); return; }
        drag = { kind, it: cur, p0: p, s0: cur.s }; cv.setPointerCapture(e.pointerId); return;
      }
    }
    const hit = hitItem(p);
    if (hit) { selId = hit.id; drag = { kind: 'move', it: hit, p0: p, x0: hit.x, y0: hit.y }; cv.setPointerCapture(e.pointerId); }
    else selId = null;
    drawStage(); renderItemBar();
  });
  cv.addEventListener('pointermove', e => {
    const p = toCanvas(e);
    if (!drag) { cv.style.cursor = hitItem(p) ? 'move' : 'default'; return; }
    const it = drag.it;
    if (drag.kind === 'move') { it.x = clamp(drag.x0 + (p.x - drag.p0.x) / PAGE_W, 0, 1); it.y = clamp(drag.y0 + (p.y - drag.p0.y) / PAGE_H, 0, 1); }
    else if (drag.kind === 'scale') {
      const cx = it.x * PAGE_W, cy = it.y * PAGE_H;
      const f = Math.hypot(p.x - cx, p.y - cy) / Math.max(1, Math.hypot(drag.p0.x - cx, drag.p0.y - cy));
      it.s = it.k === 'tx' ? clamp(drag.s0 * f, 0.025, 0.3) : clamp(drag.s0 * f, 0.04, 0.6);
    } else {
      let a = Math.atan2(p.y - it.y * PAGE_H, p.x - it.x * PAGE_W) * 180 / Math.PI + 90; if (a > 180) a -= 360;
      for (const sn of [-90, -45, 0, 45, 90]) if (Math.abs(a - sn) < 4) a = sn;
      it.r = Math.round(a);
    }
    drawStage(); refreshPv();
  });
  const endDrag = () => { if (drag) { drag = null; save(); renderItemBar(); } };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  cv.addEventListener('dblclick', e => { const it = hitItem(toCanvas(e)); if (it && it.k === 'tx') { const f = $(`[data-role="${it.role}"]`); f && f.focus(); } });
  const frame = $('#frame');
  frame.addEventListener('dragover', e => { e.preventDefault(); frame.classList.add('drop'); });
  frame.addEventListener('dragleave', () => frame.classList.remove('drop'));
  frame.addEventListener('drop', e => { e.preventDefault(); frame.classList.remove('drop'); const id = e.dataTransfer.getData('text/sticker'); if (STICKERS[id]) { const p = toCanvas(e); addSticker(id, p.x / PAGE_W, p.y / PAGE_H); } });

  function addSticker(id, x, y) {
    if (!['edit', 'solo'].includes(STEPS[step].view)) return;
    const floor = page() === 'floor';
    const it = { id: uid(), k: 'st', st: id, x: x ?? 0.5 + (Math.random() - 0.5) * 0.3, y: y ?? (floor ? 0.4 : 0.5) + (Math.random() - 0.5) * 0.25, s: floor ? 0.18 : 0.12, r: floor ? 0 : Math.round((Math.random() - 0.5) * 20) };
    if (floor) it.pop = true;
    items().push(it); selId = it.id; changed(); renderItemBar();
    pop(frame);
  }
  function removeSel() { const arr = items(), i = arr.findIndex(x => x.id === selId); if (i >= 0) { arr.splice(i, 1); selId = null; changed(); renderItemBar(); } }
  function layer(dir) { const arr = items(), i = arr.findIndex(x => x.id === selId); if (i < 0) return; const j = clamp(i + dir, 0, arr.length - 1); const [it] = arr.splice(i, 1); arr.splice(j, 0, it); changed(); }

  // keep the toolbar right above the selected item (or below it when there's no room)
  function positionItemBar() {
    const bar = $('#itembar'), it = sel(); if (!it || !bar.classList.contains('show')) return;
    const { w, h } = itemSize(it), k = cv.clientWidth / cv.width, ext = Math.max(w, h) / 2 + 60;
    let cx = (M + it.x * PAGE_W) * k, top = (M + it.y * PAGE_H - ext) * k - 8, below = false;
    if (top - bar.offsetHeight < 0) { top = (M + it.y * PAGE_H + ext) * k + 8; below = true; }
    const half = bar.offsetWidth / 2; cx = Math.max(half + 4, Math.min(cv.clientWidth - half - 4, cx));
    bar.style.left = cx + 'px'; bar.style.top = top + 'px'; bar.classList.toggle('below', below);
  }
  function renderItemBar() {
    const bar = $('#itembar'), it = sel();
    if (!it || !['edit', 'solo'].includes(STEPS[step].view)) { bar.innerHTML = ''; bar.classList.remove('show'); return; }
    if (it.k !== 'st') { bar.innerHTML = ''; bar.classList.remove('show'); return; }
    const h = `<button data-ib="flip" title="Flip left/right">⇋ Flip</button><button data-ib="dup" title="Duplicate">⧉ Copy</button><button data-ib="del" title="Delete">🗑 Delete</button>`;
    bar.innerHTML = h; bar.classList.add('show'); positionItemBar();
  }
  $('#itembar').addEventListener('click', e => {
    const b = e.target.closest('[data-ib]'), it = sel(); if (!b || !it) return;
    const a = b.dataset.ib;
    if (a === 'flip') it.fl = !it.fl;
    else if (a === 'pop') it.pop = !it.pop;
    else if (a === 'dup') { const c = { ...it, id: uid(), x: clamp(it.x + 0.05, 0, 1), y: clamp(it.y + 0.04, 0, 1) }; items().push(c); selId = c.id; }
    else if (a === 'up') return layer(1);
    else if (a === 'down') return layer(-1);
    else if (a === 'del') return removeSel();
    changed(); renderItemBar();
  });
  window.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea') return;
    const it = sel(); if (!it) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && it.k === 'st') { e.preventDefault(); removeSel(); }
    else if (e.key === 'Escape') { selId = null; drawStage(); renderItemBar(); }
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault(); const d = e.shiftKey ? 0.02 : 0.004;
      if (e.key === 'ArrowLeft') it.x -= d; if (e.key === 'ArrowRight') it.x += d; if (e.key === 'ArrowUp') it.y -= d; if (e.key === 'ArrowDown') it.y += d;
      changed();
    }
  });

  // ---------- share & video ----------
  async function shareLink() {
    const url = location.origin + location.pathname + '#c=' + await encodeCard(card);
    $('#linkbox').classList.remove('hidden'); $('#linkInput').value = url; $('#linkOpen').href = url;
    try { await navigator.clipboard.writeText(url); toast('🔗 Link copied — send it to ' + (card.env.to || 'them') + '!'); }
    catch { $('#linkInput').select(); toast('Select the link and copy it'); }
  }
  async function exportVideo(asp) {
    if (!recordingSupported()) { toast('This browser can\'t record video — try the latest Chrome, Edge or Safari'); return; }
    const sizes = { portrait: [720, 1280], landscape: [1280, 720] };
    const [w, h] = sizes[asp];
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal"><h2>${icon('video', 'h-ico')} Recording…</h2><p>Stay on this page until it finishes — it plays the Jingle Bells chorus once (about 30 seconds).</p>
      <div class="rec-stage" style="aspect-ratio:${w}/${h};width:${h > w ? 'min(100%,250px)' : '100%'}"></div>
      <div class="progress"><i></i></div><div class="actions"><button class="btn" data-m="close">Cancel</button></div></div>`;
    document.body.appendChild(bg);
    const ctrl = new AbortController();
    bg.addEventListener('click', e => { if (e.target.closest('[data-m=close]')) { ctrl.abort(); bg.remove(); } });
    musicBox.stop(); if (vs) vs.pause();
    let res = null;
    try {
      res = await recordCard(JSON.parse(JSON.stringify(card)), { width: w, height: h, container: bg.querySelector('.rec-stage'), signal: ctrl.signal, onProgress: p => { const i = bg.querySelector('.progress i'); if (i) i.style.width = (p * 100).toFixed(1) + '%'; } });
    } catch (err) {
      console.error(err);
      if (vs && step === STEPS.length - 1) vs.resume();
      if (bg.isConnected) {
        bg.querySelector('h2').textContent = '😕 The video could not be recorded';
        bg.querySelector('p').textContent = 'Please try the latest Chrome, Edge or Safari on a computer, and keep this tab open while it records. (' + (err && err.message || err) + ')';
        bg.querySelector('.progress')?.remove();
        bg.querySelector('.actions').innerHTML = '<button class="btn" data-m="close">Close</button>';
      }
      return;
    }
    if (vs && step === STEPS.length - 1) vs.resume();
    if (!res || !bg.isConnected) return;
    if (!res.blob.size) { bg.querySelector('h2').textContent = '😕 The recording came out empty'; bg.querySelector('p').textContent = 'Please try again in the latest Chrome, Edge or Safari.'; return; }
    const url = URL.createObjectURL(res.blob);
    const name = `Christmas card${card.env.to ? ' for ' + card.env.to.replace(/[^\p{L}\p{N} _-]/gu, '') : ''}.${res.ext}`;
    bg.querySelector('h2').textContent = '✅ Your video is downloading!';
    bg.querySelector('p').textContent = 'It was saved to your Downloads folder. If it didn\'t start, use the button below.' + (res.ext === 'mp4' ? '' : ' (This browser saves WebM — the latest Chrome or Safari saves MP4.)');
    bg.querySelector('.rec-stage').innerHTML = `<video src="${url}" controls playsinline autoplay loop muted></video>`;
    bg.querySelector('.progress')?.remove();
    bg.querySelector('.actions').innerHTML = `<button class="btn" data-m="close">Close</button><a class="btn primary" href="${url}" download="${attr(name)}">⬇ Download again</a>`;
    // start the download automatically
    const a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000);
  }

  // ---------- misc ----------
  $('[data-act=new]').addEventListener('click', () => {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal"><h2>Start a new card?</h2><p>Your current card will be replaced.</p><div class="actions"><button class="btn" data-m="close">Keep editing</button><button class="btn primary" data-m="ok">Start over</button></div></div>`;
    document.body.appendChild(bg);
    bg.addEventListener('click', async e => {
      const a = e.target.closest('[data-m]')?.dataset.m; if (!a) return; bg.remove();
      if (a === 'ok') { card = defaultCard(); maxStep = 0; await pv.setCard(card); if (vs) await vs.setCard(card); goStep(0); }
    });
  });

  await ensureFonts(card);
  await pv.setCard(card);
  await goStep(Math.min(step, maxStep));
  drawStage();
  // let the 3D views draw a couple of frames before the loading screen goes away
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120))));
}

// ---------- helpers ----------
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function attr(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
function loadDraft() {
  try { const s = JSON.parse(localStorage.getItem(DRAFT_KEY)); if (!s) return null; return { card: normalizeCard(s.card), step: s.step | 0, maxStep: s.maxStep | 0 }; } catch { return null; }
}
export function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2400);
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function pop(el) { el.classList.remove('popin'); void el.offsetWidth; el.classList.add('popin'); }
function confetti(from) {
  const r = from.getBoundingClientRect(), cols = ['#e0564f', '#f5c451', '#4f9a6a', '#7fb8ff', '#ff9ed2'];
  for (let i = 0; i < 36; i++) {
    const d = document.createElement('i'); d.className = 'confetti';
    const a = Math.random() * Math.PI - Math.PI, v = 120 + Math.random() * 220;
    d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${cols[i % 5]};--dx:${Math.cos(a) * v}px;--dy:${Math.sin(a) * v}px;--rot:${Math.random() * 720}deg`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
  }
}
