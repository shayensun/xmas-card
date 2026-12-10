// Data model, templates, palettes, shapes, and share-link encoding
import { STICKERS } from './stickers.js';

export const PAGE_W = 1600;
export const PAGE_H = 1200;

export const PALETTES = {
  berry: { name: 'Berry Red', main: '#e0564f', deep: '#a83a35', accent: '#5aa073', light: '#fbe1d9', paper: '#fff8ec', ink: '#6b3a2e' },
  pine: { name: 'Pine Green', main: '#4f9a6a', deep: '#2f6b48', accent: '#e0564f', light: '#e1f0e2', paper: '#fffaf0', ink: '#2f4a3a' },
  night: { name: 'Night Blue', main: '#5b74ad', deep: '#33406b', accent: '#f5c451', light: '#e3eaf7', paper: '#fbfaf6', ink: '#33406b' },
  latte: { name: 'Latte', main: '#c08a5b', deep: '#7a5236', accent: '#e0564f', light: '#f5e7d6', paper: '#fffaf2', ink: '#6a4630' },
  candy: { name: 'Candy Pink', main: '#ee8c9e', deep: '#c25a6f', accent: '#5fae82', light: '#fde4e9', paper: '#fffafa', ink: '#7a3a4a' },
};

export const TEMPLATES = {
  plaid: { name: 'Cozy Plaid' },
  knit: { name: 'Knit Sweater' },
  night: { name: 'Snowy Night' },
  dots: { name: 'Cream Dots' },
  stripe: { name: 'Candy Stripe' },
};

export const SHAPES = {
  rect: { name: 'Classic' },
  round: { name: 'Rounded' },
  arch: { name: 'Arch' },
  scallop: { name: 'Scallop' },
};

// Fixed fonts per text role (no font picker). Chinese / other scripts fall back per-glyph.
export const FONTS = {
  script: { css: '"Pacifico", "ZCOOL KuaiLe", "Brush Script MT", cursive' },
  round: { css: '"Fredoka", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif' },
  hand: { css: '"Caveat", "Long Cang", "Kaiti SC", cursive' },
};
export const ROLE_FONT = { title: 'script', msg: 'round', sign: 'hand' };

export const TEXT_COLORS = ['#6b3a2e', '#a83a35', '#e0564f', '#2f6b48', '#33406b', '#c98a1c', '#ffffff', '#fff3c4'];

export const ENV_COLORS = {
  cream: { name: 'Cream', c: '#f4e3c6' },
  kraft: { name: 'Kraft', c: '#d6b088' },
  red: { name: 'Red', c: '#d65a50' },
  green: { name: 'Green', c: '#5f9e74' },
  blue: { name: 'Blue', c: '#7f9cc9' },
  pink: { name: 'Pink', c: '#f0b4b6' },
};
export const SEAL_COLORS = {
  red: { name: 'Wine', c: '#b3322d' },
  gold: { name: 'Gold', c: '#d4a12e' },
  green: { name: 'Forest', c: '#2f6b48' },
  navy: { name: 'Navy', c: '#2f3b66' },
  pink: { name: 'Rose', c: '#c9566e' },
};
export const EMBLEMS = { tree: '🎄', star: '⭐', heart: '❤', snowflake: '❄', bell: '🔔', char: 'Aa' };

export const PAGE_NAMES = { cover: 'Cover', back: 'Inside · top', floor: 'Inside · base' };

let _id = 1;
export const uid = () => 'i' + Date.now().toString(36).slice(-4) + (_id++).toString(36);

export function defaultCard() {
  return {
    v: 2,
    tpl: 'plaid',
    pal: 'berry',
    shape: 'round',
    env: { color: 'cream', seal: 'red', emblem: 'tree', ch: 'M', to: '', from: '' },
    pages: {
      cover: [
        { id: uid(), k: 'tx', role: 'title', x: 0.5, y: 0.47, s: 0.15, r: -3, tx: 'Merry\nChristmas', f: 'script', c: '#a83a35' },
        { id: uid(), k: 'st', x: 0.28, y: 0.25, s: 0.1, r: -12, st: 'wreath' },
        { id: uid(), k: 'st', x: 0.73, y: 0.72, s: 0.08, r: 10, st: 'star' },
      ],
      back: [
        { id: uid(), k: 'tx', role: 'msg', x: 0.5, y: 0.42, s: 0.065, r: 0, tx: 'Wishing you a cozy,\nmerry Christmas!', f: 'round', c: '#6b3a2e' },
        { id: uid(), k: 'tx', role: 'sign', x: 0.64, y: 0.66, s: 0.07, r: -2, tx: '— With love', f: 'hand', c: '#a83a35' },
        { id: uid(), k: 'st', x: 0.13, y: 0.36, s: 0.085, r: -14, st: 'bell' },
        { id: uid(), k: 'st', x: 0.88, y: 0.4, s: 0.08, r: 12, st: 'snowflake' },
      ],
      floor: [
        { id: uid(), k: 'st', x: 0.26, y: 0.17, s: 0.26, r: 0, st: 'house', pop: true },
        { id: uid(), k: 'st', x: 0.6, y: 0.12, s: 0.24, r: 0, st: 'tree', pop: true },
        { id: uid(), k: 'st', x: 0.84, y: 0.38, s: 0.16, r: 0, st: 'snowman', pop: true },
        { id: uid(), k: 'st', x: 0.17, y: 0.58, s: 0.15, r: 0, st: 'reindeer', pop: true },
        { id: uid(), k: 'st', x: 0.5, y: 0.58, s: 0.17, r: 0, st: 'gifts', pop: true },
      ],
    },
  };
}

// Validate / fill in external data so a broken link can't crash the page
export function normalizeCard(c) {
  const d = defaultCard();
  if (!c || typeof c !== 'object') return d;
  const out = {
    v: 1,
    tpl: TEMPLATES[c.tpl] ? c.tpl : d.tpl,
    pal: PALETTES[c.pal] ? c.pal : d.pal,
    shape: SHAPES[c.shape] ? c.shape : 'rect',
    env: Object.assign({}, d.env, c.env || {}),
    pages: {},
  };
  if (!ENV_COLORS[out.env.color]) out.env.color = d.env.color;
  if (!SEAL_COLORS[out.env.seal]) out.env.seal = d.env.seal;
  if (!EMBLEMS[out.env.emblem]) out.env.emblem = d.env.emblem;
  out.env.to = String(out.env.to || '').slice(0, 40);
  out.env.from = String(out.env.from || '').slice(0, 40);
  out.env.ch = String(out.env.ch || 'M').slice(0, 2);
  for (const p of ['cover', 'back', 'floor']) {
    const arr = (c.pages && Array.isArray(c.pages[p])) ? c.pages[p] : [];
    out.pages[p] = arr.slice(0, 60).filter(it => it && (it.k === 'tx' || it.k === 'st')).map(it => {
      const n = {
        id: uid(), k: it.k,
        x: clampNum(it.x, -0.2, 1.2, 0.5), y: clampNum(it.y, -0.2, 1.2, 0.5),
        s: clampNum(it.s, 0.01, 1.2, 0.1), r: clampNum(it.r, -360, 360, 0),
      };
      if (it.k === 'tx') {
        n.role = ['title', 'msg', 'sign'].includes(it.role) ? it.role : (p === 'cover' ? 'title' : 'msg');
        n.tx = String(it.tx ?? '').slice(0, 300); n.f = ROLE_FONT[n.role]; n.c = /^#[0-9a-f]{3,8}$/i.test(it.c) ? it.c : '#6b3a2e'; n.o = !!it.o;
      }
      else { n.st = String(it.st); n.fl = !!it.fl; if (p === 'floor') n.pop = !!it.pop; }
      return n;
    }).filter(it => it.k === 'tx' || !!STICKERS[it.st]);
  }
  return out;
}
function clampNum(v, a, b, def) { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : def; }

// Compact storage: drop ids, round numbers
function pack(card) {
  const r3 = n => Math.round(n * 1000) / 1000;
  const c = JSON.parse(JSON.stringify(card));
  for (const p in c.pages) c.pages[p] = c.pages[p].map(({ id, ...it }) => {
    it.x = r3(it.x); it.y = r3(it.y); it.s = r3(it.s); it.r = Math.round(it.r);
    if (!it.o) delete it.o; if (!it.fl) delete it.fl; if (!it.pop) delete it.pop; if (!it.r) delete it.r;
    return it;
  });
  return c;
}

function b64urlEncode(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const bin = atob(str); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function streamBytes(bytes, stream) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}

export async function encodeCard(card) {
  const json = new TextEncoder().encode(JSON.stringify(pack(card)));
  if (typeof CompressionStream !== 'undefined') {
    return 'z' + b64urlEncode(await streamBytes(json, new CompressionStream('deflate-raw')));
  }
  return 'j' + b64urlEncode(json);
}
export async function decodeCard(str) {
  const kind = str[0]; const bytes = b64urlDecode(str.slice(1));
  const raw = kind === 'z' ? await streamBytes(bytes, new DecompressionStream('deflate-raw')) : bytes;
  return normalizeCard(JSON.parse(new TextDecoder().decode(raw)));
}
