// 录制视频：把开信动画 + 音乐盒音乐录成一个视频文件（全部在浏览器里完成）
import { CardScene, SEQ_END } from './scene3d.js';
import { musicBox } from './music.js';

export function recordingSupported() {
  return typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
}
function pickMime() {
  const list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return list.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || '';
}

export async function recordCard(card, { width, height, container, onProgress, signal }) {
  const canvas = document.createElement('canvas');
  container.innerHTML = ''; container.appendChild(canvas);
  const scene = new CardScene(canvas, { mode: 'viewer', fixedSize: [width, height], pixelRatio: 1, maxDt: 0.25 });
  canvas.style.width = '100%'; canvas.style.height = '100%';
  await scene.setCard(card);

  const tracks = [...canvas.captureStream(30).getVideoTracks()];
  if (card.music !== 'none') {
    const audio = musicBox.streamDestination();
    if (audio) tracks.push(...audio.getAudioTracks());
  }
  const mime = pickMime();
  const rec = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: 8_000_000 } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(r => { rec.onstop = r; });

  const lead = 1.3, tail = 4.2, total = lead + SEQ_END + tail;
  await new Promise(r => setTimeout(r, 300)); // 等第一帧渲染
  rec.start(250);
  // 以场景自身的时钟为准（设备较慢时动画不会被截断）
  const s0 = scene.time;
  let started = false, cancelled = false;
  await new Promise(resolve => {
    const iv = setInterval(() => {
      const el = scene.time - s0;
      if (!started && el >= lead) { started = true; scene.play(); if (card.music !== 'none') musicBox.play(card.music); }
      onProgress && onProgress(Math.min(1, el / total));
      if (signal && signal.aborted) cancelled = true;
      if (el >= total || cancelled) { clearInterval(iv); resolve(); }
    }, 40);
  });
  rec.stop(); musicBox.stop();
  await stopped;
  scene.dispose();
  if (cancelled) return null;
  const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
  return { blob: new Blob(chunks, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm' };
}
