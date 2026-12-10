// Original hand-built SVG stickers — each one with its own little story.
// Every sticker: { name, w, h, body }  (viewBox = 0 0 w h)

const O = '#4a2c22';     // outline
const SW = 4.5;

const C = {
  red: '#e5534b', green: '#4fa56e', gold: '#f7c948', gold2: '#e09b23', brown: '#a8683f',
  blush: '#ff8f8f', blue: '#8fc8ee', pink: '#f7b0c0',
};

// --- builder: collects <defs> so each sticker stays self-contained ---
function make(fn) {
  const defs = []; let n = 0;
  const api = {
    lin(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
      const id = 'g' + (++n);
      defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);
      return `url(#${id})`;
    },
    rad(stops, cx = 0.5, cy = 0.5, r = 0.5) {
      const id = 'g' + (++n);
      defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`);
      return `url(#${id})`;
    },
    raw(d) { const id = 'g' + (++n); defs.push(d.replace(/\$ID/g, id)); return id; },
    glow(cx, cy, r, color, a = 0.42) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${api.rad([[0, color, a], [0.45, color, a * 0.5], [1, color, 0]])}"/>`; },
  };
  const body = fn(api);
  return (defs.length ? `<defs>${defs.join('')}</defs>` : '') + body;
}
const st = (fill, w = SW) => `fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const edge = (w = SW, c = O) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (w = SW, c = O) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function sparkle(cx, cy, s, c = '#fff') {
  return `<path d="M${cx} ${cy - s} Q${cx + s * 0.18} ${cy - s * 0.18} ${cx + s} ${cy} Q${cx + s * 0.18} ${cy + s * 0.18} ${cx} ${cy + s} Q${cx - s * 0.18} ${cy + s * 0.18} ${cx - s} ${cy} Q${cx - s * 0.18} ${cy - s * 0.18} ${cx} ${cy - s} Z" fill="${c}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
}
function shine(x, y, k = 1, rot = -30) {
  return `<ellipse cx="${x}" cy="${y}" rx="${7 * k}" ry="${3.2 * k}" transform="rotate(${rot} ${x} ${y})" fill="#fff" opacity=".85"/><circle cx="${x + 9 * k}" cy="${y + 5 * k}" r="${1.8 * k}" fill="#fff" opacity=".85"/>`;
}
function eyes(cx, cy, gap, k = 1, opts = {}) {
  const e = (x) => opts.happy
    ? `<path d="M${x - 5 * k} ${cy + 2 * k} Q${x} ${cy - 5 * k} ${x + 5 * k} ${cy + 2 * k}" ${line(3.2 * k)}/>`
    : `<ellipse cx="${x}" cy="${cy}" rx="${4.4 * k}" ry="${5.6 * k}" fill="${O}"/><circle cx="${x + 1.6 * k}" cy="${cy - 2.2 * k}" r="${1.9 * k}" fill="#fff"/><circle cx="${x - 1.6 * k}" cy="${cy + 2.4 * k}" r="${0.9 * k}" fill="#fff"/>`;
  const wink = (x) => `<path d="M${x - 5 * k} ${cy} Q${x} ${cy + 4 * k} ${x + 5 * k} ${cy}" ${line(3.2 * k)}/>`;
  return (opts.wink ? wink(cx - gap) : e(cx - gap)) + e(cx + gap);
}
function blush(cx, cy, gap, k = 1) {
  return `<ellipse cx="${cx - gap}" cy="${cy}" rx="${7 * k}" ry="${4 * k}" fill="${C.blush}" opacity=".6"/><ellipse cx="${cx + gap}" cy="${cy}" rx="${7 * k}" ry="${4 * k}" fill="${C.blush}" opacity=".6"/>`;
}
const smile = (cx, cy, k = 1) => `<path d="M${cx - 6 * k} ${cy} Q${cx} ${cy + 7 * k} ${cx + 6 * k} ${cy}" ${line(3 * k)}/>`;
const openSmile = (cx, cy, k = 1) => `<path d="M${cx - 7 * k} ${cy} Q${cx} ${cy + 12 * k} ${cx + 7 * k} ${cy} Z" fill="#c73a3a" stroke="${O}" stroke-width="${2.8 * k}" stroke-linejoin="round"/><path d="M${cx - 3 * k} ${cy + 5 * k} Q${cx} ${cy + 3 * k} ${cx + 3 * k} ${cy + 5 * k}" fill="#ff9aa0"/>`;
function bulbs(points, r = 5.5, glowR = 14) {
  const cols = ['#ff5a5a', '#ffd23f', '#5ee08a', '#5ab4ff', '#ff8ad8'];
  return points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${glowR}" fill="${cols[i % 5]}" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.8}" ry="${r}" fill="${cols[i % 5]}" stroke="${O}" stroke-width="2"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".9"/>`).join('');
}
function starD(cx, cy, R, r, n = 5, rot = -90) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
  return d + 'Z';
}

export const STICKERS = {
  tree: { name: 'Twinkle Tree', w: 210, h: 250, body: make(g => {
    const t1 = g.lin([[0, '#8be0a5'], [1, '#3f9c64']]), t2 = g.lin([[0, '#74cf91'], [1, '#2f8553']]), t3 = g.lin([[0, '#62bf80'], [1, '#226b42']]);
    const sg = g.rad([[0, '#fffbd0'], [0.6, '#ffd84a'], [1, '#f2a91e']]);
    return g.glow(105, 34, 46, '#ffe27a', 0.5) +
      `<rect x="92" y="200" width="26" height="26" rx="6" ${st(C.brown)}/>` +
      `<rect x="40" y="206" width="34" height="30" rx="5" ${st(C.red)}/><path d="M57 206 V236 M40 220 H74" stroke="${C.gold}" stroke-width="6"/><rect x="40" y="206" width="34" height="30" rx="5" ${line()}/>` +
      `<rect x="134" y="212" width="34" height="24" rx="5" ${st(C.blue)}/><path d="M151 212 V236" stroke="#fff" stroke-width="6"/><rect x="134" y="212" width="34" height="24" rx="5" ${line()}/>` +
      `<path d="M57 206 q-12 -14 0 -12 q12 -2 0 12 M151 212 q-10 -12 0 -10 q10 -2 0 10" ${st(C.gold, 3)}/>` +
      `<path d="M105 118 L184 200 Q166 212 145 203 Q125 214 105 204 Q85 214 65 203 Q44 212 26 200 Z" fill="${t3}" ${edge()}/>` +
      `<path d="M105 78 L162 148 Q148 158 133 150 Q119 160 105 151 Q91 160 77 150 Q62 158 48 148 Z" fill="${t2}" ${edge()}/>` +
      `<path d="M105 40 L145 102 Q133 110 122 104 Q113 112 105 105 Q97 112 88 104 Q77 110 65 102 Z" fill="${t1}" ${edge()}/>` +
      `<path d="M58 152 Q110 132 158 148 M36 199 Q110 172 176 194 M74 102 Q110 90 138 100" ${line(2.4, '#2c4a35')}/>` +
      bulbs([[52, 192], [78, 182], [104, 176], [130, 177], [156, 186], [72, 145], [96, 138], [122, 139], [146, 145], [86, 99], [108, 94], [128, 97]]) +
      `<g transform="translate(0 8)">${eyes(105, 166, 13, 0.9)}${blush(105, 176, 24, 0.9)}${smile(105, 174, 0.9)}</g>` +
      `<path d="${starD(105, 34, 26, 11)}" fill="${sg}" ${edge()}/>` + shine(98, 28, 0.6) +
      sparkle(160, 40, 9) + sparkle(46, 70, 7) + sparkle(178, 120, 6, '#fff7c0');
  }) },

  house: { name: 'Glowy Cottage', w: 220, h: 220, body: make(g => {
    const wall = g.lin([[0, '#ffe1b3'], [1, '#f2b97a']]), roof = g.lin([[0, '#f07a6c'], [1, '#bf4038']]), win = g.rad([[0, '#fffbe0'], [0.5, '#ffd45e'], [1, '#ffa531']]);
    return `<path d="M150 30 q-8 -10 2 -16 q10 -6 4 -14 M164 38 q-6 -8 2 -12" ${line(5, '#ffffff')} opacity=".9"/>` +
      `<rect x="138" y="40" width="24" height="44" rx="3" ${st('#c8574b')}/><path d="M138 52 H162 M138 64 H162 M150 40 V52 M144 52 V64 M156 64 V76" ${line(2, '#8e3a32')}/>` +
      `<path d="M132 40 Q150 28 168 40 Q160 46 150 42 Q140 46 132 40 Z" ${st('#fff', 3.5)}/>` +
      g.glow(70, 140, 40, '#ffcf5a', 0.45) + g.glow(152, 140, 40, '#ffcf5a', 0.45) +
      `<rect x="40" y="96" width="140" height="102" rx="8" fill="${wall}" ${edge()}/>` +
      `<path d="M44 118 H176 M44 140 H176 M44 162 H176 M44 184 H176" ${line(1.6, '#d9965a')} opacity=".6"/>` +
      `<path d="M22 104 L110 34 L198 104 Q110 118 22 104 Z" fill="${roof}" ${edge()}/>` +
      `<path d="M52 92 Q66 86 80 92 M80 82 Q96 76 110 82 M110 72 Q126 66 140 72 M140 82 Q154 76 168 92 M66 74 Q80 66 92 68" ${line(2, '#9c3029')} opacity=".7"/>` +
      `<path d="M34 92 L110 32 L186 92 Q178 100 170 94 Q164 104 154 96 Q146 106 136 98 Q126 108 116 98 Q106 108 96 98 Q86 108 76 98 Q66 106 58 96 Q48 104 42 94 Q36 98 34 92 Z" ${st('#ffffff')}/>` +
      `<path d="M60 99 l3 12 l3 -11 M90 101 l3 14 l3 -13 M124 101 l3 13 l3 -12 M150 99 l3 11 l3 -10" fill="#e8f4ff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      bulbs([[38, 106], [58, 110], [80, 112], [102, 113], [124, 113], [146, 112], [166, 110], [184, 106]], 4.6, 11) +
      [56, 136].map(x => `<rect x="${x}" y="124" width="30" height="32" rx="6" fill="${win}" ${edge()}/><path d="M${x + 15} 124 V156 M${x} 140 H${x + 30}" ${line(3)}/><path d="M${x} 126 Q${x + 8} 134 ${x + 3} 154 M${x + 30} 126 Q${x + 22} 134 ${x + 27} 154" fill="none" stroke="#e5534b" stroke-width="4" opacity=".8"/><rect x="${x - 4}" y="156" width="38" height="10" rx="4" ${st('#a8683f', 3)}/><path d="M${x - 4} 158 Q${x + 15} 150 ${x + 34} 158" ${st('#fff', 2.5)}/>`).join('') +
      `<path d="M94 198 V162 Q94 146 110 146 Q126 146 126 162 V198 Z" ${st('#3f8f5c')}/>` +
      `<circle cx="110" cy="164" r="9" fill="none" stroke="${O}" stroke-width="10"/><circle cx="110" cy="164" r="9" fill="none" stroke="#5fbf7f" stroke-width="5.5"/><path d="M104 172 L110 168 L116 172" ${st(C.red, 2.5)}/><circle cx="110" cy="169" r="3" fill="${C.red}"/>` +
      `<circle cx="120" cy="182" r="2.6" fill="${C.gold}"/>` +
      `<path d="M178 198 V160 Q178 150 188 150 Q196 150 196 158" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M178 198 V160 Q178 150 188 150 Q196 150 196 158" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M178 198 V160 Q178 150 188 150 Q196 150 196 158" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="5 5"/>` +
      `<path d="M14 204 Q60 190 110 198 Q160 190 206 204 Q206 214 110 214 Q14 214 14 204 Z" ${st('#ffffff')}/>` +
      sparkle(196, 40, 8) + sparkle(24, 60, 6);
  }) },

  snowman: { name: 'Earmuff Snowman', w: 220, h: 250, body: make(g => {
    const snow = g.rad([[0, '#ffffff'], [0.7, '#f1f7ff'], [1, '#cfe0f3']], 0.4, 0.35, 0.65);
    const nose = g.lin([[0, '#ffb05a'], [1, '#e8691f']], 0, 0, 1, 0);
    const muff = g.rad([[0, '#ffe3ec'], [1, '#f59ab6']]);
    return `<path d="M62 150 L26 120 M36 128 L24 134 M44 134 L42 120" ${line(6, '#7d4a2b')}/>` +
      `<path d="M158 150 L192 112" ${line(6, '#7d4a2b')}/><path d="M184 100 q14 -6 18 6 q4 12 -8 16 l-12 -8 Z" ${st(C.red)}/><path d="M182 118 l12 -8" ${st('#fff', 3)}/>` +
      `<ellipse cx="110" cy="182" rx="62" ry="56" fill="${snow}" ${edge()}/>` +
      `<circle cx="110" cy="92" r="48" fill="${snow}" ${edge()}/>` +
      [168, 192, 216].map((y, i) => `<circle cx="110" cy="${y - 6}" r="6.5" fill="${['#e5534b', '#4fa56e', '#f7c948'][i]}" stroke="${O}" stroke-width="3"/><circle cx="108" cy="${y - 8}" r="2" fill="#fff" opacity=".8"/>`).join('') +
      `<path d="M62 128 Q110 150 158 128 L160 144 Q110 166 60 144 Z" ${st(C.red)}/>` +
      `<path d="M74 136 L74 150 M92 140 L92 155 M110 141 L110 157 M128 140 L128 155 M146 136 L146 150" stroke="#fff" stroke-width="6"/><path d="M62 128 Q110 150 158 128 L160 144 Q110 166 60 144 Z" ${line()}/>` +
      `<path d="M136 146 Q160 160 182 150 L186 168 Q160 178 132 162 Z" ${st(C.red)}/><path d="M150 152 L152 170 M166 154 L166 172" stroke="#fff" stroke-width="6"/><path d="M136 146 Q160 160 182 150 L186 168 Q160 178 132 162 Z" ${line()}/><path d="M184 170 l4 10 M178 172 l2 10 M172 172 l0 10" ${line(3)}/>` +
      `<path d="M66 82 Q70 34 110 34 Q150 34 154 82" ${line(8, '#e8a0b4')}/>` +
      `<circle cx="64" cy="92" r="20" fill="${muff}" ${edge()}/><circle cx="156" cy="92" r="20" fill="${muff}" ${edge()}/>` +
      `<path d="M54 84 q4 4 0 8 q4 4 0 8 M166 84 q-4 4 0 8 q-4 4 0 8" ${line(2, '#fff')}/>` +
      eyes(110, 84, 15) + blush(110, 104, 28) +
      `<path d="M106 96 Q140 100 150 106 Q138 110 106 106 Z" fill="${nose}" ${edge(3)}/><path d="M118 99 l2 5 M128 101 l2 5" ${line(1.6)}/>` +
      `<path d="M96 116 Q110 124 124 116" ${line(3)}/>` +
      sparkle(34, 70, 8) + sparkle(190, 200, 7) + sparkle(30, 200, 6, '#dff0ff');
  }) },

  gingerbread: { name: 'Bitten Gingerbread', w: 210, h: 240, body: make(g => {
    const dough = g.lin([[0, '#e8a96f'], [1, '#bd773f']]);
    const m = g.raw(`<mask id="$ID"><rect width="210" height="240" fill="#fff"/><circle cx="150" cy="22" r="14" fill="#000"/><circle cx="162" cy="36" r="12" fill="#000"/><circle cx="160" cy="16" r="10" fill="#000"/></mask>`);
    const shapes = `<circle cx="105" cy="62" r="44"/><rect x="62" y="92" width="86" height="88" rx="34"/><rect x="16" y="102" width="78" height="36" rx="18" transform="rotate(-20 55 120)"/><rect x="116" y="102" width="78" height="36" rx="18" transform="rotate(20 155 120)"/><rect x="60" y="150" width="40" height="78" rx="20" transform="rotate(12 80 189)"/><rect x="110" y="150" width="40" height="78" rx="20" transform="rotate(-12 130 189)"/>`;
    return `<g mask="url(#${m})"><g fill="${O}" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round">${shapes}</g><g fill="${dough}">${shapes}</g>` +
      `<path d="M28 108 q6 6 0 12 q6 6 0 12 M182 108 q-6 6 0 12 q-6 6 0 12 M70 220 q8 -6 16 0 q8 -6 16 0 M110 220 q8 -6 16 0 q8 -6 16 0" ${line(4, '#fff')}/>` +
      `<path d="M72 44 q6 -8 12 0 M126 44 q6 -8 12 0" ${line(3.5, '#fff')}/></g>` +
      `<circle cx="146" cy="44" r="2.5" fill="#bd773f"/><circle cx="168" cy="50" r="2" fill="#bd773f"/><circle cx="160" cy="58" r="1.6" fill="#bd773f"/>` +
      `<path d="M82 98 L105 108 L128 98 L128 118 L105 108 L82 118 Z" ${st(C.red, 3.5)}/><circle cx="105" cy="108" r="6" ${st('#c73a3a', 3)}/>` +
      [[105, 134, '#ff6b8a'], [105, 156, '#5ee08a']].map(([x, y, c]) => `<path d="M${x - 9} ${y + 6} Q${x - 9} ${y - 8} ${x} ${y - 8} Q${x + 9} ${y - 8} ${x + 9} ${y + 6} Z" ${st(c, 3)}/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".85"/>`).join('') +
      eyes(105, 58, 15, 1.05, { wink: true }) + blush(105, 74, 28) + openSmile(105, 72) +
      sparkle(176, 92, 8) + sparkle(26, 70, 7, '#fff4c8');
  }) },

  reindeer: { name: 'Light-up Reindeer', w: 230, h: 250, body: make(g => {
    const fur = g.lin([[0, '#c98a5a'], [1, '#9a5f37']]), nose = g.rad([[0, '#ffb3a8'], [0.5, '#ff4a3d'], [1, '#c3221a']], 0.4, 0.35, 0.6);
    const antl = 'M88 62 Q70 40 74 12 M76 38 Q58 34 48 18 M74 24 Q86 18 90 6 M142 62 Q160 40 156 12 M154 38 Q172 34 182 18 M156 24 Q144 18 140 6';
    return `<path d="${antl}" ${line(16)}/><path d="${antl}" ${line(9, '#e9c08f')}/>` +
      `<path d="M66 34 Q80 28 86 46 M150 46 Q156 28 172 32 M54 22 Q66 34 78 22" ${line(2, '#2f5a3a')}/>` +
      bulbs([[66, 32], [80, 36], [56, 24], [150, 46], [162, 32], [174, 24], [148, 14]], 5, 12) +
      `<rect x="80" y="196" width="26" height="44" rx="12" ${st('#8a5230')}/><rect x="124" y="196" width="26" height="44" rx="12" ${st('#8a5230')}/><path d="M80 230 H106 M124 230 H150" ${line(3)}/>` +
      `<ellipse cx="115" cy="178" rx="50" ry="46" fill="${fur}" ${edge()}/><ellipse cx="115" cy="184" rx="28" ry="28" fill="#f0d2ae"/>` +
      `<ellipse cx="58" cy="80" rx="26" ry="12" transform="rotate(-28 58 80)" ${st('#b97a4c')}/><ellipse cx="172" cy="80" rx="26" ry="12" transform="rotate(28 172 80)" ${st('#b97a4c')}/>` +
      `<ellipse cx="59" cy="80" rx="15" ry="5.5" transform="rotate(-28 59 80)" fill="${C.pink}"/><ellipse cx="171" cy="80" rx="15" ry="5.5" transform="rotate(28 171 80)" fill="${C.pink}"/>` +
      `<circle cx="115" cy="98" r="50" fill="${fur}" ${edge()}/>` +
      `<path d="M100 52 q8 -10 15 0 q7 -10 15 0" fill="#9a5f37" stroke="${O}" stroke-width="3"/>` +
      `<ellipse cx="115" cy="124" rx="30" ry="21" fill="#f0d2ae"/>` +
      `<path d="M70 140 Q115 162 160 140 L162 156 Q115 176 68 156 Z" ${st(C.green)}/><path d="M80 148 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6" ${line(2.4, '#fff')}/>` +
      `<path d="M140 156 L152 196 L168 192 L154 152 Z" ${st(C.green)}/><path d="M146 172 L160 169" ${line(2.4, '#fff')}/>` +
      eyes(115, 94, 17) + blush(115, 114, 32) +
      g.glow(115, 114, 30, '#ff5a4a', 0.5) + `<ellipse cx="115" cy="114" rx="13" ry="11" fill="${nose}" ${edge(3.5)}/><ellipse cx="110" cy="109" rx="4" ry="2.5" fill="#fff" opacity=".9"/>` +
      `<path d="M106 132 Q115 139 124 132" ${line(3)}/>` +
      sparkle(200, 120, 8) + sparkle(28, 140, 7);
  }) },

  penguin: { name: 'Skating Penguin', w: 220, h: 250, body: make(g => {
    const navy = g.lin([[0, '#5a6aa4'], [1, '#2e3866']]), ice = g.lin([[0, '#e6f6ff', 0.9], [1, '#a9daf7', 0.6]]);
    return `<ellipse cx="110" cy="232" rx="86" ry="14" fill="${ice}" stroke="#7fbfe6" stroke-width="3"/><path d="M50 232 h30 M120 236 h40 M80 228 h16" ${line(2.4, '#fff')}/>` +
      `<path d="M92 200 L84 222 M124 200 L144 216" ${line(10, '#f5873a')}/>` +
      `<path d="M68 222 H104 M130 222 Q150 228 168 210" ${line(4, '#9aa8b8')}/><path d="M66 218 H106 L108 212 H70 Z M132 218 L164 204 L160 198 L130 212 Z" ${st('#ffffff', 3)}/>` +
      `<path d="M52 116 Q14 120 8 92 Q34 104 58 100 Z" fill="${navy}" ${edge()}/><path d="M168 116 Q206 112 212 140 Q186 128 162 130 Z" fill="${navy}" ${edge()}/>` +
      `<path d="M110 34 Q174 34 172 124 Q176 210 110 210 Q44 210 48 124 Q46 34 110 34 Z" fill="${navy}" ${edge()}/>` +
      `<path d="M110 76 Q150 76 150 132 Q152 198 110 198 Q68 198 70 132 Q70 76 110 76 Z" fill="#fffaf2"/>` +
      `<path d="M72 92 Q86 66 110 78 Q134 66 148 92 Q152 114 110 114 Q68 114 72 92 Z" fill="#fffaf2"/>` +
      eyes(110, 92, 15) + blush(110, 108, 28) + `<path d="M100 106 L120 106 L110 118 Z" ${st('#f5873a', 3)}/>` +
      `<path d="M58 130 Q110 150 162 130 L162 146 Q110 166 58 146 Z" ${st(C.red)}/><path d="M70 138 V152 M90 143 V158 M110 145 V160 M130 143 V158 M150 138 V152" stroke="#fff" stroke-width="5"/><path d="M58 130 Q110 150 162 130 L162 146 Q110 166 58 146 Z" ${line()}/>` +
      `<path d="M60 140 Q30 136 14 150 L22 164 Q40 152 62 156 Z" ${st(C.red)}/><path d="M28 146 L34 160" stroke="#fff" stroke-width="5"/>` +
      `<path d="M62 50 Q110 4 158 50 Q110 38 62 50 Z" ${st('#5fbf7f')}/><path d="M66 46 L154 46 L156 58 Q110 48 64 58 Z" ${st('#fff')}/><circle cx="110" cy="16" r="13" ${st('#fff')}/>` +
      `<path d="M78 30 L142 30" ${line(4, '#2f7d50')} stroke-dasharray="3 8"/>` +
      `<path d="M186 60 q6 10 0 20 M196 54 q8 14 0 28" ${line(3, '#8fc8ee')}/>` + sparkle(30, 50, 8) + sparkle(196, 180, 7, '#dff0ff');
  }) },

  polarbear: { name: 'Gift-hug Bear', w: 220, h: 240, body: make(g => {
    const fur = g.rad([[0, '#ffffff'], [0.75, '#f6efe2'], [1, '#e0d2bc']], 0.45, 0.4, 0.65);
    const hat = g.lin([[0, '#f0675e'], [1, '#bc3a33']]);
    return `<ellipse cx="110" cy="178" rx="70" ry="56" fill="${fur}" ${edge()}/>` +
      `<ellipse cx="70" cy="226" rx="24" ry="13" fill="${fur}" ${edge()}/><ellipse cx="150" cy="226" rx="24" ry="13" fill="${fur}" ${edge()}/>` +
      `<circle cx="54" cy="62" r="18" fill="${fur}" ${edge()}/><circle cx="166" cy="62" r="18" fill="${fur}" ${edge()}/><circle cx="54" cy="62" r="8" fill="${C.pink}"/><circle cx="166" cy="62" r="8" fill="${C.pink}"/>` +
      `<ellipse cx="110" cy="98" rx="58" ry="52" fill="${fur}" ${edge()}/>` +
      `<path d="M58 70 Q66 18 124 16 Q170 18 178 54 Q190 80 178 92 L168 60 Q150 50 110 50 Q72 52 58 70 Z" fill="${hat}" ${edge()}/>` +
      `<path d="M54 66 Q110 40 168 60 L170 78 Q110 58 52 84 Z" ${st('#fff')}/><circle cx="182" cy="96" r="15" ${st('#fff')}/>` +
      eyes(110, 98, 18) + blush(110, 116, 32) +
      `<ellipse cx="110" cy="118" rx="20" ry="14" fill="#fffaf2" stroke="${O}" stroke-width="2.5"/><ellipse cx="110" cy="112" rx="8" ry="5.5" fill="${O}"/>` + smile(110, 124, 0.8) +
      `<rect x="72" y="150" width="76" height="62" rx="8" ${st('#5fbf7f')}/><path d="M110 150 V212 M72 180 H148" stroke="${C.red}" stroke-width="10"/><rect x="72" y="150" width="76" height="62" rx="8" ${line()}/>` +
      [[86, 162], [134, 198], [96, 202], [136, 160]].map(([x, y]) => `<path d="${starD(x, y, 5, 2.2)}" fill="#fff"/>`).join('') +
      `<path d="M110 150 Q88 126 80 140 Q78 154 110 150 Q132 126 140 140 Q142 154 110 150 Z" ${st(C.red, 3.5)}/>` +
      `<ellipse cx="66" cy="180" rx="16" ry="24" transform="rotate(30 66 180)" fill="${fur}" ${edge()}/><ellipse cx="154" cy="180" rx="16" ry="24" transform="rotate(-30 154 180)" fill="${fur}" ${edge()}/>` +
      sparkle(26, 120, 8) + sparkle(196, 140, 7, '#fff4c8');
  }) },

  cat: { name: 'Stocking Kitty', w: 200, h: 250, body: make(g => {
    const sock = g.lin([[0, '#ef6a60'], [1, '#bc3a33']]), fur = g.lin([[0, '#ffc07a'], [1, '#f09a45']]);
    return `<path d="M150 36 Q176 22 172 52" ${line(4)}/>` +
      `<path d="M56 96 L56 168 Q56 180 46 188 L28 204 Q8 226 32 238 Q54 246 80 228 L136 186 Q146 178 146 162 L146 96 Z" fill="${sock}" ${edge()}/>` +
      `<path d="M28 204 Q8 226 32 238 Q54 246 70 234 Q50 220 48 190 Z" fill="#fff4e0" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="M60 130 H142 M60 150 H142" ${line(6, '#fff')} stroke-dasharray="1 10"/>` +
      [[100, 172], [76, 196], [120, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" ${line(2.6, '#fff')}/></g>`).join('') +
      `<path d="M66 50 L58 14 L90 34 Z" fill="${fur}" ${edge()}/><path d="M136 50 L144 14 L112 34 Z" fill="${fur}" ${edge()}/><path d="M66 42 L62 24 L80 34 Z M136 42 L140 24 L122 34 Z" fill="${C.pink}"/>` +
      `<ellipse cx="101" cy="70" rx="48" ry="40" fill="${fur}" ${edge()}/>` +
      `<path d="M90 32 l3 12 M101 30 v14 M112 32 l-3 12" ${line(3.5, '#d9772a')}/>` +
      eyes(101, 68, 18, 1.15) + blush(101, 84, 30) +
      `<path d="M96 80 L106 80 L101 86 Z" fill="#ff7a8a" stroke="${O}" stroke-width="2"/><path d="M101 86 Q95 93 89 89 M101 86 Q107 93 113 89" ${line(2.6)}/>` +
      `<path d="M58 76 L34 72 M58 84 L34 88 M144 76 L168 72 M144 84 L168 88" ${line(2.2)}/>` +
      `<rect x="40" y="92" width="122" height="34" rx="16" fill="${g.lin([[0, '#ffffff'], [1, '#e9eef5']])}" ${edge()}/>` +
      `<path d="M50 104 q6 -6 12 0 q6 -6 12 0 M140 104 q6 -6 12 0" ${line(2, '#c9d4e2')}/>` +
      `<ellipse cx="70" cy="98" rx="16" ry="11" fill="${fur}" ${edge()}/><ellipse cx="132" cy="98" rx="16" ry="11" fill="${fur}" ${edge()}/><path d="M64 96 v5 M70 95 v6 M76 96 v5 M126 96 v5 M132 95 v6 M138 96 v5" ${line(2)}/>` +
      sparkle(178, 120, 8) + sparkle(24, 70, 7, '#fff4c8');
  }) },

  gifts: { name: 'Gift Tower', w: 230, h: 220, body: make(g => {
    const stripe = g.raw(`<pattern id="$ID" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="20" height="20" fill="#ffffff"/><rect width="10" height="20" fill="#e5534b"/></pattern>`);
    const dots = g.raw(`<pattern id="$ID" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#4fa56e"/><circle cx="9" cy="9" r="3.4" fill="#fff"/></pattern>`);
    const bow = g.lin([[0, '#ffe58a'], [1, '#e8a321']]);
    return `<rect x="16" y="112" width="108" height="96" rx="8" fill="url(#${stripe})" ${edge()}/><rect x="60" y="112" width="20" height="96" fill="${bow}" stroke="${O}" stroke-width="3"/>` +
      `<rect x="112" y="136" width="100" height="72" rx="8" fill="url(#${dots})" ${edge()}/><rect x="112" y="162" width="100" height="16" fill="${C.red}" stroke="${O}" stroke-width="3"/>` +
      `<rect x="46" y="44" width="80" height="70" rx="8" fill="${g.lin([[0, '#a6d8ff'], [1, '#5a9fe0']])}" ${edge()}/><path d="M86 44 V114" stroke="#fff" stroke-width="12"/><rect x="46" y="44" width="80" height="70" rx="8" ${line()}/>` +
      [[58, 60], [112, 66], [62, 100], [110, 102]].map(([x, y]) => `<path d="${starD(x, y, 6, 2.5)}" fill="#fff"/>`).join('') +
      `<path d="M86 44 Q56 12 46 32 Q42 48 86 44 Q116 12 126 32 Q130 48 86 44 Z" fill="${bow}" ${edge(3.8)}/><path d="M86 44 L74 62 M86 44 L98 62" ${line(6, C.gold2)}/><circle cx="86" cy="44" r="7" fill="${bow}" ${edge(3.5)}/>` +
      `<path d="M162 136 Q144 112 134 124 Q132 136 162 136 Q180 112 190 124 Q192 136 162 136 Z" ${st(C.red, 3.5)}/>` +
      `<path d="M30 112 Q20 96 8 104" ${line(3)}/><rect x="0" y="92" width="22" height="16" rx="3" transform="rotate(-18 11 100)" ${st('#fff4e0', 3)}/>` +
      shine(66, 54, 0.8) + sparkle(200, 110, 9) + sparkle(160, 40, 7, '#fff4c8') + sparkle(20, 60, 6);
  }) },

  santa: { name: 'Jolly Santa', w: 220, h: 230, body: make(g => {
    const hat = g.lin([[0, '#f0675e'], [1, '#b93a35']]), skin = g.rad([[0, '#ffe2cc'], [1, '#f6bf9c']]);
    const beard = 'M40 104 Q30 140 50 166 Q60 198 90 204 Q110 222 130 204 Q160 198 170 166 Q190 140 180 104 Q160 120 110 120 Q60 120 40 104 Z';
    return `<path d="${beard}" fill="#fff" ${edge()}/><path d="M66 176 q8 8 16 0 M104 196 q8 8 16 0 M138 176 q8 8 16 0 M52 144 q8 6 14 0 M154 144 q8 6 14 0" ${line(2.4, '#d6e2ee')}/>` +
      `<ellipse cx="110" cy="102" rx="56" ry="46" fill="${skin}" ${edge()}/>` +
      `<path d="M56 78 Q64 18 126 14 Q172 14 192 60 Q204 92 186 112 L176 74 Q160 62 110 62 Q70 64 56 78 Z" fill="${hat}" ${edge()}/>` +
      `<path d="M150 22 l8 -6 l2 10 Z M164 30 l10 -2 l-4 9 Z" fill="#5fbf7f" stroke="${O}" stroke-width="2.4"/><circle cx="156" cy="32" r="4" fill="${C.red}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M48 76 Q110 46 174 72 Q182 84 174 96 Q110 70 48 96 Q40 86 48 76 Z" ${st('#fff')}/><circle cx="190" cy="120" r="17" ${st('#fff')}/>` +
      eyes(110, 102, 20, 1, { happy: true }) + `<ellipse cx="84" cy="116" rx="12" ry="7" fill="#ff8f8f" opacity=".7"/><ellipse cx="136" cy="116" rx="12" ry="7" fill="#ff8f8f" opacity=".7"/>` +
      `<circle cx="110" cy="114" r="10" fill="#f59a86" ${edge(3)}/>` + shine(106, 110, 0.4) +
      `<path d="M110 128 Q90 118 70 132 Q84 144 110 134 Q136 144 150 132 Q130 118 110 128 Z" ${st('#fff', 3.5)}/>` +
      `<path d="M100 146 Q110 156 120 146" fill="#c73a3a" stroke="${O}" stroke-width="2.6"/>` +
      sparkle(26, 60, 8) + sparkle(30, 180, 6, '#fff4c8') + sparkle(196, 180, 7);
  }) },

  candy: { name: 'Ribbon Candy Cane', w: 170, h: 230, body: make(g => {
    const p = 'M104 214 L104 76 Q104 28 70 28 Q38 28 38 62';
    return `<path d="${p}" ${line(36)}/><path d="${p}" ${line(26, '#fff')}/><path d="${p}" fill="none" stroke="${C.red}" stroke-width="26" stroke-dasharray="12 14"/><path d="${p}" fill="none" stroke="#5fbf7f" stroke-width="26" stroke-dasharray="3 23" stroke-dashoffset="-14"/>` +
      `<path d="M96 210 L96 78 Q96 40 70 38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>` +
      `<path d="M104 118 Q74 94 64 108 Q60 124 104 118 Q134 94 144 108 Q148 124 104 118 Z" fill="${g.lin([[0, '#ff8a80'], [1, '#d9433b']])}" ${edge(3.8)}/>` +
      `<path d="M104 118 L86 156 L96 154 L100 164 Z M104 118 L124 154 L114 152 L110 162 Z" ${st('#e5534b', 3.2)}/>` +
      `<circle cx="104" cy="118" r="8" ${st('#c73a3a', 3)}/>` +
      `<path d="M98 132 Q92 150 104 154 Q116 150 110 132 Z" fill="${g.lin([[0, '#ffe58a'], [1, '#e8a321']])}" ${edge(3)}/><circle cx="104" cy="152" r="3" fill="${O}"/>` +
      sparkle(146, 60, 9) + sparkle(30, 120, 7, '#fff4c8') + sparkle(150, 190, 6);
  }) },

  cocoa: { name: 'Marshmallow Cocoa', w: 220, h: 220, body: make(g => {
    const mug = g.lin([[0, '#f0675e'], [1, '#b93a35']]), drink = g.rad([[0, '#a8683f'], [1, '#6a3b20']]);
    return `<path d="M92 50 C80 30 104 18 110 34 C116 18 140 30 128 50 L110 64 Z" fill="#fff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M158 104 Q198 104 194 138 Q190 168 152 166" ${line(26)}/><path d="M158 104 Q198 104 194 138 Q190 168 152 166" ${line(16, '#d9534b')}/>` +
      `<path d="M30 84 L170 84 L160 190 Q158 206 138 206 L62 206 Q42 206 40 190 Z" fill="${mug}" ${edge()}/>` +
      `<path d="M40 120 L162 120 L158 156 L44 156 Z" fill="#fff4e0" stroke="${O}" stroke-width="3"/><path d="M46 138 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l6 6" ${line(3, '#4fa56e')}/>` +
      `<ellipse cx="100" cy="86" rx="70" ry="15" fill="${drink}" ${edge()}/>` +
      `<path d="M140 90 L168 20" ${line(14)}/><path d="M140 90 L168 20" ${line(8, '#fff')}/><path d="M140 90 L168 20" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="6 6"/><path d="M168 20 Q178 4 190 14" ${line(14)}/><path d="M168 20 Q178 4 190 14" ${line(8, C.red)}/>` +
      `<rect x="52" y="62" width="40" height="34" rx="10" transform="rotate(-10 72 79)" ${st('#fff', 3.5)}/><rect x="92" y="60" width="38" height="32" rx="10" transform="rotate(8 111 76)" ${st('#ffd1dc', 3.5)}/>` +
      `<g transform="rotate(-10 72 79)">${eyes(72, 78, 8, 0.6)}${smile(72, 86, 0.6)}</g><g transform="rotate(8 111 76)">${eyes(111, 74, 8, 0.6, { happy: true })}${blush(111, 82, 12, 0.5)}</g>` +
      `<ellipse cx="160" cy="132" rx="6" ry="10" fill="#fff" opacity=".35"/>` + shine(54, 108, 1) +
      sparkle(26, 40, 8) + sparkle(200, 70, 6, '#fff4c8');
  }) },

  ornament: { name: 'Glass Bauble', w: 190, h: 230, body: make(g => {
    const glass = g.rad([[0, '#ffd0dc'], [0.45, '#f06a8a'], [1, '#a8304f']], 0.38, 0.35, 0.7);
    const cap = g.lin([[0, '#fff1a8'], [0.5, '#f7c948'], [1, '#c98a1c']], 0, 0, 1, 0);
    return `<path d="M95 40 Q70 6 56 20 Q50 34 95 40 Q120 6 134 20 Q140 34 95 40 Z" fill="${g.lin([[0, '#7fd39a'], [1, '#2f7d50']])}" ${edge(3.8)}/><circle cx="95" cy="38" r="6" ${st('#2f7d50', 3)}/>` +
      `<rect x="76" y="40" width="38" height="24" rx="5" fill="${cap}" ${edge()}/><path d="M84 40 V64 M95 40 V64 M106 40 V64" ${line(2, '#b07a14')}/>` +
      g.glow(95, 140, 92, '#ff9ab8', 0.3) +
      `<circle cx="95" cy="140" r="76" fill="${glass}" ${edge()}/>` +
      `<g opacity=".9">${[0, 60, 120].map(a => `<path d="M95 112 V168 M95 124 l-8 -8 M95 124 l8 -8 M95 156 l-8 8 M95 156 l8 8" transform="rotate(${a} 95 140)" ${line(3.2, '#fff')}/>`).join('')}</g>` +
      `<path d="M26 120 Q95 104 164 120 M24 162 Q95 178 166 162" ${line(5, '#ffe58a')} stroke-dasharray="2 9"/>` +
      `<path d="M42 110 Q50 80 80 72" ${line(9, '#fff')} opacity=".7"/><circle cx="46" cy="132" r="5" fill="#fff" opacity=".7"/>` +
      sparkle(160, 76, 9) + sparkle(170, 200, 7) + sparkle(22, 196, 6, '#fff4c8');
  }) },

  bell: { name: 'Golden Bells', w: 220, h: 210, body: make(g => {
    const gold = g.lin([[0, '#fff1a8'], [0.45, '#f7c948'], [1, '#c98a1c']], 0, 0, 1, 1);
    const bellP = 'M58 76 Q60 38 88 34 Q116 38 118 76 L122 128 Q126 140 138 144 L38 144 Q50 140 54 128 Z';
    const one = `<path d="${bellP}" fill="${gold}" ${edge()}/><path d="M48 128 Q88 120 128 128" ${line(3)}/><circle cx="88" cy="156" r="11" fill="${gold}" ${edge()}/><path d="M70 50 Q68 80 72 116" ${line(7, '#fff')} opacity=".7"/>`;
    return `<path d="M30 70 q-10 20 0 40 M190 70 q10 20 0 40 M18 60 q-16 30 0 60 M202 60 q16 30 0 60" ${line(3.5, '#f7c948')}/>` +
      `<g transform="rotate(-16 88 96)">${one}</g>` +
      `<g transform="rotate(16 132 96) translate(44 0)">${one}</g>` +
      `<path d="M110 36 Q78 0 62 18 Q54 38 110 36 Q142 0 158 18 Q166 38 110 36 Z" fill="${g.lin([[0, '#ff8a80'], [1, '#c73a3a']])}" ${edge(3.8)}/>` +
      `<path d="M110 36 L96 66 M110 36 L124 66" ${line(8, '#c73a3a')}/>` +
      `<path d="M94 46 Q70 40 66 58 Q82 54 94 46 Z M126 46 Q150 40 154 58 Q138 54 126 46 Z" ${st('#4fa56e', 3)}/>` +
      `<circle cx="104" cy="44" r="5" ${st(C.red, 2.4)}/><circle cx="116" cy="46" r="5" ${st(C.red, 2.4)}/><circle cx="110" cy="36" r="7" ${st('#c73a3a', 3)}/>` +
      sparkle(30, 160, 8, '#fff4c8') + sparkle(196, 166, 9) + sparkle(110, 192, 6);
  }) },

  star: { name: 'Shining Star', w: 220, h: 220, body: make(g => {
    const gold = g.rad([[0, '#fffbd8'], [0.55, '#ffd84a'], [1, '#f0a21e']], 0.45, 0.4, 0.6);
    return g.glow(110, 114, 104, '#ffe27a', 0.55) +
      `<path d="${starD(110, 118, 88, 44)}" fill="${gold}" ${edge()}/>` +
      `<path d="${starD(110, 118, 70, 35)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 8" opacity=".8"/>` +
      eyes(110, 112, 18, 1.15) + blush(110, 130, 32) + openSmile(110, 128, 0.9) + shine(76, 96, 1.1) +
      sparkle(190, 40, 10) + sparkle(26, 44, 8) + sparkle(200, 190, 7, '#fff4c8');
  }) },

  snowflake: { name: 'Crystal Snowflake', w: 220, h: 220, body: make(g => {
    let arms = '';
    for (let i = 0; i < 6; i++) arms += `<g transform="rotate(${i * 60} 110 110)"><path d="M110 110 V22 M110 54 L90 36 M110 54 L130 36 M110 80 L96 68 M110 80 L124 68 M110 30 L102 22 M110 30 L118 22"/></g>`;
    return g.glow(110, 110, 100, '#bfe6ff', 0.5) +
      `<g ${line(17)}>${arms}</g><g ${line(10, '#bfe6ff')}>${arms}</g><g ${line(3.5, '#ffffff')}>${arms}</g>` +
      `<path d="M110 84 L132 97 L132 123 L110 136 L88 123 L88 97 Z" fill="${g.lin([[0, '#ffffff'], [1, '#8fd0f7']], 0, 0, 1, 1)}" ${edge()}/>` +
      `<path d="M110 84 L110 136 M88 97 L132 123 M132 97 L88 123" ${line(1.6, '#7fb8dc')}/>` + shine(100, 98, 0.6) +
      sparkle(190, 36, 10) + sparkle(30, 190, 8) + sparkle(196, 184, 6);
  }) },

  wreath: { name: 'Cozy Wreath', w: 220, h: 236, body: make(g => {
    let leaves = '';
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, r = 68 + (i % 2) * 8, x = 110 + Math.cos(a) * r, y = 110 + Math.sin(a) * r;
      const col = ['#4fa56e', '#2f7d50', '#6cc68a'][i % 3];
      leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="24" ry="11" transform="rotate(${(a * 180 / Math.PI + 60 + (i % 3) * 20).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${col}" stroke="${O}" stroke-width="3"/>`;
    }
    const berries = [[40, 80], [60, 50], [170, 60], [182, 120], [150, 176], [70, 172], [46, 140], [130, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" ${st(C.red, 2.6)}/><circle cx="${x - 2}" cy="${y - 3}" r="2.2" fill="#fff"/>`).join('');
    return `<circle cx="110" cy="110" r="74" fill="none" stroke="${O}" stroke-width="40"/>${leaves}` +
      `<path d="M60 84 Q110 50 160 84 M56 140 Q110 176 164 140" ${line(4, '#ffe58a')} stroke-dasharray="2 9"/>` + berries +
      `<path d="M110 190 L90 226 L100 224 L104 232 Z M110 190 L132 226 L122 224 L118 232 Z" ${st('#e5534b', 3.4)}/>` +
      `<path d="M110 190 Q76 160 66 178 Q62 196 110 190 Q144 160 154 178 Q158 196 110 190 Z" fill="${g.lin([[0, '#ff8a80'], [1, '#c73a3a']])}" ${edge(3.8)}/><circle cx="110" cy="190" r="9" ${st('#c73a3a', 3)}/>` +
      `<path d="M96 204 Q90 220 100 222 Q108 220 104 204 Z" fill="#f7c948" stroke="${O}" stroke-width="2.6"/>` +
      sparkle(196, 30, 9) + sparkle(24, 30, 7, '#fff4c8');
  }) },

  lamp: { name: 'Snowy Lamppost', w: 150, h: 260, body: make(g => {
    const light = g.rad([[0, '#fffbe0'], [0.6, '#ffd45e'], [1, '#ffab3b']]);
    const p = 'M75 90 V236';
    return g.glow(75, 58, 66, '#ffd45e', 0.55) +
      `<path d="${p}" ${line(20)}/><path d="${p}" ${line(12, '#fff')}/><path d="${p}" fill="none" stroke="${C.red}" stroke-width="12" stroke-dasharray="10 10"/>` +
      `<rect x="48" y="230" width="54" height="20" rx="8" ${st('#3d4a78')}/><path d="M38 250 Q75 238 112 250" ${st('#fff', 3.5)}/>` +
      `<path d="M50 88 L100 88 L94 42 L56 42 Z" fill="${light}" ${edge()}/><path d="M75 42 V88 M53 64 H97" ${line(3, '#c98a1c')} opacity=".5"/>` +
      `<path d="M42 42 L108 42 L75 16 Z" ${st('#3d4a78')}/><path d="M48 40 Q60 26 75 18 Q92 26 104 40 Q94 46 86 40 Q78 46 70 40 Q60 46 48 40 Z" ${st('#fff', 3.2)}/><circle cx="75" cy="12" r="6" ${st('#3d4a78', 3)}/>` +
      `<rect x="44" y="86" width="62" height="10" rx="5" ${st('#3d4a78')}/>` +
      `<circle cx="75" cy="136" r="20" fill="none" stroke="${O}" stroke-width="15"/><circle cx="75" cy="136" r="20" fill="none" stroke="#4fa56e" stroke-width="8"/>` +
      `<path d="M75 154 Q60 140 54 150 Q52 162 75 154 Q90 140 96 150 Q98 162 75 154 Z" ${st(C.red, 3)}/>` +
      sparkle(128, 20, 8) + sparkle(18, 110, 7, '#fff4c8') + sparkle(130, 190, 6);
  }) },

  bulb: { name: 'Light Bulb', w: 150, h: 200, body: make(g => {
    const glass = g.rad([[0, '#fff6d0'], [0.5, '#ffd23f'], [1, '#f08a1c']], 0.4, 0.38, 0.65);
    return g.glow(75, 120, 74, '#ffd23f', 0.6) +
      `<path d="M75 10 V30" ${line(4, '#2f5a3a')}/>` +
      `<rect x="54" y="30" width="42" height="34" rx="6" fill="${g.lin([[0, '#6cc68a'], [1, '#2f7d50']], 0, 0, 1, 0)}" ${edge()}/><path d="M54 42 H96 M54 52 H96" ${line(2.4)}/>` +
      `<path d="M75 186 Q30 170 32 120 Q34 80 60 64 L90 64 Q116 80 118 120 Q120 170 75 186 Z" fill="${glass}" ${edge()}/>` +
      eyes(75, 122, 14) + blush(75, 136, 24) + smile(75, 134) +
      `<path d="M48 100 Q50 84 62 76" ${line(6, '#fff')} opacity=".75"/>` +
      sparkle(128, 70, 8) + sparkle(20, 160, 7, '#fff');
  }) },

  moon: { name: 'Sleepy Moon', w: 200, h: 220, body: make(g => {
    const moon = g.rad([[0, '#fff6c8'], [0.6, '#ffe27a'], [1, '#f2b63a']], 0.35, 0.45, 0.7);
    return g.glow(90, 120, 96, '#ffe9a0', 0.45) +
      `<path d="M120 40 Q40 50 40 128 Q44 204 132 210 Q72 172 74 126 Q76 76 120 40 Z" fill="${moon}" ${edge()}/>` +
      `<path d="M120 40 Q96 20 70 34 Q54 42 44 30 Q46 56 76 60 Q100 60 120 40 Z" fill="${g.lin([[0, '#9fb6f0'], [1, '#5d7fcf']])}" ${edge()}/><path d="M56 44 L104 46 M64 54 L98 52" ${line(4, '#fff')} opacity=".6"/><circle cx="38" cy="26" r="11" ${st('#fff')}/>` +
      `<path d="M58 118 q6 6 12 0" ${line(3.2)}/><path d="M62 140 Q68 146 74 140" ${line(3)}/><ellipse cx="54" cy="132" rx="7" ry="4" fill="${C.blush}" opacity=".6"/>` +
      `<path d="M140 76 h16 l-16 18 h16 M162 44 h22 l-22 24 h22" ${line(9)}/><path d="M140 76 h16 l-16 18 h16 M162 44 h22 l-22 24 h22" ${line(4.5, '#9fb6f0')}/>` +
      `<path d="${starD(160, 140, 14, 6)}" ${st('#ffe27a', 3)}/><path d="${starD(146, 184, 9, 4)}" ${st('#ffe27a', 2.6)}/>` + sparkle(180, 110, 6);
  }) },
};

// Stickers that look great standing up in the pop-up scene
export const POP_FRIENDLY = ['house', 'tree', 'snowman', 'reindeer', 'penguin', 'polarbear', 'gingerbread', 'santa', 'gifts', 'cat', 'lamp', 'candy'];
// Charms hanging under the card (pull to trigger)
export const CHARMS = [
  { id: 'music', st: 'bell', label: 'Music' },
  { id: 'lights', st: 'bulb', label: 'Lights' },
  { id: 'snow', st: 'snowflake', label: 'Snow' },
  { id: 'sparkle', st: 'star', label: 'Sparkle' },
];

export function stickerSVG(id) {
  const s = STICKERS[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" width="${s.w * 4}" height="${s.h * 4}">${s.body}</svg>`;
}
