// 编辑器：所见即所得，直接在卡片上拖动、缩放、旋转、改文字
import {
  defaultCard, normalizeCard, encodeCard, uid, PAGE_W, PAGE_H, PALETTES, TEMPLATES, FONTS, TEXT_COLORS,
  GREETINGS, MUSIC, ENV_COLORS, SEAL_COLORS, EMBLEMS, PAGE_NAMES,
} from './data.js';
import { STICKERS, stickerSVG, POP_FRIENDLY } from './stickers.js';
import {
  loadStickers, ensureFonts, renderPage, getBackground, itemSize, fontCSS, inkFor, makeCanvas,
  renderEnvFront, renderEnvFlap, renderSeal, ENV_TEX_W, ENV_TEX_H, FLAP_RATIO,
} from './render2d.js';
import { CardScene } from './scene3d.js';
import { musicBox } from './music.js';
import { mountViewer } from './viewer.js';
import { recordCard, recordingSupported } from './recorder.js';

const DRAFT_KEY = 'xmas-card-draft-v1';
const svgURL = id => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stickerSVG(id));

export async function startEditor(app) {
  await loadStickers();
  let card = loadDraft() || defaultCard();
  let page = 'cover', selId = null, tab = 'tpl';
  const hist = [JSON.stringify(card)]; let hi = 0;

  app.innerHTML = `
  <div class="editor">
    <header class="topbar">
      <div class="logo">🎄 圣诞贺卡工坊 <small>做一张会立起来的贺卡</small></div>
      <button class="btn icon" data-act="undo" title="撤销 (Ctrl+Z)">↶<span class="lbl"> 撤销</span></button>
      <button class="btn icon" data-act="redo" title="重做 (Ctrl+Shift+Z)">↷<span class="lbl"> 重做</span></button>
      <button class="btn icon" data-act="new" title="重新开始">🗒<span class="lbl"> 新建</span></button>
      <button class="btn green" data-act="preview">▶<span class="lbl"> 预览开信</span></button>
      <button class="btn" data-act="video">🎬<span class="lbl"> 导出视频</span></button>
      <button class="btn primary" data-act="share">🔗<span class="lbl"> 生成链接</span></button>
    </header>
    <div class="workspace">
      <aside class="side card-box">
        <nav class="tabs">
          <button data-tab="tpl"><span>🎨</span>模板</button>
          <button data-tab="sticker"><span>🧸</span>贴纸</button>
          <button data-tab="text"><span>✏️</span>文字</button>
          <button data-tab="pop"><span>🏠</span>立体</button>
          <button data-tab="fx"><span>🎵</span>音乐特效</button>
          <button data-tab="env"><span>✉️</span>信封</button>
        </nav>
        <div class="panel" id="panel"></div>
      </aside>
      <section class="center">
        <div class="pagetabs" id="pagetabs"></div>
        <div class="itembar card-box" id="itembar"></div>
        <div class="stage-wrap" id="stageWrap">
          <div class="stage-frame" id="stageFrame"><canvas id="stage" width="${PAGE_W}" height="${PAGE_H}"></canvas></div>
        </div>
        <div class="page-note" id="pageNote"></div>
      </section>
      <aside class="right">
        <div class="preview3d" id="preview3d"><canvas></canvas><div class="badge">3D 实时预览 · 可拖动</div></div>
        <div class="side-info">
          <div class="preview-ctrl">
            <button class="btn small" data-act="pv-cover">看封面</button>
            <button class="btn small" data-act="pv-inside">打开卡片</button>
          </div>
          <p class="tip">💡 “内页·下”上的贴纸会在打开卡片时<b>立起来</b>；“内页·上”是立起来的背景页，适合写祝福语。</p>
          <button class="btn green" data-act="preview" style="justify-content:center">▶ 播放完整开信动画</button>
        </div>
      </aside>
    </div>
  </div>`;
  const $ = s => app.querySelector(s);
  const stage = $('#stage'), ctx = stage.getContext('2d');

  // ---------- 3D 预览 ----------
  const preview = new CardScene($('#preview3d canvas'), { mode: 'preview' });
  await ensureFonts(card);
  await preview.setCard(card);
  preview.setPreviewView('cover');
  let pvTimer = null;
  const refreshPreview = (full) => {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(() => { full ? preview.setCard(card) : preview.updatePages(card); }, 160);
  };
  {
    const el = $('#preview3d'); let last = null;
    el.addEventListener('pointerdown', e => { last = e.clientX; preview.dragging = true; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (last == null) return; preview.dragBy(e.clientX - last); last = e.clientX; });
    const end = () => { last = null; preview.dragging = false; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  // ---------- 状态 ----------
  const items = () => card.pages[page];
  const sel = () => items().find(i => i.id === selId) || null;
  function commit(full = false) {
    const s = JSON.stringify(card);
    if (s !== hist[hi]) { hist.splice(hi + 1); hist.push(s); if (hist.length > 100) hist.shift(); hi = hist.length - 1; }
    saveDraft(card); refreshPreview(full); updateUndo();
  }
  function updateUndo() { $('[data-act=undo]').disabled = hi <= 0; $('[data-act=redo]').disabled = hi >= hist.length - 1; }
  function restore(i) {
    hi = i; card = JSON.parse(hist[hi]); if (!sel()) selId = null;
    saveDraft(card); renderAll(); refreshPreview(true); updateUndo();
  }

  // ---------- 画布 ----------
  const sf = () => stage.width / (stage.clientWidth || stage.width); // 画布像素 / 屏幕像素
  function drawStage() {
    renderPage(ctx, card, page);
    if (page === 'floor') {
      ctx.save();
      ctx.strokeStyle = 'rgba(122,47,44,.55)'; ctx.setLineDash([16, 12]); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(PAGE_W, 4); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = `30px ${fontCSS('kuaile')}`; ctx.fillStyle = 'rgba(122,47,44,.7)'; ctx.textAlign = 'center';
      ctx.fillText('↑ 折痕（背景页从这里立起来）', PAGE_W / 2, 44);
      ctx.restore();
    }
    const it = sel(); if (!it) return;
    const { w, h } = itemSize(it), k = sf();
    ctx.save();
    ctx.translate(it.x * PAGE_W, it.y * PAGE_H); ctx.rotate(it.r * Math.PI / 180);
    ctx.strokeStyle = '#e0564f'; ctx.lineWidth = 2.5 * k; ctx.setLineDash([8 * k, 6 * k]);
    const pad = 8 * k;
    ctx.strokeRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2);
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(0, -h / 2 - pad); ctx.lineTo(0, -h / 2 - 34 * k); ctx.stroke();
    const handle = (x, y, color, glyph) => {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = color; ctx.lineWidth = 3 * k;
      ctx.beginPath(); ctx.arc(x, y, 13 * k, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.font = `bold ${15 * k}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph, x, y + k);
    };
    const hp = handlePos(it);
    handle(hp.rot.lx, hp.rot.ly, '#4f9a6a', '↻');
    handle(hp.scale.lx, hp.scale.ly, '#e0564f', '⤡');
    handle(hp.del.lx, hp.del.ly, '#8c6a5a', '✕');
    ctx.restore();
  }
  function handlePos(it) {
    const { w, h } = itemSize(it), k = sf(), pad = 8 * k;
    const mk = (lx, ly) => {
      const a = it.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      return { lx, ly, x: it.x * PAGE_W + lx * c - ly * s, y: it.y * PAGE_H + lx * s + ly * c };
    };
    return { rot: mk(0, -h / 2 - 34 * k - 13 * k * 0.2), scale: mk(w / 2 + pad, h / 2 + pad), del: mk(-w / 2 - pad, -h / 2 - pad) };
  }
  function toLocal(it, p) {
    const a = -it.r * Math.PI / 180, dx = p.x - it.x * PAGE_W, dy = p.y - it.y * PAGE_H;
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
  }
  function hitItem(p) {
    const arr = items();
    for (let i = arr.length - 1; i >= 0; i--) {
      const it = arr[i], l = toLocal(it, p), { w, h } = itemSize(it);
      if (Math.abs(l.x) <= w / 2 + 6 && Math.abs(l.y) <= h / 2 + 6) return it;
    }
    return null;
  }
  const toCanvas = e => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) * stage.width / r.width, y: (e.clientY - r.top) * stage.height / r.height }; };

  let drag = null;
  stage.addEventListener('pointerdown', e => {
    closeInline();
    const p = toCanvas(e); const cur = sel();
    if (cur) {
      const hp = handlePos(cur), R = 22 * sf();
      for (const kind of ['rot', 'scale', 'del']) {
        if (Math.hypot(p.x - hp[kind].x, p.y - hp[kind].y) <= R) {
          if (kind === 'del') { removeSel(); return; }
          drag = { kind, it: cur, p0: p, s0: cur.s, r0: cur.r };
          stage.setPointerCapture(e.pointerId); return;
        }
      }
    }
    const hit = hitItem(p);
    if (hit) {
      selId = hit.id;
      drag = { kind: 'move', it: hit, p0: p, x0: hit.x, y0: hit.y, moved: false };
      stage.setPointerCapture(e.pointerId);
    } else selId = null;
    drawStage(); renderItemBar();
  });
  stage.addEventListener('pointermove', e => {
    const p = toCanvas(e);
    if (!drag) {
      const cur = sel(); let cursor = 'default';
      if (cur) { const hp = handlePos(cur), R = 22 * sf(); if (Math.hypot(p.x - hp.rot.x, p.y - hp.rot.y) <= R) cursor = 'grab'; else if (Math.hypot(p.x - hp.scale.x, p.y - hp.scale.y) <= R) cursor = 'nwse-resize'; else if (Math.hypot(p.x - hp.del.x, p.y - hp.del.y) <= R) cursor = 'pointer'; }
      if (cursor === 'default' && hitItem(p)) cursor = 'move';
      stage.style.cursor = cursor; return;
    }
    const it = drag.it;
    if (drag.kind === 'move') {
      it.x = clamp(drag.x0 + (p.x - drag.p0.x) / PAGE_W, 0, 1); it.y = clamp(drag.y0 + (p.y - drag.p0.y) / PAGE_H, 0, 1);
      drag.moved = true;
    } else if (drag.kind === 'scale') {
      const cx = it.x * PAGE_W, cy = it.y * PAGE_H;
      const f = Math.hypot(p.x - cx, p.y - cy) / Math.max(1, Math.hypot(drag.p0.x - cx, drag.p0.y - cy));
      it.s = it.k === 'tx' ? clamp(drag.s0 * f, 0.02, 0.4) : clamp(drag.s0 * f, 0.03, 0.9);
    } else if (drag.kind === 'rot') {
      let a = Math.atan2(p.y - it.y * PAGE_H, p.x - it.x * PAGE_W) * 180 / Math.PI + 90;
      if (a > 180) a -= 360;
      for (const snap of [-180, -90, -45, 0, 45, 90, 180]) if (Math.abs(a - snap) < 4) a = snap;
      it.r = Math.round(a);
    }
    drawStage();
    if (drag.kind !== 'move' || drag.moved) refreshPreview();
  });
  const endDrag = () => { if (drag) { drag = null; commit(); renderItemBar(); } };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('dblclick', e => { const it = hitItem(toCanvas(e)); if (it && it.k === 'tx') { selId = it.id; drawStage(); openInline(it); } });

  // 从贴纸栏拖到画布
  const frame = $('#stageFrame');
  frame.addEventListener('dragover', e => { e.preventDefault(); frame.classList.add('drop'); });
  frame.addEventListener('dragleave', () => frame.classList.remove('drop'));
  frame.addEventListener('drop', e => {
    e.preventDefault(); frame.classList.remove('drop');
    const id = e.dataTransfer.getData('text/sticker'); if (!STICKERS[id]) return;
    const p = toCanvas(e); addSticker(id, p.x / PAGE_W, p.y / PAGE_H);
  });

  // 直接在卡片上改文字
  let inline = null;
  function openInline(it) {
    closeInline();
    const ta = document.createElement('textarea'); ta.className = 'inline-edit'; ta.value = it.tx;
    const k = stage.clientWidth / PAGE_W, { w, h } = itemSize(it);
    const fw = Math.max(w + 40, 240) * k, fh = (h + 20) * k;
    Object.assign(ta.style, {
      left: (it.x * PAGE_W * k - fw / 2) + 'px', top: (it.y * PAGE_H * k - fh / 2) + 'px', width: fw + 'px', height: fh + 'px',
      fontFamily: fontCSS(it.f), fontSize: (it.s * PAGE_H * k) + 'px', color: it.c === '#ffffff' || it.c === '#fff3c4' || it.c === '#fff6dc' ? '#6b3a2e' : it.c,
    });
    frame.appendChild(ta); ta.focus(); ta.select();
    ta.addEventListener('input', () => {
      it.tx = ta.value; ta.style.height = 'auto';
      ta.style.height = Math.max(fh, ta.scrollHeight) + 'px'; drawStage(); refreshPreview();
      ensureFonts(card).then(drawStage);
    });
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeInline(); } e.stopPropagation(); });
    ta.addEventListener('blur', () => setTimeout(closeInline, 0));
    inline = ta;
  }
  function closeInline() { if (inline) { const t = inline; inline = null; t.remove(); commit(); renderItemBar(); } }

  // ---------- 元素操作 ----------
  function addSticker(id, x, y) {
    const it = { id: uid(), k: 'st', st: id, x: x ?? 0.5 + (Math.random() - 0.5) * 0.2, y: y ?? 0.5 + (Math.random() - 0.5) * 0.2, s: page === 'floor' ? 0.15 : 0.12, r: page === 'floor' ? 0 : Math.round((Math.random() - 0.5) * 20) };
    if (page === 'floor') it.pop = POP_FRIENDLY.includes(id);
    items().push(it); selId = it.id; commit(); renderAll();
  }
  function addText(tx) {
    const last = [...items()].reverse().find(i => i.k === 'tx');
    const it = { id: uid(), k: 'tx', tx: tx || '双击修改文字', x: 0.5, y: 0.5, s: 0.06, r: 0, f: last?.f || 'kuaile', c: last?.c || inkFor(card.tpl, card.pal, page), o: false };
    items().push(it); selId = it.id; commit(); renderAll();
    ensureFonts(card).then(drawStage);
  }
  function removeSel() { const arr = items(); const i = arr.findIndex(x => x.id === selId); if (i >= 0) { arr.splice(i, 1); selId = null; commit(); renderAll(); } }
  function dupSel() { const it = sel(); if (!it) return; const c = { ...it, id: uid(), x: clamp(it.x + 0.04, 0, 1), y: clamp(it.y + 0.04, 0, 1) }; items().push(c); selId = c.id; commit(); renderAll(); }
  function layer(dir) {
    const arr = items(), i = arr.findIndex(x => x.id === selId); if (i < 0) return;
    const j = dir === 'top' ? arr.length - 1 : dir === 'bottom' ? 0 : clamp(i + dir, 0, arr.length - 1);
    const [it] = arr.splice(i, 1); arr.splice(j, 0, it); commit(); drawStage();
  }

  // ---------- 元素工具条 ----------
  function renderItemBar() {
    const bar = $('#itembar'); const it = sel();
    if (!it) {
      bar.innerHTML = `<span class="hint">👆 点选卡片上的元素即可拖动；拖角上的 ⤡ 缩放、↻ 旋转；<b>双击文字</b>直接修改。</span>`;
      return;
    }
    let h = '';
    if (it.k === 'tx') {
      h += `<button class="btn small" data-ib="edit">✏️ 改字</button>
        <select data-ib="font">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}" ${k === it.f ? 'selected' : ''}>${f.name}</option>`).join('')}</select>
        ${TEXT_COLORS.map(c => `<button class="mini-sw ${c === it.c ? 'active' : ''}" style="background:${c}" data-ib="color" data-c="${c}" title="${c}"></button>`).join('')}
        <button class="btn small ${it.o ? 'on' : ''}" data-ib="outline" title="白色描边，让文字在花纹上更清楚">描边</button>
        <span class="sep"></span>`;
    } else {
      h += `<button class="btn small" data-ib="flip">⇋ 翻转</button>`;
      if (page === 'floor') h += `<button class="btn small ${it.pop ? 'on' : ''}" data-ib="pop" title="打开卡片时立起来">🏠 ${it.pop ? '会立起来' : '平贴'}</button>`;
      h += `<span class="sep"></span>`;
    }
    h += `<button class="btn small" data-ib="dup">⧉ 复制</button>
      <button class="btn small" data-ib="up" title="上移一层">⬆</button>
      <button class="btn small" data-ib="down" title="下移一层">⬇</button>
      <button class="btn small" data-ib="del">🗑 删除</button>`;
    bar.innerHTML = h;
  }
  $('#itembar').addEventListener('click', e => {
    const b = e.target.closest('[data-ib]'); if (!b) return; const it = sel(); if (!it) return;
    switch (b.dataset.ib) {
      case 'edit': openInline(it); return;
      case 'color': it.c = b.dataset.c; break;
      case 'outline': it.o = !it.o; break;
      case 'flip': it.fl = !it.fl; break;
      case 'pop': it.pop = !it.pop; break;
      case 'dup': dupSel(); return;
      case 'up': layer(1); return;
      case 'down': layer(-1); return;
      case 'del': removeSel(); return;
      default: return;
    }
    commit(); drawStage(); renderItemBar();
  });
  $('#itembar').addEventListener('change', e => {
    if (e.target.dataset.ib === 'font') { const it = sel(); if (!it) return; it.f = e.target.value; commit(); ensureFonts(card).then(() => { drawStage(); refreshPreview(); }); drawStage(); }
  });

  // ---------- 页面切换 ----------
  function renderPageTabs() {
    $('#pagetabs').innerHTML = Object.entries(PAGE_NAMES).map(([k, n]) => `<button data-page="${k}" class="${k === page ? 'active' : ''}">${n}</button>`).join('');
    const notes = {
      cover: '封面：合上时看到的一面，收件人第一眼看到它。',
      back: '内页·上：打开后立起来的背景页，写下你的祝福吧。',
      floor: '内页·下：打开后平放的底座。标着“会立起来”的贴纸会弹起来；越靠上越靠后。',
    };
    $('#pageNote').textContent = notes[page];
  }
  $('#pagetabs').addEventListener('click', e => {
    const b = e.target.closest('[data-page]'); if (!b) return;
    closeInline(); page = b.dataset.page; selId = null; renderAll();
    preview.setPreviewView(page === 'cover' ? 'cover' : 'inside');
  });

  // ---------- 左侧面板 ----------
  function renderPanel() {
    app.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const P = $('#panel');
    if (tab === 'tpl') {
      P.innerHTML = `<h3>选择模板</h3><div class="tpl-grid">${Object.entries(TEMPLATES).map(([k, t]) => `<button class="tpl ${k === card.tpl ? 'active' : ''}" data-tpl="${k}"><canvas width="320" height="240"></canvas><div>${t.name}</div></button>`).join('')}</div>
        <h3>配色</h3><div class="swatches">${Object.entries(PALETTES).map(([k, p]) => `<button class="sw big ${k === card.pal ? 'active' : ''}" data-pal="${k}"><i style="background:linear-gradient(135deg,${p.main} 50%,${p.accent} 50%)"></i>${p.name}</button>`).join('')}</div>`;
      P.querySelectorAll('.tpl').forEach(b => {
        b.querySelector('canvas').getContext('2d').drawImage(getBackground(b.dataset.tpl, card.pal, 'cover'), 0, 0, 320, 240);
      });
    } else if (tab === 'sticker') {
      P.innerHTML = `<p class="tip">点击添加到当前页面，或直接<b>拖到卡片上</b>。在“内页·下”添加的贴纸会立起来。</p>
        <div class="st-grid">${Object.entries(STICKERS).map(([k, s]) => `<button class="st-btn" draggable="true" data-st="${k}" title="${s.name}"><img src="${svgURL(k)}" alt="${s.name}"></button>`).join('')}</div>`;
      P.querySelectorAll('.st-btn').forEach(b => b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/sticker', b.dataset.st); e.dataTransfer.effectAllowed = 'copy'; }));
    } else if (tab === 'text') {
      P.innerHTML = `<button class="btn primary" data-act="addtext" style="width:100%;justify-content:center">＋ 添加一段文字</button>
        <h3>祝福语</h3><p class="tip">点一下：选中文字时会替换它，没有选中时会新增一段。</p>
        <div class="list">${GREETINGS.map((g, i) => `<button data-greet="${i}">${g}</button>`).join('')}</div>
        <h3>字体</h3><div class="font-grid">${Object.entries(FONTS).map(([k, f]) => `<button data-font="${k}" style="font-family:${f.css.replace(/"/g, "'")}">${f.name}</button>`).join('')}</div>`;
    } else if (tab === 'pop') {
      P.innerHTML = `<p class="tip">🏠 立体弹出卡：放在<b>内页·下</b>的贴纸，打开卡片时会一个接一个“啪”地立起来。<br>• 越靠上（靠近折痕）的越在后面<br>• 选中贴纸后可在工具条切换“会立起来 / 平贴”</p>
        <button class="btn green" data-act="gofloor" style="width:100%;justify-content:center">去编辑 内页·下</button>
        <h3>适合立起来的</h3><div class="st-grid">${POP_FRIENDLY.map(k => `<button class="st-btn" data-popadd="${k}" title="${STICKERS[k].name}"><img src="${svgURL(k)}"><span class="pop-tag">立体</span></button>`).join('')}</div>`;
    } else if (tab === 'fx') {
      P.innerHTML = `<h3>背景音乐</h3><p class="tip">音乐盒风格，由浏览器实时演奏，收件人打开信封时开始播放。</p>
        ${Object.entries(MUSIC).map(([k, m]) => `<div class="music-opt ${k === card.music ? 'active' : ''}" data-music="${k}"><span>${k === 'none' ? '🔇' : '🎵'} ${m.name}</span>${k !== 'none' ? `<button class="btn small" data-listen="${k}">▶ 试听</button>` : ''}</div>`).join('')}
        <h3>特效</h3>
        ${[['snow', '❄️ 飘雪'], ['lights', '💡 彩色灯串'], ['sparkle', '✨ 闪闪星光']].map(([k, n]) => `<label class="toggle"><span>${n}</span><input type="checkbox" data-fx="${k}" ${card.fx[k] ? 'checked' : ''}><span class="knob"></span></label>`).join('')}`;
    } else if (tab === 'env') {
      P.innerHTML = `<canvas class="env-preview" id="envPrev" width="900" height="680"></canvas>
        <label class="field">收件人（写在信封上）<input type="text" data-env="to" maxlength="20" value="${attr(card.env.to)}"></label>
        <label class="field">寄件人<input type="text" data-env="from" maxlength="20" value="${attr(card.env.from)}" placeholder="可以留空"></label>
        <h3>信封颜色</h3><div class="swatches">${Object.entries(ENV_COLORS).map(([k, c]) => `<button class="sw ${k === card.env.color ? 'active' : ''}" style="background:${c.c}" data-envc="${k}" title="${c.name}"></button>`).join('')}</div>
        <h3>封蜡颜色</h3><div class="swatches">${Object.entries(SEAL_COLORS).map(([k, c]) => `<button class="sw ${k === card.env.seal ? 'active' : ''}" style="background:${c.c}" data-seal="${k}" title="${c.name}"></button>`).join('')}</div>
        <h3>封蜡图案</h3><div class="swatches">${Object.entries(EMBLEMS).map(([k, n]) => `<button class="btn small ${k === card.env.emblem ? 'on' : ''}" data-emb="${k}">${n}</button>`).join('')}</div>
        <label class="field ${card.env.emblem === 'char' ? '' : 'hidden'}" id="chField">封蜡上的字（1～2 个字）<input type="text" data-env="ch" maxlength="2" value="${attr(card.env.ch)}"></label>`;
      drawEnvPreview();
    }
  }
  async function drawEnvPreview() {
    const c = $('#envPrev'); if (!c) return;
    await ensureFonts(card);
    const x = c.getContext('2d'); const w = c.width, h = c.height;
    x.fillStyle = '#7a2f2c'; x.fillRect(0, 0, w, h);
    const ew = w * 0.86, eh = ew * ENV_TEX_H / ENV_TEX_W, ox = (w - ew) / 2, oy = (h - eh) / 2;
    const front = makeCanvas(ENV_TEX_W, ENV_TEX_H); renderEnvFront(front.getContext('2d'), card);
    const flap = makeCanvas(ENV_TEX_W, Math.round(ENV_TEX_H * FLAP_RATIO)); renderEnvFlap(flap.getContext('2d'), card, false);
    x.fillStyle = PALETTES[card.pal].light; x.fillRect(ox, oy, ew, eh);
    x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 20; x.drawImage(front, ox, oy, ew, eh);
    x.drawImage(flap, ox, oy, ew, eh * FLAP_RATIO); x.shadowColor = 'transparent';
    const sc = makeCanvas(256, 256), sb = makeCanvas(256, 256); renderSeal(sc, sb, card);
    const r = ew * 0.075, cx = w / 2, cy = oy + eh * FLAP_RATIO - eh * 0.075;
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(sc, cx - r * 1.12, cy - r * 1.12, r * 2.24, r * 2.24); x.restore();
  }

  $('#panel').addEventListener('click', e => {
    const t = e.target.closest('button,[data-music]'); if (!t) return;
    const d = t.dataset;
    if (d.tpl) { applyTemplate(d.tpl, card.pal); }
    else if (d.pal) { applyTemplate(card.tpl, d.pal); }
    else if (d.st) { addSticker(d.st); }
    else if (d.popadd) { if (page !== 'floor') { page = 'floor'; preview.setPreviewView('inside'); } addSticker(d.popadd); }
    else if (d.act === 'gofloor') { page = 'floor'; selId = null; preview.setPreviewView('inside'); renderAll(); }
    else if (d.act === 'addtext') addText();
    else if (d.greet != null) {
      const g = GREETINGS[+d.greet], it = sel();
      if (it && it.k === 'tx') { it.tx = g; commit(); renderAll(); ensureFonts(card).then(drawStage); } else addText(g);
    }
    else if (d.font) {
      const it = sel();
      if (it && it.k === 'tx') { it.f = d.font; commit(); ensureFonts(card).then(() => { drawStage(); refreshPreview(); }); renderAll(); }
      else toast('先在卡片上选中一段文字，再选字体');
    }
    else if (d.listen) {
      e.stopPropagation();
      if (musicBox.playing && musicBox._id === d.listen) { musicBox.stop(); musicBox._id = null; t.textContent = '▶ 试听'; }
      else { musicBox.play(d.listen); musicBox._id = d.listen; $('#panel').querySelectorAll('[data-listen]').forEach(b => b.textContent = '▶ 试听'); t.textContent = '■ 停止'; }
    }
    else if (d.music) { card.music = d.music; commit(); renderPanel(); }
    else if (d.envc) { card.env.color = d.envc; commit(); renderPanel(); }
    else if (d.seal) { card.env.seal = d.seal; commit(); renderPanel(); }
    else if (d.emb) { card.env.emblem = d.emb; commit(); renderPanel(); }
  });
  $('#panel').addEventListener('change', e => {
    const fx = e.target.dataset.fx; if (fx) { card.fx[fx] = e.target.checked; commit(); }
  });
  $('#panel').addEventListener('input', e => {
    const k = e.target.dataset.env; if (!k) return;
    card.env[k] = e.target.value; saveDraft(card);
    clearTimeout(drawEnvPreview.t); drawEnvPreview.t = setTimeout(() => { drawEnvPreview(); commit(); }, 250);
  });
  app.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; renderPanel(); } });

  function applyTemplate(tpl, pal) {
    for (const p of ['cover', 'back', 'floor']) {
      const oldInk = inkFor(card.tpl, card.pal, p), newInk = inkFor(tpl, pal, p);
      const oldPal = PALETTES[card.pal], newPal = PALETTES[pal];
      for (const it of card.pages[p]) if (it.k === 'tx') {
        if (it.c.toLowerCase() === oldInk.toLowerCase()) it.c = newInk;
        else if (it.c.toLowerCase() === oldPal.deep.toLowerCase() && !(tpl === 'night' && p !== 'floor')) it.c = newPal.deep;
        else if (tpl === 'night' && p !== 'floor' && it.c.toLowerCase() === oldPal.deep.toLowerCase()) it.c = '#fff3c4';
      }
    }
    card.tpl = tpl; card.pal = pal; commit(true); renderAll();
  }

  // ---------- 顶部按钮 ----------
  app.querySelector('.topbar').addEventListener('click', async e => {
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    if (act === 'undo' && hi > 0) restore(hi - 1);
    else if (act === 'redo' && hi < hist.length - 1) restore(hi + 1);
    else if (act === 'new') confirmModal('重新开始？', '当前的贺卡会被替换成默认样式（可以用“撤销”找回）。', '重新开始', () => { card = defaultCard(); selId = null; commit(true); renderAll(); });
    else if (act === 'preview') openPreview();
    else if (act === 'share') openShare();
    else if (act === 'video') openVideo();
  });
  app.querySelector('.right').addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'pv-cover') preview.setPreviewView('cover');
    else if (act === 'pv-inside') preview.setPreviewView('inside');
    else if (act === 'preview') openPreview();
  });

  function openPreview() {
    musicBox.stop();
    preview.running = false;
    mountViewer(JSON.parse(JSON.stringify(card)), {
      embedded: true, onClose: () => { preview.running = true; preview.last = performance.now(); const loop = () => { if (!preview.running) return; preview.raf = requestAnimationFrame(loop); preview.tick(); }; loop(); },
    });
  }

  async function openShare() {
    const code = await encodeCard(card);
    const url = location.origin + location.pathname + '#c=' + code;
    const m = modal(`<h2>🔗 分享链接</h2>
      <p>把这个链接发给对方，打开后就能看到带封蜡信封和立体卡片的动画。贺卡内容全部保存在链接里，不会上传到任何服务器。</p>
      <div class="link-box"><input readonly value="${attr(url)}"><button class="btn primary" data-m="copy">复制</button></div>
      ${location.protocol === 'file:' ? '<p style="color:#b8403b">⚠️ 你现在是直接打开的本地文件，链接只在这台电脑上有效。部署到 GitHub Pages 后生成的链接才能分享给别人。</p>' : ''}
      <div class="actions"><a class="btn" href="${attr(url)}" target="_blank" rel="noopener">在新标签页打开</a><button class="btn" data-m="close">关闭</button></div>`);
    const inp = m.el.querySelector('input'); inp.focus(); inp.select();
    m.el.addEventListener('click', async ev => {
      const a = ev.target.closest('[data-m]')?.dataset.m;
      if (a === 'copy') {
        try { await navigator.clipboard.writeText(url); toast('已复制，快去发给 TA 吧 🎁'); }
        catch { inp.select(); document.execCommand && document.execCommand('copy'); toast('已复制'); }
      } else if (a === 'close') m.close();
    });
  }

  function openVideo() {
    if (!recordingSupported()) { modal(`<h2>🎬 导出视频</h2><p>这个浏览器不支持在网页里录制视频，请换用最新版的 Chrome、Edge 或 Safari。</p><div class="actions"><button class="btn" data-m="close">知道了</button></div>`).bindClose(); return; }
    const sizes = { portrait: [720, 1280, '竖屏 9:16', '适合朋友圈、抖音、小红书'], square: [1080, 1080, '方形 1:1', '适合 Instagram、微信'], landscape: [1280, 720, '横屏 16:9', '适合电脑播放'] };
    let choice = 'portrait';
    const m = modal(`<h2>🎬 导出视频</h2>
      <p>会把“拆信封 → 卡片滑出 → 打开立起来”的整段动画连同音乐录成约 12 秒的视频。录制时请停留在这个页面。</p>
      <div class="aspect-opts">${Object.entries(sizes).map(([k, s]) => `<button data-asp="${k}" class="${k === choice ? 'active' : ''}"><b>${s[2]}</b><br><small>${s[3]}</small></button>`).join('')}</div>
      <div class="rec-stage hidden" id="recStage"></div>
      <div class="progress hidden" id="recProg"><i></i></div>
      <p id="recMsg" class="hidden"></p>
      <div class="actions" id="recActions"><button class="btn" data-m="close">取消</button><button class="btn primary" data-m="start">开始录制</button></div>`);
    let ctrl = null;
    m.el.addEventListener('click', async ev => {
      const asp = ev.target.closest('[data-asp]');
      if (asp) { choice = asp.dataset.asp; m.el.querySelectorAll('[data-asp]').forEach(b => b.classList.toggle('active', b === asp)); return; }
      const a = ev.target.closest('[data-m]')?.dataset.m;
      if (a === 'close') { if (ctrl) ctrl.abort(); m.close(); }
      else if (a === 'start') {
        const [w, h] = sizes[choice];
        const st = m.el.querySelector('#recStage'); st.classList.remove('hidden');
        st.style.aspectRatio = `${w}/${h}`; st.style.width = h > w ? 'min(100%, 280px)' : '100%';
        m.el.querySelector('.aspect-opts').classList.add('hidden');
        const prog = m.el.querySelector('#recProg'); prog.classList.remove('hidden');
        const msg = m.el.querySelector('#recMsg'); msg.classList.remove('hidden'); msg.textContent = '🔴 正在录制…请不要切换页面';
        m.el.querySelector('#recActions').innerHTML = '<button class="btn" data-m="close">取消</button>';
        musicBox.stop(); preview.running = false;
        ctrl = new AbortController();
        await ensureFonts(card);
        const res = await recordCard(JSON.parse(JSON.stringify(card)), { width: w, height: h, container: st, signal: ctrl.signal, onProgress: p => prog.firstElementChild.style.width = (p * 100).toFixed(1) + '%' });
        preview.running = true; preview.last = performance.now(); (function loop() { if (!preview.running) return; preview.raf = requestAnimationFrame(loop); preview.tick(); })();
        if (!res) return;
        const url = URL.createObjectURL(res.blob);
        st.innerHTML = `<video src="${url}" controls playsinline autoplay loop></video>`;
        prog.classList.add('hidden');
        msg.textContent = res.ext === 'mp4' ? '✅ 录好了！' : '✅ 录好了！（这个浏览器导出的是 WebM 格式，如需 MP4 可用 Chrome 或 Safari 新版录制）';
        const name = `圣诞贺卡${card.env.to ? '-' + card.env.to.replace(/[^\p{L}\p{N} _-]/gu, '') : ''}.${res.ext}`;
        m.el.querySelector('#recActions').innerHTML = `<button class="btn" data-m="close">关闭</button><a class="btn primary" href="${url}" download="${attr(name)}">⬇ 下载视频</a>`;
      }
    });
  }

  // ---------- 键盘 ----------
  window.addEventListener('keydown', e => {
    if (document.querySelector('.modal-bg, .viewer')) return;
    const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? (hi < hist.length - 1 && restore(hi + 1)) : (hi > 0 && restore(hi - 1)); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); if (hi < hist.length - 1) restore(hi + 1); return; }
    const it = sel(); if (!it) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeSel(); }
    else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); dupSel(); }
    else if (e.key === 'Enter' && it.k === 'tx') { e.preventDefault(); openInline(it); }
    else if (e.key === 'Escape') { selId = null; drawStage(); renderItemBar(); }
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault(); const st = e.shiftKey ? 0.02 : 0.004;
      if (e.key === 'ArrowLeft') it.x -= st; if (e.key === 'ArrowRight') it.x += st; if (e.key === 'ArrowUp') it.y -= st; if (e.key === 'ArrowDown') it.y += st;
      drawStage(); clearTimeout(keyT); keyT = setTimeout(commit, 300);
    }
  });
  let keyT;
  window.addEventListener('resize', () => drawStage());

  function renderAll() { renderPageTabs(); renderPanel(); drawStage(); renderItemBar(); }
  renderAll(); updateUndo();
  ensureFonts(card).then(() => { drawStage(); preview.setCard(card); });
  if (document.fonts) document.fonts.addEventListener?.('loadingdone', () => { drawStage(); });
}

// ---------- 小工具 ----------
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function attr(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
function loadDraft() { try { const s = localStorage.getItem(DRAFT_KEY); return s ? normalizeCard(JSON.parse(s)) : null; } catch { return null; } }
function saveDraft(card) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(card)); } catch { } }
function modal(html) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(bg);
  const m = { el: bg.firstElementChild, close: () => bg.remove(), bindClose() { m.el.addEventListener('click', e => { if (e.target.closest('[data-m=close]')) m.close(); }); return m; } };
  return m;
}
function confirmModal(title, text, okText, onOk) {
  const m = modal(`<h2>${title}</h2><p>${text}</p><div class="actions"><button class="btn" data-m="close">取消</button><button class="btn primary" data-m="ok">${okText}</button></div>`);
  m.el.addEventListener('click', e => { const a = e.target.closest('[data-m]')?.dataset.m; if (a === 'close') m.close(); if (a === 'ok') { m.close(); onOk(); } });
}
export function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}
