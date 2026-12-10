// 3D 场景：封蜡信封、立体弹出贺卡、飘雪、灯串、闪光，以及整套开信动画
import * as THREE from '../vendor/three.module.js';
import { PAGE_W, PAGE_H, PALETTES } from './data.js';
import {
  makeCanvas, renderPage, renderCardBack, renderEnvFront, renderEnvLining, renderEnvFlap, renderSeal,
  renderSceneBg, getSticker, ENV_TEX_W, ENV_TEX_H, FLAP_RATIO, starPath2D,
} from './render2d.js';

const CW = 1.6, CD = 1.2, T = 0.012;           // 卡片宽、深（高）、厚
const E_W = 1.84, E_H = 1.39, FH = E_H * FLAP_RATIO;
const ENV_Y = 0.74;
export const OPEN = 1.72;                        // 打开角度（约 98°）
export const SEQ_END = 6.9;                      // 开信动画总时长（秒）

const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (s, a, b) => clamp01((s - a) / (b - a));
const eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const ein = t => t * t * t;
const eout = t => 1 - Math.pow(1 - t, 3);
const back = (t, c = 1.4) => 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
const lerp = (a, b, t) => a + (b - a) * t;

function canvasTex(canvas, renderer) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
function glowTexture() {
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function flakeTexture() {
  const c = makeCanvas(64, 64), x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sparkTexture() {
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 40);
  g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(1, 'rgba(255,220,140,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(255,248,214,1)'; starPath2D(x, 64, 64, 60, 9, 4, 0); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// 不规则的封蜡外形，并沿中线裂成两半
function sealShapes(r) {
  const N = 48, pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rad = r * (1 + 0.055 * Math.sin(a * 5 + 0.7) + 0.035 * Math.sin(a * 9 + 2.1) + 0.02 * Math.sin(a * 13));
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad, a]);
  }
  const crack = [];
  const M = 7;
  for (let i = 0; i <= M; i++) {
    const y = lerp(r * 1.1, -r * 1.1, i / M);
    crack.push([i === 0 || i === M ? 0 : (i % 2 ? 1 : -1) * r * 0.12, y]);
  }
  const right = new THREE.Shape(), left = new THREE.Shape();
  // 右半：从顶部沿外缘顺时针到底部，再沿裂缝回到顶部
  const R = pts.filter(p => Math.cos(p[2]) >= -0.0001 || false).filter(p => p[0] >= 0);
  const L = pts.filter(p => p[0] < 0);
  const sortA = (arr, f) => arr.slice().sort((p, q) => f(p) - f(q));
  const rArc = sortA(R, p => -Math.atan2(p[1], p[0]) );
  const lArc = sortA(L, p => { let a = Math.atan2(p[1], p[0]); if (a < 0) a += Math.PI * 2; return a; });
  right.moveTo(crack[0][0], crack[0][1]);
  for (const p of rArc) right.lineTo(p[0], p[1]);
  for (let i = M; i >= 0; i--) right.lineTo(crack[i][0], crack[i][1]);
  left.moveTo(crack[0][0], crack[0][1]);
  for (const p of lArc) left.lineTo(p[0], p[1]);
  for (let i = M; i >= 0; i--) left.lineTo(crack[i][0], crack[i][1]);
  return [left, right];
}

export class CardScene {
  constructor(canvas, opts = {}) {
    this.mode = opts.mode || 'viewer';
    this.canvas = canvas;
    this.fixedSize = opts.fixedSize || null;
    this.maxDt = opts.maxDt || 0.05;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: !!opts.preserve });
    r.setPixelRatio(opts.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;

    const sc = this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);

    sc.add(new THREE.HemisphereLight(0xfff3e4, 0x9a7a6a, 1.55));
    const key = this.key = new THREE.DirectionalLight(0xfff1de, 1.55);
    key.position.set(-1.3, 3.2, 2.6); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.2, near: 0.5, far: 10 });
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.015; key.shadow.radius = 5;
    sc.add(key);
    const fill = new THREE.DirectionalLight(0xffd9b8, 0.35); fill.position.set(2, 1.2, 2); sc.add(fill);
    const front = new THREE.DirectionalLight(0xfff4e8, 0.6); front.position.set(0, 1.2, 4); sc.add(front);

    const ground = this.ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.32, color: 0x2a1408 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; sc.add(ground);

    this.textures = {};
    this.canvases = {
      cover: makeCanvas(PAGE_W, PAGE_H), back: makeCanvas(PAGE_W, PAGE_H), floor: makeCanvas(PAGE_W, PAGE_H),
      cardBack: makeCanvas(800, 600), envFront: makeCanvas(ENV_TEX_W, ENV_TEX_H), envLining: makeCanvas(900, 680),
      flapOut: makeCanvas(ENV_TEX_W, Math.round(ENV_TEX_H * FLAP_RATIO)), flapIn: makeCanvas(ENV_TEX_W, Math.round(ENV_TEX_H * FLAP_RATIO)),
      seal: makeCanvas(512, 512), sealBump: makeCanvas(512, 512), bg: makeCanvas(1024, 1024),
    };
    for (const k in this.canvases) this.textures[k] = canvasTex(this.canvases[k], r);
    this.textures.sealBump.colorSpace = THREE.NoColorSpace;
    sc.background = this.textures.bg;

    this.buildCard();
    if (this.mode === 'viewer') this.buildEnvelope();
    this.buildLights();
    this.buildSnow();
    this.buildSparkles();

    // 状态
    this.seqStart = null;   // 开信动画开始时刻
    this.userYaw = 0; this.yawVel = 0; this.dragging = false;
    this.preview = { open: 1, upright: 0, openTarget: 1, uprightTarget: 0 };
    this.theta = this.mode === 'preview' ? OPEN : 0;
    this.time = 0; this.last = performance.now();
    this.running = true;
    this.resize();
    if (!this.fixedSize && typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement || canvas);
    }
    const loop = () => { if (!this.running) return; this.raf = requestAnimationFrame(loop); this.tick(); };
    loop();
  }

  // ---------- 构建 ----------
  buildCard() {
    const tx = this.textures;
    const paper = this.paperMat = new THREE.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.95 });
    const pageMat = map => new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0 });
    const card = this.card = new THREE.Group(); this.scene.add(card);

    // 底座（内页·下）
    const base = new THREE.Mesh(new THREE.BoxGeometry(CW, T, CD), paper);
    base.position.y = -T / 2; base.castShadow = true; base.receiveShadow = true; card.add(base);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), pageMat(tx.floor));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.0008; floor.receiveShadow = true; card.add(floor);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), pageMat(tx.cardBack));
    under.rotation.x = Math.PI / 2; under.position.y = -T - 0.0008; card.add(under);

    // 上翻页（内页·上 + 封面）
    const flap = this.flap = new THREE.Group();
    flap.position.set(0, 0.003, -CD / 2); card.add(flap);
    const fbox = new THREE.Mesh(new THREE.BoxGeometry(CW, CD, T), paper);
    fbox.position.set(0, CD / 2, -T / 2 - 0.0004); fbox.castShadow = true; fbox.receiveShadow = true; flap.add(fbox);
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), pageMat(tx.back));
    inside.position.set(0, CD / 2, 0.0005); inside.receiveShadow = true; flap.add(inside);
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), pageMat(tx.cover));
    cover.position.set(0, CD / 2, -T - 0.0012); cover.rotation.x = Math.PI; cover.receiveShadow = true; flap.add(cover);

    this.pops = new THREE.Group(); card.add(this.pops);
    this.popTex = {};
  }

  buildPops(card) {
    for (const ch of [...this.pops.children]) { this.pops.remove(ch); ch.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    const items = card.pages.floor.filter(it => it.k === 'st' && it.pop && getSticker(it.st));
    const list = items.map(it => {
      const sc = getSticker(it.st);
      if (!this.popTex[it.st]) this.popTex[it.st] = { front: canvasTex(sc.cut, this.renderer), back: canvasTex(sc.back, this.renderer) };
      let pw = it.s * CW, ph = pw * sc.ratio;
      const maxH = CD * 0.9; if (ph > maxH) { pw *= maxH / ph; ph = maxH; }
      // 贴图包含白边，几何尺寸也相应放大
      const k = sc.cut.width / sc.cw; const gw = pw * k, gh = ph * (sc.cut.height / sc.ch);
      const ihFrac = (it.s * PAGE_W * sc.ratio) / PAGE_H;
      const z = Math.min(CD / 2 - 0.03, -CD / 2 + (it.y + ihFrac / 2) * CD);
      return { it, gw, gh, ph, x: (it.x - 0.5) * CW, z, tex: this.popTex[it.st], k: (sc.cut.height - sc.ch) / 2 / sc.cut.height };
    }).sort((a, b) => a.z - b.z);
    list.forEach((p, i) => {
      const g = new THREE.Group(); g.position.set(p.x, 0.001, p.z);
      const geo = new THREE.PlaneGeometry(p.gw, p.gh); geo.translate(0, p.gh / 2 - p.gh * p.k, 0);
      const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: p.tex.front, alphaTest: 0.5, roughness: 0.85, shadowSide: THREE.DoubleSide }));
      front.castShadow = true; front.receiveShadow = true;
      const backM = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: p.tex.back, alphaTest: 0.5, roughness: 0.95 }));
      backM.rotation.y = Math.PI; backM.position.z = -0.002;
      if (p.it.fl) { front.scale.x = -1; backM.scale.x = -1; }
      g.add(front, backM);
      // 底部小折片，像真的立体卡片
      const tab = new THREE.Mesh(new THREE.PlaneGeometry(p.gw * 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0xf3ece0, roughness: 0.95 }));
      tab.rotation.x = -Math.PI / 2; tab.position.set(0, 0.0012, -0.026); tab.receiveShadow = true;
      g.userData = { delay: list.length > 1 ? 0.15 + 0.32 * (i / (list.length - 1)) : 0.25, tab };
      this.pops.add(g); this.pops.add(tab); tab.position.x = p.x; tab.position.z = p.z - 0.026;
    });
  }

  buildEnvelope() {
    const tx = this.textures; const env = this.env = new THREE.Group(); this.scene.add(env);
    const lining = new THREE.Mesh(new THREE.PlaneGeometry(E_W, E_H), new THREE.MeshStandardMaterial({ map: tx.envLining, roughness: 0.9 }));
    lining.position.z = -0.045; lining.castShadow = true; env.add(lining);
    this.envBackMat = new THREE.MeshStandardMaterial({ color: 0xf4e3c6, roughness: 0.9 });
    const backSide = new THREE.Mesh(new THREE.PlaneGeometry(E_W, E_H), this.envBackMat);
    backSide.rotation.y = Math.PI; backSide.position.z = -0.047; env.add(backSide);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(E_W, E_H), new THREE.MeshStandardMaterial({ map: tx.envFront, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide }));
    front.position.z = 0.04; front.castShadow = true; front.receiveShadow = true; env.add(front);

    const flap = this.envFlap = new THREE.Group(); flap.position.set(0, E_H / 2, 0.046); env.add(flap);
    const fg = new THREE.PlaneGeometry(E_W, FH); fg.translate(0, -FH / 2, 0);
    const fo = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: tx.flapOut, alphaTest: 0.5, roughness: 0.85 }));
    fo.castShadow = true; fo.receiveShadow = true; flap.add(fo);
    const fi = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: tx.flapIn, alphaTest: 0.5, roughness: 0.9 }));
    fi.rotation.y = Math.PI; fi.scale.x = -1; flap.add(fi);
    fi.scale.x = 1;

    // 封蜡（两半）
    const seal = this.seal = new THREE.Group(); seal.position.set(0, E_H / 2 - FH + 0.13, 0.058); env.add(seal);
    const R = 0.15;
    const sealMat = new THREE.MeshStandardMaterial({ map: tx.seal, bumpMap: tx.sealBump, bumpScale: 2.2, roughness: 0.32, metalness: 0.05, transparent: true });
    tx.seal.repeat.set(1 / (2 * R * 1.2), 1 / (2 * R * 1.2)); tx.seal.offset.set(0.5, 0.5);
    tx.sealBump.repeat.copy(tx.seal.repeat); tx.sealBump.offset.copy(tx.seal.offset);
    tx.seal.wrapS = tx.seal.wrapT = tx.sealBump.wrapS = tx.sealBump.wrapT = THREE.ClampToEdgeWrapping;
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x9a2a26, roughness: 0.4, transparent: true });
    this.sealMats = [sealMat, sideMat];
    this.sealHalves = sealShapes(R).map((shape, i) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.014, bevelSegments: 4, curveSegments: 6 });
      const m = new THREE.Mesh(geo, [sealMat, sideMat]); m.castShadow = true; seal.add(m);
      return m;
    });
  }

  buildLights() {
    const g = this.lightString = new THREE.Group(); this.flap.add(g);
    const pts = [];
    const swoops = 3, y0 = CD - 0.07, sag = 0.09;
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, x = lerp(-CW / 2 + 0.05, CW / 2 - 0.05, u);
      const f = (u * swoops) % 1;
      pts.push(new THREE.Vector3(x, y0 - sag * Math.sin(Math.PI * f), 0.012));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0035, 5), new THREE.MeshStandardMaterial({ color: 0x2f5a3a, roughness: 0.6 }));
    g.add(wire);
    const cols = [0xff6b5e, 0xffd25e, 0x7fdc8f, 0x7fb8ff, 0xff9ed2];
    const glow = glowTexture();
    this.bulbs = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const p = curve.getPoint((i + 0.5) / n);
      const color = new THREE.Color(cols[i % cols.length]);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), new THREE.MeshBasicMaterial({ color }));
      bulb.position.set(p.x, p.y - 0.018, p.z + 0.006); bulb.scale.y = 1.3;
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
      halo.scale.set(0.15, 0.15, 1); halo.position.copy(bulb.position); halo.position.z += 0.01;
      g.add(bulb, halo);
      this.bulbs.push({ bulb, halo, color, phase: i * 1.7 });
    }
  }

  buildSnow() {
    const N = this.mode === 'preview' ? 260 : 520;
    const pos = new Float32Array(N * 3); this.snowVel = [];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6; pos[i * 3 + 1] = Math.random() * 4 - 0.6; pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.4;
      this.snowVel.push({ v: 0.12 + Math.random() * 0.2, ph: Math.random() * 6.28, a: 0.05 + Math.random() * 0.12 });
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.snow = new THREE.Points(geo, new THREE.PointsMaterial({ map: flakeTexture(), size: 0.045, transparent: true, depthWrite: false, opacity: 0.9 }));
    this.scene.add(this.snow);
  }

  buildSparkles() {
    const g = this.sparkles = new THREE.Group(); this.scene.add(g);
    const tex = sparkTexture();
    const r = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      const side = i % 2 ? 1 : -1;
      s.position.set(side * r(0.55, 1.25), r(0.1, 1.55), r(-0.7, 0.6));
      s.userData = { base: r(0.05, 0.12), ph: r(0, 6.28), sp: r(1.5, 3.5) };
      g.add(s);
    }
  }

  // ---------- 数据 ----------
  async setCard(card) {
    this.card_ = card;
    const c = this.canvases, t = this.textures;
    renderPage(c.cover.getContext('2d'), card, 'cover', { forTexture: true });
    renderPage(c.back.getContext('2d'), card, 'back', { forTexture: true });
    renderPage(c.floor.getContext('2d'), card, 'floor', { forTexture: true });
    renderCardBack(c.cardBack.getContext('2d'), card);
    for (const k of ['cover', 'back', 'floor', 'cardBack']) t[k].needsUpdate = true;
    this.paperMat.color.set(PALETTES[card.pal].paper);
    if (this.env) {
      renderEnvFront(c.envFront.getContext('2d'), card);
      renderEnvLining(c.envLining.getContext('2d'), card);
      renderEnvFlap(c.flapOut.getContext('2d'), card, false);
      renderEnvFlap(c.flapIn.getContext('2d'), card, true);
      renderSeal(c.seal, c.sealBump, card);
      for (const k of ['envFront', 'envLining', 'flapOut', 'flapIn', 'seal', 'sealBump']) t[k].needsUpdate = true;
      const sealCol = new THREE.Color(getComputedSealColor(card));
      this.sealMats[1].color.copy(sealCol).multiplyScalar(0.85);
      this.envBackMat.color.set(getEnvColor(card));
    }
    this.buildPops(card);
    this.lightString.visible = !!card.fx.lights;
    this.snow.visible = !!card.fx.snow;
    this.sparkles.visible = !!card.fx.sparkle;
    this.drawBg();
  }
  updatePages(card) { // 编辑时的快速更新
    this.card_ = card;
    const c = this.canvases, t = this.textures;
    for (const p of ['cover', 'back', 'floor']) { renderPage(c[p].getContext('2d'), card, p, { forTexture: true }); t[p].needsUpdate = true; }
    renderCardBack(c.cardBack.getContext('2d'), card); t.cardBack.needsUpdate = true;
    this.paperMat.color.set(PALETTES[card.pal].paper);
    this.buildPops(card);
    this.lightString.visible = !!card.fx.lights; this.snow.visible = !!card.fx.snow; this.sparkles.visible = !!card.fx.sparkle;
    this.drawBg();
  }
  drawBg() {
    if (!this.card_) return;
    const a = this.aspect || 1, c = this.canvases.bg;
    c.width = a >= 1 ? 1024 : Math.round(1024 * a); c.height = a >= 1 ? Math.round(1024 / a) : 1024;
    renderSceneBg(c.getContext('2d'), this.card_);
    this.textures.bg.dispose(); this.textures.bg.needsUpdate = true;
  }

  resize() {
    let w, h;
    if (this.fixedSize) [w, h] = this.fixedSize;
    else { const el = this.canvas.parentElement || this.canvas; w = el.clientWidth || 300; h = el.clientHeight || 300; }
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.aspect = w / h;
    this.renderer.setSize(w, h, !this.fixedSize ? false : false);
    if (!this.fixedSize) { this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px'; }
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.drawBg();
  }

  // ---------- 控制 ----------
  play(at = 0) { this.seqStart = this.time - at; }
  resetSeq() { this.seqStart = null; this.userYaw = 0; }
  get seqTime() { return this.seqStart == null ? -1 : this.time - this.seqStart; }
  get isOpened() { return this.seqTime >= SEQ_END - 0.6; }
  setPreviewView(view) { // 'cover' | 'inside'
    this.preview.openTarget = view === 'cover' ? 0 : 1;
    this.preview.uprightTarget = view === 'cover' ? 1 : 0;
  }
  dragBy(dx) { this.userYaw = Math.max(-0.75, Math.min(0.75, this.userYaw + dx * 0.006)); }

  // ---------- 动画 ----------
  frameCamera(target, dir, halfW, halfH) {
    const cam = this.camera, f = Math.tan(cam.fov * Math.PI / 360);
    const dist = Math.max(halfH / f, halfW / (f * cam.aspect));
    cam.position.copy(dir).normalize().multiplyScalar(dist).add(target);
    cam.lookAt(target);
  }

  tick() {
    const now = performance.now();
    const dt = Math.min(this.maxDt, (now - this.last) / 1000); this.last = now; this.time += dt;
    const t = this.time;
    if (this.mode === 'viewer') this.animateViewer(t);
    else this.animatePreview(t, dt);
    this.animateFx(t, dt);
    this.renderer.render(this.scene, this.camera);
  }

  applyTheta(theta, lightsK = 1) {
    this.theta = theta;
    this.flap.rotation.x = Math.PI / 2 - theta;
    const prog = theta / OPEN;
    for (const g of this.pops.children) {
      const d = g.userData; if (d.delay == null) continue;
      const pp = clamp01((prog - d.delay) / 0.5);
      const e = pp <= 0 ? 0 : eio(pp) + 0.14 * Math.sin(Math.PI * pp) * pp;
      g.visible = pp > 0.001;
      g.rotation.x = -(Math.PI / 2) * (1 - e);
      g.scale.y = Math.max(0.001, 0.25 + 0.75 * Math.min(1.05, e));
      if (d.tab) d.tab.visible = pp > 0.001;
    }
    this.lightString.visible = !!(this.card_ && this.card_.fx.lights) && theta > 1.0;
    this.lightsK = lightsK;
  }

  animatePreview(t, dt) {
    const p = this.preview, k = 1 - Math.exp(-dt * 4);
    p.open += (p.openTarget - p.open) * k; p.upright += (p.uprightTarget - p.upright) * k;
    this.applyTheta(OPEN * eio(clamp01(p.open)), 1);
    const up = eio(clamp01(p.upright));
    const card = this.card;
    card.rotation.x = up * Math.PI / 2 * 0.92;
    card.position.set(0, up * 0.62, 0);
    if (!this.dragging) this.userYaw *= 1 - dt * 0.8;
    card.rotation.y = this.userYaw + Math.sin(t * 0.6) * 0.12;
    const target = new THREE.Vector3(0, lerp(0.42, 0.62, up), lerp(-0.05, 0, up));
    const dir = new THREE.Vector3(0, lerp(0.5, 0.12, up), 1);
    this.frameCamera(target, dir, lerp(1.0, 0.98, up), lerp(0.93, 0.72, up));
  }

  animateViewer(t) {
    const s = this.seqTime;
    const pSeal = seg(s, 0, 0.9);
    const pFlap = eio(seg(s, 0.3, 1.3));
    const pSlide = eio(seg(s, 1.25, 2.45));
    const pEnvOut = ein(seg(s, 2.3, 3.3));
    const pFly = eio(seg(s, 2.45, 4.3));
    const pOpen = seg(s, 4.3, 6.3);
    const pLights = seg(s, 5.6, 6.5);
    const idleK = 1 - pSlide;
    const bob = Math.sin(t * 1.6) * 0.025 * idleK;

    // 信封
    const env = this.env;
    env.visible = pEnvOut < 1;
    env.position.set(0, ENV_Y + bob - 2.6 * pEnvOut, -0.4 * pEnvOut);
    env.rotation.set(0, 0, Math.sin(t * 1.1) * 0.02 * idleK + 0.3 * pEnvOut);
    // 封蜡
    const crack = clamp01((pSeal - 0.3) / 0.7);
    const pulse = pSeal < 0.3 ? Math.sin(pSeal / 0.3 * Math.PI) * 0.14 : 0;
    const breathe = s < 0 ? Math.sin(t * 3) * 0.025 : 0;
    this.seal.scale.setScalar(1 + pulse + breathe);
    const [L, Rr] = this.sealHalves;
    L.position.set(-0.3 * crack, 0.12 * crack - 1.6 * crack * crack, 0.25 * crack); L.rotation.set(0.6 * crack, -0.5 * crack, 1.2 * crack);
    Rr.position.set(0.3 * crack, 0.12 * crack - 1.6 * crack * crack, 0.25 * crack); Rr.rotation.set(0.6 * crack, 0.5 * crack, -1.2 * crack);
    for (const m of this.sealMats) m.opacity = 1 - clamp01((crack - 0.6) / 0.4);
    this.seal.visible = crack < 1;
    // 封口
    const a = Math.PI * pFlap;
    this.envFlap.rotation.x = -a;
    this.envFlap.position.z = a < Math.PI / 2 ? 0.046 : -0.03;

    // 卡片
    const card = this.card;
    const inY = ENV_Y - 0.09 + bob;
    const outY = inY + 1.45 * pSlide;
    const fx = 0, fy = lerp(outY, 0, pFly), fz = lerp(0.0, 0, pFly) + Math.sin(Math.PI * pFly) * 0.35;
    card.position.set(fx, fy, fz);
    card.rotation.set(lerp(Math.PI / 2, 0, pFly), 0, Math.sin(Math.PI * pFly) * 0.12);
    const opened = clamp01(seg(s, 6.3, 7.2));
    if (!this.dragging) this.userYaw *= 0.985;
    card.rotation.y = (this.userYaw + Math.sin((t) * 0.55) * 0.07) * opened;
    card.position.y += Math.sin(t * 0.9) * 0.008 * opened;
    const theta = OPEN * (pOpen <= 0 ? 0 : (pOpen < 1 ? back(eio(pOpen) * 0.999 + 0.001, 0.5) : 1));
    this.applyTheta(theta, pLights);

    // 镜头
    const tA = new THREE.Vector3(0, ENV_Y + 0.16 * pFlap + 0.4 * pSlide, 0);
    const tC = new THREE.Vector3(0, 0.46, -0.05);
    const dA = new THREE.Vector3(0, 0.06, 1), dC = new THREE.Vector3(0, 0.45, 1);
    const cf = eio(seg(s, 2.45, 4.6));
    this.frameCamera(tA.lerp(tC, cf), dA.lerp(dC, cf), lerp(1.12, 1.0, cf), lerp(0.86 + 0.26 * pFlap + 0.3 * pSlide, 1.1, cf));

    // 地面阴影只在卡片落下后出现
    this.ground.material.opacity = 0.32 * pFly;
    this.sparkleK = seg(s, 6.0, 7.0);
  }

  animateFx(t, dt) {
    // 灯串闪烁
    if (this.lightString.visible) {
      const k = this.lightsK ?? 1;
      for (const b of this.bulbs) {
        const f = 0.55 + 0.45 * Math.sin(t * 2.4 + b.phase);
        b.bulb.material.color.copy(b.color).multiplyScalar(0.45 + 0.75 * f * k);
        b.halo.material.opacity = 0.85 * f * k;
      }
    }
    // 雪花
    if (this.snow.visible) {
      const p = this.snow.geometry.attributes.position, arr = p.array;
      for (let i = 0; i < this.snowVel.length; i++) {
        const v = this.snowVel[i];
        arr[i * 3 + 1] -= v.v * dt;
        arr[i * 3] += Math.sin(t * 0.8 + v.ph) * v.a * dt;
        if (arr[i * 3 + 1] < -0.6) { arr[i * 3 + 1] = 3.4; arr[i * 3] = (Math.random() - 0.5) * 6; }
      }
      p.needsUpdate = true;
    }
    // 闪光
    if (this.sparkles.visible) {
      const k = this.mode === 'preview' ? 1 : (this.sparkleK || 0);
      for (const s of this.sparkles.children) {
        const u = s.userData, tw = Math.max(0, Math.sin(t * u.sp + u.ph));
        s.material.opacity = tw * k; s.scale.setScalar(u.base * (0.5 + tw));
        s.material.rotation = t * 0.5 + u.ph;
      }
    }
  }

  dispose() {
    this.running = false; cancelAnimationFrame(this.raf);
    if (this.ro) this.ro.disconnect();
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.dispose()); } });
    for (const k in this.textures) this.textures[k].dispose();
    for (const k in this.popTex) { this.popTex[k].front.dispose(); this.popTex[k].back.dispose(); }
    this.renderer.dispose();
  }
}

import { SEAL_COLORS, ENV_COLORS } from './data.js';
function getComputedSealColor(card) { return SEAL_COLORS[card.env.seal].c; }
function getEnvColor(card) { return ENV_COLORS[card.env.color].c; }
