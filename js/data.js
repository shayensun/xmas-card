// 数据模型、模板、配色、字体、祝福语，以及分享链接的编解码
import { STICKERS } from './stickers.js';

export const PAGE_W = 1600;
export const PAGE_H = 1200;

export const PALETTES = {
  berry: { name: '莓果红', main: '#e0564f', deep: '#a83a35', accent: '#5aa073', light: '#fbe1d9', paper: '#fff8ec', ink: '#6b3a2e' },
  pine: { name: '松针绿', main: '#4f9a6a', deep: '#2f6b48', accent: '#e0564f', light: '#e1f0e2', paper: '#fffaf0', ink: '#2f4a3a' },
  night: { name: '雪夜蓝', main: '#5b74ad', deep: '#33406b', accent: '#f5c451', light: '#e3eaf7', paper: '#fbfaf6', ink: '#33406b' },
  latte: { name: '奶茶棕', main: '#c08a5b', deep: '#7a5236', accent: '#e0564f', light: '#f5e7d6', paper: '#fffaf2', ink: '#6a4630' },
  candy: { name: '糖果粉', main: '#ee8c9e', deep: '#c25a6f', accent: '#5fae82', light: '#fde4e9', paper: '#fffafa', ink: '#7a3a4a' },
};

export const TEMPLATES = {
  plaid: { name: '暖暖格纹' },
  knit: { name: '毛衣针织' },
  night: { name: '雪夜星空' },
  dots: { name: '奶油圆点' },
  stripe: { name: '糖果条纹' },
};

// 中文字体来自 Google Fonts，并带系统字体兜底
export const FONTS = {
  kuaile: { name: '快乐体', css: '"ZCOOL KuaiLe", "Yuanti SC", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif' },
  hand: { name: '手写体', css: '"Long Cang", "Kaiti SC", "STKaiti", "KaiTi", cursive' },
  brush: { name: '毛笔字', css: '"Ma Shan Zheng", "Kaiti SC", "STKaiti", "KaiTi", serif' },
  xiaowei: { name: '小薇体', css: '"ZCOOL XiaoWei", "Songti SC", "STSong", "SimSun", serif' },
  script: { name: 'Pacifico', css: '"Pacifico", "Brush Script MT", cursive' },
  xmas: { name: 'Christmas', css: '"Mountains of Christmas", "Pacifico", cursive' },
  round: { name: 'Fredoka', css: '"Fredoka", "Yuanti SC", "PingFang SC", "Microsoft YaHei", sans-serif' },
};
export const GOOGLE_FONTS_URL = 'https://fonts.googleapis.com/css2?family=ZCOOL+KuaiLe&family=Long+Cang&family=Ma+Shan+Zheng&family=ZCOOL+XiaoWei&family=Pacifico&family=Mountains+of+Christmas:wght@700&family=Fredoka:wght@500;600&display=swap';

export const TEXT_COLORS = ['#6b3a2e', '#a83a35', '#e0564f', '#2f6b48', '#4f9a6a', '#33406b', '#c98a1c', '#ffffff', '#fff3c4', '#3a2a2a'];

export const GREETINGS = [
  '圣诞快乐！\n愿你的冬天温暖又明亮',
  '愿圣诞的雪花\n带去我所有的祝福',
  '平安夜平平安安\n圣诞节快快乐乐',
  '今年也谢谢你\n一直在我身边',
  '愿你被这个世界温柔以待\n圣诞快乐',
  '新的一年\n愿所有美好如约而至',
  'Merry Christmas\n& Happy New Year!',
  'Wishing you a cozy,\nmerry Christmas',
  'Warmest wishes\nfor the holidays',
];

export const MUSIC = {
  jingle: { name: '铃儿响叮当' },
  wewish: { name: '祝你圣诞快乐' },
  silent: { name: '平安夜' },
  none: { name: '不要音乐' },
};

export const ENV_COLORS = {
  cream: { name: '奶油', c: '#f4e3c6' },
  kraft: { name: '牛皮纸', c: '#d6b088' },
  red: { name: '红色', c: '#d65a50' },
  green: { name: '绿色', c: '#5f9e74' },
  blue: { name: '蓝色', c: '#7f9cc9' },
  pink: { name: '粉色', c: '#f0b4b6' },
};
export const SEAL_COLORS = {
  red: { name: '酒红', c: '#b3322d' },
  gold: { name: '金色', c: '#d4a12e' },
  green: { name: '墨绿', c: '#2f6b48' },
  navy: { name: '藏蓝', c: '#2f3b66' },
  pink: { name: '玫瑰', c: '#c9566e' },
};
export const EMBLEMS = { tree: '圣诞树', star: '星星', heart: '爱心', snowflake: '雪花', bell: '铃铛', char: '文字' };

export const PAGE_NAMES = { cover: '封面', back: '内页·上', floor: '内页·下（立体）' };

let _id = 1;
export const uid = () => 'i' + Date.now().toString(36).slice(-4) + (_id++).toString(36);

export function defaultCard() {
  return {
    v: 1,
    tpl: 'plaid',
    pal: 'berry',
    music: 'jingle',
    fx: { snow: true, lights: true, sparkle: true },
    env: { color: 'cream', seal: 'red', emblem: 'tree', ch: '爱', to: '亲爱的你', from: '' },
    pages: {
      cover: [
        { id: uid(), k: 'tx', x: 0.5, y: 0.43, s: 0.15, r: -3, tx: 'Merry\nChristmas', f: 'script', c: '#a83a35', o: false },
        { id: uid(), k: 'tx', x: 0.5, y: 0.7, s: 0.06, r: 0, tx: '圣诞快乐', f: 'kuaile', c: '#6b3a2e', o: false },
        { id: uid(), k: 'st', x: 0.3, y: 0.24, s: 0.09, r: -12, st: 'holly' },
        { id: uid(), k: 'st', x: 0.71, y: 0.73, s: 0.075, r: 10, st: 'star' },
      ],
      back: [
        { id: uid(), k: 'tx', x: 0.5, y: 0.34, s: 0.072, r: 0, tx: '亲爱的你：', f: 'kuaile', c: '#a83a35', o: false },
        { id: uid(), k: 'tx', x: 0.5, y: 0.52, s: 0.058, r: 0, tx: '愿圣诞的雪花\n带去我所有的祝福', f: 'kuaile', c: '#6b3a2e', o: false },
        { id: uid(), k: 'st', x: 0.12, y: 0.3, s: 0.08, r: -14, st: 'bell' },
        { id: uid(), k: 'st', x: 0.89, y: 0.33, s: 0.07, r: 12, st: 'snowflake' },
      ],
      floor: [
        { id: uid(), k: 'st', x: 0.24, y: 0.17, s: 0.27, r: 0, st: 'house', pop: true },
        { id: uid(), k: 'st', x: 0.58, y: 0.13, s: 0.25, r: 0, st: 'tree', pop: true },
        { id: uid(), k: 'st', x: 0.84, y: 0.36, s: 0.17, r: 0, st: 'snowman', pop: true },
        { id: uid(), k: 'st', x: 0.16, y: 0.6, s: 0.15, r: 0, st: 'reindeer', pop: true },
        { id: uid(), k: 'st', x: 0.5, y: 0.6, s: 0.17, r: 0, st: 'gifts', pop: true },
        { id: uid(), k: 'st', x: 0.8, y: 0.74, s: 0.1, r: 0, st: 'candy', pop: true },
      ],
    },
  };
}

// 校验/补全外部数据，防止坏链接导致崩溃
export function normalizeCard(c) {
  const d = defaultCard();
  if (!c || typeof c !== 'object') return d;
  const out = {
    v: 1,
    tpl: TEMPLATES[c.tpl] ? c.tpl : d.tpl,
    pal: PALETTES[c.pal] ? c.pal : d.pal,
    music: MUSIC[c.music] ? c.music : d.music,
    fx: Object.assign({}, d.fx, c.fx || {}),
    env: Object.assign({}, d.env, c.env || {}),
    pages: {},
  };
  if (!ENV_COLORS[out.env.color]) out.env.color = d.env.color;
  if (!SEAL_COLORS[out.env.seal]) out.env.seal = d.env.seal;
  if (!EMBLEMS[out.env.emblem]) out.env.emblem = d.env.emblem;
  out.env.to = String(out.env.to || '').slice(0, 40);
  out.env.from = String(out.env.from || '').slice(0, 40);
  out.env.ch = String(out.env.ch || '爱').slice(0, 2);
  for (const p of ['cover', 'back', 'floor']) {
    const arr = (c.pages && Array.isArray(c.pages[p])) ? c.pages[p] : [];
    out.pages[p] = arr.slice(0, 60).filter(it => it && (it.k === 'tx' || it.k === 'st')).map(it => {
      const n = {
        id: uid(), k: it.k,
        x: clampNum(it.x, -0.2, 1.2, 0.5), y: clampNum(it.y, -0.2, 1.2, 0.5),
        s: clampNum(it.s, 0.01, 1.2, 0.1), r: clampNum(it.r, -360, 360, 0),
      };
      if (it.k === 'tx') { n.tx = String(it.tx ?? '').slice(0, 300); n.f = FONTS[it.f] ? it.f : 'kuaile'; n.c = /^#[0-9a-f]{3,8}$/i.test(it.c) ? it.c : '#6b3a2e'; n.o = !!it.o; }
      else { n.st = String(it.st); n.fl = !!it.fl; if (p === 'floor') n.pop = !!it.pop; }
      return n;
    }).filter(it => it.k === 'tx' || !!STICKERS[it.st]);
  }
  return out;
}
function clampNum(v, a, b, def) { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : def; }

// 精简存储：去掉 id，数字保留 3 位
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
