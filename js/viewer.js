// Viewer: what the recipient sees when they open the link.
import { CardScene, SEQ_END } from './scene3d.js';
import { loadStickers, ensureFonts } from './render2d.js';
import { musicBox } from './music.js';
import { stickerSVG } from './stickers.js';

// Shared pointer handling for a viewer-mode scene:
// tap = open the envelope; drag a charm down = pull it; drag elsewhere = turn the card.
export function bindSceneInput(scene, el, { onStart, onContinue } = {}) {
  let down = null;
  const onDown = e => {
    const ci = scene.pickCharm(e.clientX, e.clientY);
    down = { x: e.clientX, y: e.clientY, moved: false, charm: ci };
    if (ci >= 0) scene.pullStart(ci);
    el.setPointerCapture?.(e.pointerId);
  };
  const onMove = e => {
    if (!down) {
      el.style.cursor = scene.pickCharm(e.clientX, e.clientY) >= 0 ? 'grab' : (scene.seqStart == null ? 'pointer' : 'default');
      return;
    }
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 5) down.moved = true;
    if (down.charm >= 0) scene.pullMove(down.charm, dy);
    else if (scene.isOpened && down.moved) { scene.dragging = true; scene.dragBy(e.movementX || 0, e.movementY || 0); }
  };
  const onUp = () => {
    if (!down) return;
    if (down.charm >= 0) scene.pullEnd(down.charm, !down.moved);
    else if (!down.moved) {
      if (scene.mode === 'viewer' && scene.seqStart == null) onStart && onStart();
      else if (scene.holding) { scene.continueOpen(); onContinue && onContinue(); }
      else scene.tapAt(down.x, down.y);
    }
    down = null; scene.dragging = false;
  };
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', () => { if (down && down.charm >= 0) scene.pullEnd(down.charm); down = null; scene.dragging = false; });
}

// Pull-cord charms in the top-left corner of the page: pull (or tap) to switch music / lights / snow / sparkle
export function mountCharms(container, scene) {
  const el = document.createElement('div'); el.className = 'charms';
  const items = [['music', 'bell', 'Music'], ['lights', 'bulb', 'Lights'], ['snow', 'snowflake', 'Snow'], ['sparkle', 'star', 'Sparkle']];
  el.innerHTML = items.map(([id, st, label], i) => `<div class="charm" data-fx="${id}" style="--len:${[34, 52, 42, 28][i]}px;--d:${i * 0.4}s">
      <i class="cord"></i><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSVG(st))}" alt="${label}" draggable="false"><b>${label}</b></div>`).join('');
  container.appendChild(el);
  const sync = () => el.querySelectorAll('.charm').forEach(c => c.classList.toggle('off', !scene.fx[c.dataset.fx]));
  el.querySelectorAll('.charm').forEach(c => {
    let y0 = null, pulled = 0;
    c.addEventListener('pointerdown', e => { e.stopPropagation(); y0 = e.clientY; pulled = 0; c.setPointerCapture(e.pointerId); c.classList.add('drag'); });
    c.addEventListener('pointermove', e => { if (y0 == null) return; pulled = Math.max(0, Math.min(46, e.clientY - y0)); c.style.setProperty('--pull', pulled + 'px'); });
    const up = () => {
      if (y0 == null) return; y0 = null; c.classList.remove('drag'); c.style.setProperty('--pull', '0px');
      c.classList.remove('boing'); void c.offsetWidth; c.classList.add('boing');
      scene.toggleFx(c.dataset.fx); sync();
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { y0 = null; c.classList.remove('drag'); c.style.setProperty('--pull', '0px'); });
  });
  const iv = setInterval(() => { el.classList.toggle('show', scene.isOpened); sync(); }, 250);
  return { el, sync, destroy: () => { clearInterval(iv); el.remove(); } };
}

// Sticker taps → little sound effects
export function tapHandler() { return (res) => musicBox.sfx(res.sound); }

// Charm → effect: music needs the music box, everything else lives in the scene
export function charmHandler() {
  return (id, on) => {
    musicBox.ding(id === 'music' ? 1 : 1.12);
    if (id === 'music') { if (on) musicBox.play('jingle'); else musicBox.stop(); }
  };
}
// Paper sounds: the envelope opening, then the card opening
export function bindPaperSounds(scene) { scene.onEnvelope = () => musicBox.sfx('envelope'); scene.onCardOpen = () => musicBox.sfx('cardOpen'); }
// When the card opens everything is on — start the music too
export function autoFxHandler() { return () => musicBox.play('jingle'); }

export async function mountViewer(card) {
  const root = document.createElement('div');
  root.className = 'viewer';
  root.innerHTML = `
    <div class="gl"><canvas></canvas></div>
    <div class="title-top">${card.env.to ? `A Christmas card for ${escapeHTML(card.env.to)}` : 'A Christmas card for you'}</div>
    <div class="hint">Tap the wax seal to open ✉</div>
    <div class="bar" style="opacity:0;pointer-events:none">
      <button class="btn" data-act="replay">↺ Replay</button>
      <a class="btn primary" href="./">✏️ Make your own</a>
    </div>
    <div class="loading"><div>✉️</div>Sealing your card…</div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);

  await loadStickers();
  await ensureFonts(card);
  const scene = new CardScene($('canvas'), { mode: 'viewer' });
  await scene.setCard(card);
  scene.onCharm = charmHandler();
  scene.onTap = tapHandler();
  scene.onAutoFx = autoFxHandler();
  bindPaperSounds(scene);
  scene.onHold = () => { hint.textContent = 'Tap the card to open it 💌'; hint.style.opacity = 1; };
  window.__viewerScene = scene; // handy for debugging
  setTimeout(() => { $('.loading').style.opacity = 0; setTimeout(() => $('.loading').remove(), 500); }, 250);

  const hint = $('.hint'), bar = $('.bar'), title = $('.title-top');
  let pulled = false;
  const start = () => {
    if (scene.seqStart != null) return;
    musicBox.ensure();
    scene.play();
    hint.style.opacity = 0; title.style.opacity = 0;
  };
  const prev = scene.onCharm;
  scene.onCharm = (id, on) => { prev(id, on); if (!pulled) { pulled = true; title.style.opacity = 0; } };
  let shown = false;
  setInterval(() => {
    if (!shown && scene.seqTime > SEQ_END - 0.2) {
      shown = true; bar.style.opacity = 1; bar.style.pointerEvents = 'auto';
      if (!pulled) { title.textContent = 'Tap the characters ✨'; title.style.opacity = 1; }
    }
  }, 200);
  bindSceneInput(scene, $('.gl'), { onStart: start, onContinue: () => { hint.style.opacity = 0; } });
  mountCharms(root, scene);
  window.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(); });

  root.addEventListener('click', e => {
    if (e.target.closest('[data-act=replay]')) {
      scene.resetSeq(); musicBox.stop(); shown = false; pulled = false;
      bar.style.opacity = 0; bar.style.pointerEvents = 'none';
      hint.textContent = 'Tap the wax seal to open ✉'; hint.style.opacity = 1; title.style.opacity = 0;
    }
  });
  return { scene };
}

export function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
