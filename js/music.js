// 音乐盒：用 Web Audio 实时合成公有领域的圣诞曲目（无版权录音）

const SONGS = {
  // 铃儿响叮当（副歌），C 大调，单位：拍
  jingle: {
    beat: 0.36,
    mel: 'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 ' +
      'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4 R 2',
    bass: 'C 4 C 4 C 4 C 4 F 4 C 4 D 4 G 4 C 4 C 4 C 4 C 4 F 4 C 4 G 4 C 4 R 2',
    bar: 4,
  },
  // 祝你圣诞快乐，3/4 拍
  wewish: {
    beat: 0.42,
    mel: 'G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 3 R 2',
    bass: 'R 1 C 3 F 3 D 3 G 3 E 3 F 3 G 3 C 3 R 2',
    bar: 3,
  },
  // 平安夜，6/8 拍（以四分音符为 1 拍）
  silent: {
    beat: 0.44,
    mel: 'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 ' +
      'A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 6 R 3',
    bass: 'C 3 C 3 C 3 C 3 G 3 G 3 C 3 C 3 F 3 F 3 C 3 C 3 F 3 F 3 C 3 C 3 G 3 G 3 C 3 C 3 C 3 G 3 C 6 R 3',
    bar: 3,
  },
};

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function freq(name) {
  const m = /^([A-G]#?)(\d)$/.exec(name); if (!m) return 0;
  return 440 * Math.pow(2, (NOTE[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
}
function parse(str) {
  const t = str.trim().split(/\s+/), out = [];
  for (let i = 0; i < t.length; i += 2) out.push([t[i], Number(t[i + 1])]);
  return out;
}

export class MusicBox {
  constructor() { this.ctx = null; this.playing = false; }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = 0.55;
      // 简单混响
      const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const conv = ctx.createConvolver(); conv.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.32;
      this.bus = ctx.createGain();
      this.bus.connect(this.master); this.bus.connect(conv); conv.connect(wet); wet.connect(this.master);
      this.master.connect(ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  // 录屏用：返回一个包含音乐的 MediaStream
  streamDestination() {
    const ctx = this.ensure(); if (!ctx) return null;
    if (!this.dest) { this.dest = ctx.createMediaStreamDestination(); this.master.connect(this.dest); }
    return this.dest.stream;
  }
  tone(f, when, dur, vol, isBass) {
    const ctx = this.ctx;
    const g = ctx.createGain(); g.connect(this.bus);
    const decay = isBass ? Math.min(1.4, dur * 1.2 + 0.3) : Math.min(2.2, 0.9 + dur * 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    const partials = isBass ? [[1, 1], [2, 0.25]] : [[1, 1], [3.0, 0.18], [4.16, 0.08], [2, 0.12]];
    for (const [m, a] of partials) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * m;
      const og = ctx.createGain(); og.gain.value = a;
      if (m > 2) { og.gain.setValueAtTime(a, when); og.gain.exponentialRampToValueAtTime(0.0001, when + 0.25); }
      o.connect(og); og.connect(g); o.start(when); o.stop(when + decay + 0.05);
    }
  }
  play(id) {
    this.stop();
    if (!SONGS[id]) return;
    const ctx = this.ensure(); if (!ctx) return;
    const song = SONGS[id];
    this.playing = true; this.song = song;
    this.mel = parse(song.mel); this.bass = parse(song.bass);
    const start = ctx.currentTime + 0.12;
    this.mi = 0; this.bi = 0; this.mt = start; this.bt = start;
    const sched = () => {
      if (!this.playing) return;
      const horizon = ctx.currentTime + 0.6;
      while (this.mt < horizon) {
        const [n, b] = this.mel[this.mi]; const d = b * song.beat;
        if (n !== 'R') this.tone(freq(n), this.mt, d, 0.22, false);
        this.mt += d; this.mi = (this.mi + 1) % this.mel.length;
        if (this.mi === 0) { this.bt = this.mt; this.bi = 0; }
      }
      while (this.bt < horizon && this.bi < this.bass.length) {
        const [n, b] = this.bass[this.bi]; const d = b * song.beat;
        if (n !== 'R') {
          this.tone(freq(n + '3'), this.bt, d, 0.11, true);
          if (b >= 2) this.tone(freq(n + '3') * 1.5, this.bt + song.beat * (song.bar === 3 ? 1 : 2), d / 2, 0.07, true);
        }
        this.bt += d; this.bi++;
      }
      this.timer = setTimeout(sched, 150);
    };
    sched();
  }
  stop() { this.playing = false; clearTimeout(this.timer); }
  // sound effects for tapping stickers
  sfx(kind) {
    const ctx = this.ensure(); if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    if (kind === 'jingle') { [1568, 1976, 2349, 1976].forEach((f, i) => this.tone(f, t + i * 0.06, 0.25, 0.07, false)); return; }
    if (kind === 'chime') { [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(f, t + i * 0.08, 0.4, 0.07, false)); return; }
    const o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(this.bus);
    o.type = kind === 'wobble' ? 'triangle' : 'sine';
    if (kind === 'boing') { o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.12); o.frequency.exponentialRampToValueAtTime(330, t + 0.3); }
    else if (kind === 'wobble') { o.frequency.setValueAtTime(420, t); for (let i = 1; i <= 6; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 520 : 400, t + i * 0.05); }
    else { o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(1300, t + 0.08); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.start(t); o.stop(t + 0.4);
  }
  // little "ding" when a charm is pulled
  ding(pitch = 1) {
    const ctx = this.ensure(); if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    this.tone(1318.5 * pitch, t, 0.3, 0.12, false); this.tone(1975.5 * pitch, t + 0.07, 0.3, 0.08, false);
  }
  setMuted(m) { if (this.master) this.master.gain.value = m ? 0 : 0.55; }
}

export const musicBox = new MusicBox();
