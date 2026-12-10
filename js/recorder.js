// Video export: records the opening animation, then pulls every charm (music, lights, snow, sparkle).
import { CardScene, SEQ_END } from './scene3d.js';
import { musicBox } from './music.js';
import { charmHandler } from './viewer.js';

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
  scene.onCharm = charmHandler();

  const tracks = [...canvas.captureStream(30).getVideoTracks()];
  const audio = musicBox.streamDestination();
  if (audio) tracks.push(...audio.getAudioTracks());
  const mime = pickMime();
  const rec = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: 8_000_000 } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(r => { rec.onstop = r; });

  const lead = 1.2, tail = 6.5, total = lead + SEQ_END + tail;
  // charm pulls, in seconds after the envelope starts opening
  const pulls = [[SEQ_END + 0.2, 0], [SEQ_END + 1.0, 1], [SEQ_END + 1.8, 2], [SEQ_END + 2.6, 3]];
  await new Promise(r => setTimeout(r, 300));
  rec.start(250);
  // follow the scene's own clock so slow devices don't cut the animation short
  const s0 = scene.time;
  let started = false, cancelled = false, next = 0;
  await new Promise(resolve => {
    const iv = setInterval(() => {
      const el = scene.time - s0;
      if (!started && el >= lead) { started = true; scene.play(); }
      if (started && next < pulls.length && scene.seqTime >= pulls[next][0]) { scene.autoPull(pulls[next][1]); next++; }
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
