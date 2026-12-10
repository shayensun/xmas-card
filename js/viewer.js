// 观看模式：收件人打开链接看到的页面（编辑器的“预览”也用它）
import { CardScene, SEQ_END } from './scene3d.js';
import { loadStickers, ensureFonts } from './render2d.js';
import { musicBox } from './music.js';

export async function mountViewer(card, { embedded = false, onClose } = {}) {
  const root = document.createElement('div');
  root.className = 'viewer';
  root.innerHTML = `
    <div class="gl"><canvas></canvas></div>
    <div class="title-top">${card.env.to ? `给 ${escapeHTML(card.env.to)} 的圣诞贺卡` : '有一封圣诞贺卡寄给你'}</div>
    <div class="hint">轻点封蜡，拆开信封 ✉</div>
    <div class="bar" style="opacity:0;pointer-events:none">
      <button class="btn" data-act="replay">↺ 再看一次</button>
      <button class="btn" data-act="mute">🔊 音乐</button>
      ${embedded ? '' : '<a class="btn primary" data-act="make" href="./">✏️ 我也做一张</a>'}
    </div>
    ${embedded ? '<button class="btn close" data-act="close">✕ 关闭预览</button>' : ''}
    <div class="loading"><div>✉️</div>正在把贺卡装进信封…</div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);

  await loadStickers();
  await ensureFonts(card);
  const scene = new CardScene($('canvas'), { mode: 'viewer' });
  await scene.setCard(card);
  setTimeout(() => { $('.loading').style.opacity = 0; setTimeout(() => $('.loading').remove(), 500); }, 250);

  let muted = false, barShown = false;
  const hint = $('.hint'), bar = $('.bar'), title = $('.title-top');
  const start = () => {
    if (scene.seqStart != null) return;
    scene.play();
    if (card.music !== 'none') musicBox.play(card.music);
    hint.style.opacity = 0; title.style.opacity = 0;
  };
  const timer = setInterval(() => {
    if (!barShown && scene.seqTime > SEQ_END - 0.4) { barShown = true; bar.style.opacity = 1; bar.style.pointerEvents = 'auto'; }
  }, 200);

  // 点击开信 / 拖动旋转
  const gl = $('.gl');
  let down = null;
  gl.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, moved: false }; gl.setPointerCapture(e.pointerId); });
  gl.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - down.x; if (Math.abs(dx) > 4) down.moved = true;
    if (scene.isOpened && down.moved) { scene.dragging = true; scene.dragBy(e.movementX || 0); }
  });
  const up = () => { if (down && !down.moved) start(); down = null; scene.dragging = false; };
  gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', () => { down = null; scene.dragging = false; });
  const onKey = e => { if (e.key === 'Enter' || e.key === ' ') start(); if (e.key === 'Escape' && embedded) close(); };
  window.addEventListener('keydown', onKey);

  root.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'replay') {
      scene.resetSeq(); barShown = false; bar.style.opacity = 0; bar.style.pointerEvents = 'none';
      musicBox.stop(); setTimeout(start, 700);
    } else if (act === 'mute') {
      muted = !muted; musicBox.setMuted(muted); e.target.closest('button').textContent = muted ? '🔇 静音' : '🔊 音乐';
    } else if (act === 'close') close();
  });
  function close() {
    clearInterval(timer); musicBox.stop(); musicBox.setMuted(false); window.removeEventListener('keydown', onKey);
    scene.dispose(); root.remove(); onClose && onClose();
  }
  return { close, scene };
}

function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
