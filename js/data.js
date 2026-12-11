// Data model, templates, palettes, shapes, and share-link encoding
import { STICKERS } from './stickers.js';

export const PAGE_W = 1600;
export const PAGE_H = 1200;

export const PALETTES = {
  berry: { name: 'Berry Red', main: '#d9605a', deep: '#a9443e', accent: '#8fab74', light: '#f8e2d6', paper: '#fbf1de', ink: '#5b3a2c' },
  pine: { name: 'Sage Green', main: '#8fab74', deep: '#5f8450', accent: '#d9605a', light: '#e6eedb', paper: '#fbf3e2', ink: '#3f4f36' },
  night: { name: 'Dusk Blue', main: '#86a3bd', deep: '#4f6587', accent: '#f2c35b', light: '#e2ebf1', paper: '#fbf5ea', ink: '#3e4c6b' },
  latte: { name: 'Gingerbread', main: '#c4925f', deep: '#8a5a3c', accent: '#d9605a', light: '#f3e4cf', paper: '#fcf3e3', ink: '#5b3a2c' },
  candy: { name: 'Rose Pink', main: '#e49a98', deep: '#bf6b6c', accent: '#8fab74', light: '#fbe5df', paper: '#fdf4ea', ink: '#6b3a42' },
};

export const TEMPLATES = {
  plaid: { name: 'Cozy Plaid' },
  knit: { name: 'Knit Sweater' },
  night: { name: 'Snowy Night' },
  dots: { name: 'Cream Dots' },
  stripe: { name: 'Candy Stripe' },
};

export const SHAPES = {
  round: { name: 'Rounded' },
  scallop: { name: 'Scallop' },
};

// Fixed fonts per text role (no font picker). Chinese / other scripts fall back per-glyph.
export const FONTS = {
  script: { css: '"Pacifico", "ZCOOL KuaiLe", "Brush Script MT", cursive' },
  round: { css: '"Fredoka", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif' },
  hand: { css: '"Caveat", "Long Cang", "Kaiti SC", cursive' },
};
export const ROLE_FONT = { title: 'script', msg: 'round', sign: 'hand' };

export const TEXT_COLORS = ['#5b3a2c', '#a9443e', '#d9605a', '#5f8450', '#4f6587', '#c08a2a', '#ffffff', '#fff3c4'];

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
        { id: uid(), k: 'tx', role: 'title', x: 0.5, y: 0.47, s: 0.15, r: -3, tx: 'Merry\nChristmas', f: 'script', c: '#a9443e' },
        { id: uid(), k: 'st', x: 0.28, y: 0.25, s: 0.1, r: -12, st: 'wreath' },
        { id: uid(), k: 'st', x: 0.73, y: 0.72, s: 0.08, r: 10, st: 'star' },
      ],
      back: [
        { id: uid(), k: 'tx', role: 'msg', x: 0.5, y: 0.42, s: 0.065, r: 0, tx: 'Wishing you a cozy,\nmerry Christmas!', f: 'round', c: '#5b3a2c' },
        { id: uid(), k: 'tx', role: 'sign', x: 0.64, y: 0.66, s: 0.07, r: -2, tx: '— With love', f: 'hand', c: '#a9443e' },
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
    shape: SHAPES[c.shape] ? c.shape : 'round',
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
