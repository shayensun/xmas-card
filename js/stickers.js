// Original SVG stickers in a soft, retro, hand-drawn style:
// muted colors, chunky brown outlines, closed-eye smiles, creamy snow trims.
// Every sticker: { name, w, h, body }  (viewBox = 0 0 w h)

const O = '#5b3a2c';   // outline
const SW = 5;
export const PAL = {
  red: '#d9605a', red2: '#b9473f', cream: '#fbf1de', cream2: '#f1e0c2', green: '#8fab74', green2: '#6f8f5a',
  mustard: '#f2c35b', mustard2: '#d9a23c', blue: '#a9c7d6', blue2: '#86a9bb', brown: '#b9825a', brown2: '#8a5a3c',
  skin: '#f8dcc4', blush: '#f3a39a', gray: '#7d8ea6', orange: '#eea25a', pink: '#f2b9b0', glass: '#d6e7ec',
};
const P = PAL;
const f = (fill, w = SW) => `fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ln = (w = SW, c = O) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// union of shapes with one clean outline
const blob = (shapes, fill, w = SW) => `<g fill="${O}" stroke="${O}" stroke-width="${w * 2}" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
const happy = (cx, cy, gap, k = 1) => [cx - gap, cx + gap].map(x => `<path d="M${x - 6 * k} ${cy + 2 * k} Q${x} ${cy - 6 * k} ${x + 6 * k} ${cy + 2 * k}" ${ln(3.6 * k)}/>`).join('');
const dots = (cx, cy, gap, k = 1) => [cx - gap, cx + gap].map(x => `<ellipse cx="${x}" cy="${cy}" rx="${4 * k}" ry="${5 * k}" fill="${O}"/><circle cx="${x + 1.4 * k}" cy="${cy - 1.8 * k}" r="${1.5 * k}" fill="#fff"/>`).join('');
const blush = (cx, cy, gap, k = 1) => [cx - gap, cx + gap].map(x => `<ellipse cx="${x}" cy="${cy}" rx="${8 * k}" ry="${5.5 * k}" fill="${P.blush}" opacity=".85"/>`).join('');
const mouth = (cx, cy, k = 1) => `<path d="M${cx - 7 * k} ${cy} Q${cx} ${cy + 12 * k} ${cx + 7 * k} ${cy} Z" ${f('#c9534b', 3 * k)}/><path d="M${cx - 3.5 * k} ${cy + 5.5 * k} Q${cx} ${cy + 3 * k} ${cx + 3.5 * k} ${cy + 5.5 * k}" fill="#f3a39a"/>`;
const smile = (cx, cy, k = 1) => `<path d="M${cx - 6 * k} ${cy} Q${cx} ${cy + 7 * k} ${cx + 6 * k} ${cy}" ${ln(3.2 * k)}/>`;
// wavy snow / icing band between x1..x2 at y (bumps hang down)
function wave(x1, x2, y, h = 8, n = 6) {
  const step = (x2 - x1) / n; let d = `M${x1} ${y}`;
  for (let i = 0; i < n; i++) d += ` Q${x1 + step * (i + 0.5)} ${y + h * 2} ${x1 + step * (i + 1)} ${y}`;
  return d;
}
// fluffy cloud-like band (fur trim): bumps along a line
function fluff(x1, x2, y, r = 10) {
  const n = Math.max(2, Math.round((x2 - x1) / (r * 1.5))); let s = '';
  for (let i = 0; i <= n; i++) s += `<circle cx="${(x1 + (x2 - x1) * i / n).toFixed(1)}" cy="${y + (i % 2 ? 2 : -2)}" r="${r}"/>`;
  return s;
}
function star(cx, cy, R, r, n = 5, rot = -90) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
  return d + 'Z';
}
function flake(cx, cy, r, color = '#fff', w = 4) {
  let d = '';
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * r, s = Math.sin(a) * r; d += `M${cx - c} ${cy - s} L${cx + c} ${cy + s} `; }
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, x = cx + Math.cos(a) * r * 0.6, y = cy + Math.sin(a) * r * 0.6;
    const b1 = a + 0.9, b2 = a - 0.9, l = r * 0.3;
    d += `M${x} ${y} L${x + Math.cos(b1) * l} ${y + Math.sin(b1) * l} M${x} ${y} L${x + Math.cos(b2) * l} ${y + Math.sin(b2) * l} `;
  }
  return `<path d="${d}" ${ln(w, color)}/>`;
}
const bow = (cx, cy, s = 1, col = P.red) =>
  `<path d="M${cx} ${cy} Q${cx - 34 * s} ${cy - 30 * s} ${cx - 40 * s} ${cy - 4 * s} Q${cx - 38 * s} ${cy + 18 * s} ${cx} ${cy} Z" ${f(col)}/>` +
  `<path d="M${cx} ${cy} Q${cx + 34 * s} ${cy - 30 * s} ${cx + 40 * s} ${cy - 4 * s} Q${cx + 38 * s} ${cy + 18 * s} ${cx} ${cy} Z" ${f(col)}/>` +
  `<path d="M${cx - 4 * s} ${cy + 2 * s} L${cx - 18 * s} ${cy + 32 * s} L${cx - 6 * s} ${cy + 28 * s} Z M${cx + 4 * s} ${cy + 2 * s} L${cx + 18 * s} ${cy + 32 * s} L${cx + 6 * s} ${cy + 28 * s} Z" ${f(col, 4)}/>` +
  `<ellipse cx="${cx}" cy="${cy}" rx="${10 * s}" ry="${9 * s}" ${f(col)}/>`;
const holly = (cx, cy, s = 1) =>
  `<path d="M${cx} ${cy} Q${cx - 20 * s} ${cy - 30 * s} ${cx - 50 * s} ${cy - 26 * s} Q${cx - 40 * s} ${cy - 14 * s} ${cx - 44 * s} ${cy - 2 * s} Q${cx - 24 * s} ${cy + 4 * s} ${cx} ${cy} Z" ${f(P.green)}/>` +
  `<path d="M${cx} ${cy} Q${cx + 20 * s} ${cy - 30 * s} ${cx + 50 * s} ${cy - 26 * s} Q${cx + 40 * s} ${cy - 14 * s} ${cx + 44 * s} ${cy - 2 * s} Q${cx + 24 * s} ${cy + 4 * s} ${cx} ${cy} Z" ${f(P.green)}/>` +
  [[-9, -4], [9, -4], [0, -14], [0, 5]].map(([dx, dy]) => `<circle cx="${cx + dx * s}" cy="${cy + dy * s}" r="${9 * s}" ${f(P.red, 4)}/>`).join('');

export const STICKERS = {
  santa: { name: 'Waving Santa', w: 230, h: 250, body:
    `<rect x="72" y="208" width="34" height="30" rx="12" ${f(P.brown2)}/><rect x="124" y="208" width="34" height="30" rx="12" ${f(P.brown2)}/>` +
    `<path d="M152 150 Q186 130 190 98" ${ln(30)}/><path d="M152 150 Q186 130 190 98" ${ln(20, P.red)}/><ellipse cx="192" cy="92" rx="18" ry="20" ${f(P.red)}/>` +
    `<path d="M74 152 Q50 170 54 196" ${ln(30)}/><path d="M74 152 Q50 170 54 196" ${ln(20, P.red)}/><circle cx="55" cy="200" r="14" ${f(P.cream)}/>` +
    `<path d="M70 146 Q115 130 160 146 L172 206 Q115 218 58 206 Z" ${f(P.red)}/>` +
    blob(fluff(60, 170, 206, 11), P.cream) +
    `<rect x="64" y="172" width="102" height="16" ${f(P.brown2, 4)}/><rect x="102" y="167" width="26" height="26" rx="4" ${f(P.mustard, 4)}/><rect x="110" y="175" width="10" height="10" fill="${P.brown2}"/>` +
    blob(`<circle cx="115" cy="132" r="34"/><circle cx="82" cy="118" r="15"/><circle cx="84" cy="140" r="16"/><circle cx="98" cy="158" r="16"/><circle cx="118" cy="164" r="16"/><circle cx="138" cy="158" r="16"/><circle cx="150" cy="140" r="16"/><circle cx="150" cy="118" r="15"/>`, P.cream) +
    `<ellipse cx="115" cy="112" rx="34" ry="27" ${f(P.skin)}/>` +
    happy(115, 108, 15) + blush(115, 118, 25) + `<circle cx="115" cy="117" r="6" ${f(P.pink, 3)}/>` +
    `<path d="M115 124 Q100 118 92 128 Q104 136 115 128 Q126 136 138 128 Q130 118 115 124 Z" ${f(P.cream, 3.5)}/>` + mouth(115, 136, 0.8) +
    `<path d="M76 84 Q76 36 126 30 Q160 28 168 66 L156 86 Z" ${f(P.red)}/><path d="M80 58 Q60 46 46 64" ${ln(28)}/><path d="M80 58 Q60 46 46 64" ${ln(18, P.red)}/><circle cx="40" cy="70" r="16" ${f(P.cream)}/>` +
    blob(fluff(72, 160, 84, 11), P.cream) },

  snowman: { name: 'Cheery Snowman', w: 230, h: 250, body:
    `<path d="M70 150 L34 112" ${ln(6, P.brown2)}/><path d="M160 150 L196 112" ${ln(6, P.brown2)}/>` +
    `<ellipse cx="30" cy="104" rx="15" ry="17" ${f(P.blue)}/><ellipse cx="200" cy="104" rx="15" ry="17" ${f(P.blue)}/>` +
    `<ellipse cx="115" cy="188" rx="64" ry="54" ${f(P.cream)}/>` +
    `<circle cx="115" cy="172" r="8" ${f(P.blue, 3.5)}/><circle cx="115" cy="198" r="8" ${f(P.blue, 3.5)}/>` +
    `<circle cx="115" cy="104" r="48" ${f(P.cream)}/>` +
    `<path d="M66 138 Q115 156 164 138 L166 156 Q115 172 64 156 Z" ${f(P.red)}/>` +
    `<path d="M80 144 L80 160 M98 148 L98 165 M116 149 L116 166 M134 148 L134 164 M152 144 L152 159" stroke="${P.cream}" stroke-width="7"/><path d="M66 138 Q115 156 164 138 L166 156 Q115 172 64 156 Z" ${ln()}/>` +
    `<path d="M134 156 L140 206 L162 204 L152 154 Z" ${f(P.red)}/><path d="M139 172 L156 170 M140 186 L158 184" stroke="${P.cream}" stroke-width="7"/><path d="M134 156 L140 206 L162 204 L152 154 Z" ${ln()}/><path d="M144 206 v10 M152 205 v10 M159 204 v10" ${ln(3)}/>` +
    `<path d="M68 88 Q66 36 115 34 Q164 36 162 88 Z" ${f(P.cream)}/>` +
    `<path d="M86 44 V86 M100 38 V86 M115 36 V86 M130 38 V86 M144 44 V86" ${ln(2.5, P.cream2)}/>` +
    `<rect x="62" y="78" width="106" height="20" rx="10" ${f(P.blue)}/><circle cx="115" cy="28" r="16" ${f(P.cream)}/>` +
    happy(115, 112, 16) + blush(115, 124, 28) + `<path d="M112 116 L124 120 L112 124 Z" ${f(P.orange, 3)}/>` + mouth(115, 132, 0.8) },

  wreath: { name: 'Cozy Wreath', w: 230, h: 230, body: (() => {
    let ring = '';
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ring += `<circle cx="${(115 + Math.cos(a) * 72).toFixed(1)}" cy="${(125 + Math.sin(a) * 72).toFixed(1)}" r="28"/>`; }
    const orn = [[52, 108, P.mustard], [178, 100, P.blue], [72, 176, P.blue], [160, 178, P.mustard], [115, 198, P.mustard], [60, 140, P.red]];
    return `<mask id="hole"><rect width="230" height="230" fill="#fff"/><circle cx="115" cy="125" r="40" fill="#000"/></mask>` +
      `<g mask="url(#hole)">${blob(ring, P.green)}</g>` +
      `<circle cx="115" cy="125" r="40" fill="none" stroke="${O}" stroke-width="${SW}"/>` +
      `<path d="M58 152 Q70 162 80 154 Q90 166 100 158 M138 160 Q150 168 160 156 Q170 162 176 150 M150 76 Q160 86 172 78" ${ln(6, P.cream)}/>` +
      orn.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" ${f(c, 3.5)}/>`).join('') +
      bow(115, 54, 1.05);
  })() },

  globe: { name: 'Snow Globe', w: 230, h: 250, body:
    `<path d="M50 196 L180 196 L196 238 L34 238 Z" ${f(P.red)}/><path d="${wave(48, 182, 214, 6, 6)}" ${ln(5, P.cream)}/>` +
    `<circle cx="115" cy="106" r="88" ${f(P.glass)}/>` +
    `<path d="M32 140 Q115 120 198 140 Q196 176 160 192 L70 192 Q34 176 32 140 Z" fill="${P.cream}"/>` +
    `<path d="M64 132 L80 98 L96 132 Z M134 132 L150 96 L166 132 Z" ${f(P.green, 4)}/><path d="M72 110 Q80 102 88 110 M142 108 Q150 100 158 108" ${ln(4, P.cream)}/>` +
    `<rect x="92" y="100" width="46" height="42" ${f(P.cream)}/><path d="M84 104 L115 76 L146 104 Z" ${f(P.red)}/><path d="M86 102 Q100 92 115 78 Q130 92 144 102 Q132 108 122 102 Q112 110 100 102 Q92 108 86 102 Z" ${f('#fff', 3.5)}/>` +
    `<rect x="128" y="74" width="10" height="18" ${f(P.red, 3.5)}/><rect x="98" y="112" width="14" height="14" rx="2" ${f(P.mustard, 3)}/><path d="M118 142 V124 Q118 116 126 116 Q134 116 134 124 V142 Z" ${f(P.brown, 3)}/>` +
    `<path d="M32 140 Q115 120 198 140" ${ln(4)}/>` +
    [[60, 60], [90, 40], [150, 46], [176, 80], [50, 100], [178, 118], [118, 30], [140, 70], [72, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('') +
    `<path d="M58 66 Q70 40 98 28" ${ln(8, '#ffffff')} opacity=".7"/>` +
    `<circle cx="115" cy="106" r="88" fill="none" stroke="${O}" stroke-width="${SW}"/>` },

  bell: { name: 'Jingle Bells', w: 240, h: 230, body: (() => {
    const b = (cx) => `<path d="M${cx - 44} 188 Q${cx - 34} 176 ${cx - 34} 140 Q${cx - 32} 96 ${cx} 92 Q${cx + 32} 96 ${cx + 34} 140 Q${cx + 34} 176 ${cx + 44} 188 Z" ${f(P.mustard)}/><circle cx="${cx}" cy="196" r="13" ${f(P.mustard2, 4)}/><path d="M${cx - 18} 112 Q${cx - 24} 140 ${cx - 22} 172" ${ln(7, '#fbe3a1')}/>`;
    return `<g transform="rotate(-12 82 150)">${b(82)}</g><g transform="rotate(12 158 150)">${b(158)}</g>` + holly(120, 54, 1.1) + bow(120, 92, 0.95);
  })() },

  mittens: { name: 'Warm Mittens', w: 240, h: 220, body: (() => {
    const m = (dx, rot) => `<g transform="translate(${dx} 0) rotate(${rot} 70 110)">` +
      blob(`<rect x="28" y="30" width="92" height="140" rx="46"/><rect x="2" y="78" width="44" height="64" rx="22" transform="rotate(-20 24 110)"/>`, P.red) +
      `<path d="${wave(34, 114, 62, 5, 4)}" ${ln(5, P.cream)}/>` + flake(74, 110, 22, P.cream, 5) +
      blob(fluff(24, 124, 176, 13), P.cream) + `</g>`;
    return m(-4, -10) + m(96, 10);
  })() },

  penguin: { name: 'Santa Penguin', w: 230, h: 250, body:
    `<ellipse cx="82" cy="232" rx="26" ry="12" ${f(P.mustard)}/><ellipse cx="148" cy="232" rx="26" ry="12" ${f(P.mustard)}/>` +
    `<path d="M48 140 Q20 170 34 196 Q52 182 60 160 Z" ${f(P.gray)}/><path d="M182 140 Q210 170 196 196 Q178 182 170 160 Z" ${f(P.gray)}/>` +
    `<path d="M115 56 Q182 56 180 140 Q184 228 115 228 Q46 228 50 140 Q48 56 115 56 Z" ${f(P.gray)}/>` +
    `<path d="M72 112 Q80 76 115 84 Q150 76 158 112 Q170 160 156 196 Q140 220 115 220 Q90 220 74 196 Q60 160 72 112 Z" fill="${P.cream}"/>` +
    happy(115, 116, 19) + blush(115, 130, 32) + `<path d="M104 126 Q115 120 126 126 Q122 140 115 142 Q108 140 104 126 Z" ${f(P.mustard, 3.5)}/>` +
    `<path d="M60 156 Q115 176 170 156 L172 176 Q115 196 58 176 Z" ${f(P.red)}/>` + [[78, 168], [100, 174], [122, 176], [144, 172], [162, 165]].map(([x, y]) => flake(x, y, 6, P.cream, 2.4)).join('') +
    `<path d="M70 176 L64 216 L84 218 L88 178 Z" ${f(P.red)}/><path d="M66 218 v8 M74 219 v8 M82 219 v8" ${ln(3)}/>` +
    `<path d="M62 64 Q64 14 122 10 Q170 10 178 46 L162 66 Z" ${f(P.red)}/><path d="M168 50 Q196 52 200 84" ${ln(28)}/><path d="M168 50 Q196 52 200 84" ${ln(18, P.red)}/><circle cx="200" cy="92" r="16" ${f(P.cream)}/>` +
    blob(fluff(58, 174, 66, 11), P.cream) },

  house: { name: 'Gingerbread House', w: 230, h: 240, body:
    `<rect x="150" y="40" width="28" height="50" ${f(P.brown)}/><path d="M144 40 Q164 24 184 40 Q176 48 164 44 Q152 48 144 40 Z" ${f(P.cream)}/>` +
    `<rect x="42" y="106" width="146" height="110" ${f(P.brown)}/>` +
    `<path d="M24 118 L115 34 L206 118 Q115 126 24 118 Z" ${f(P.cream)}/><path d="M30 116 ${wave(30, 200, 116, 7, 8).slice(1)}" ${ln(4)}/>` +
    [[60, 104, P.red], [82, 88, P.blue], [104, 74, P.red], [126, 72, P.mustard], [148, 84, P.blue], [170, 98, P.red], [92, 108, P.mustard], [138, 108, P.red], [115, 96, P.blue]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" ${f(c, 2.6)}/>`).join('') +
    `<circle cx="115" cy="142" r="20" ${f(P.mustard)}/><path d="M115 122 V162 M95 142 H135" ${ln(4)}/>` +
    [62, 146].map(x => `<path d="M${x} 196 V170 Q${x} 156 ${x + 11} 156 Q${x + 22} 156 ${x + 22} 170 V196 Z" ${f(P.mustard)}/><path d="M${x + 11} 156 V196 M${x} 176 H${x + 22}" ${ln(3.5)}/>`).join('') +
    `<path d="M94 216 V184 Q94 166 115 166 Q136 166 136 184 V216 Z" ${f(P.red)}/><circle cx="128" cy="194" r="3.5" fill="${P.cream}"/>` +
    `<path d="M42 216 V108" ${ln(14)}/><path d="M42 216 V108" ${ln(8, P.cream)}/><path d="M42 216 V108" fill="none" stroke="${P.red}" stroke-width="8" stroke-dasharray="7 7"/>` +
    `<path d="M188 216 V108" ${ln(14)}/><path d="M188 216 V108" ${ln(8, P.cream)}/><path d="M188 216 V108" fill="none" stroke="${P.red}" stroke-width="8" stroke-dasharray="7 7"/>` +
    blob(fluff(30, 200, 222, 12), P.cream) },

  sleigh: { name: 'Gift Sleigh', w: 250, h: 220, body:
    `<rect x="70" y="40" width="70" height="66" rx="6" ${f(P.green)}/><path d="M105 40 V106 M70 72 H140" ${ln(10, P.red)}/><rect x="70" y="40" width="70" height="66" rx="6" ${ln()}/>` +
    `<rect x="36" y="78" width="66" height="56" rx="6" ${f(P.blue)}/><path d="M69 78 V134" ${ln(10, P.mustard)}/><rect x="36" y="78" width="66" height="56" rx="6" ${ln()}/>` +
    bow(105, 40, 0.55) + bow(69, 78, 0.5, P.mustard) +
    `<path d="M24 196 Q210 196 226 196 Q240 192 236 178" ${ln(16)}/><path d="M24 196 Q210 196 226 196 Q240 192 236 178" ${ln(8, P.cream2)}/>` +
    `<path d="M60 170 V194 M180 170 V194" ${ln(8)}/>` +
    `<path d="M20 112 Q40 104 52 120 L190 120 Q204 90 226 96 Q240 104 230 118 Q214 120 210 134 Q206 172 170 176 L66 176 Q30 172 26 142 Q16 132 20 112 Z" ${f(P.red)}/>` +
    `<path d="M30 118 Q40 112 46 122" ${ln(6, P.cream2)}/><path d="M216 104 Q228 104 226 114" ${ln(6, P.cream2)}/>` +
    flake(122, 148, 18, P.cream, 4.5) + `<circle cx="64" cy="150" r="4" fill="${P.cream}"/><circle cx="84" cy="160" r="4" fill="${P.cream}"/><circle cx="170" cy="152" r="4" fill="${P.cream}"/><circle cx="188" cy="140" r="4" fill="${P.cream}"/>` },

  tree: { name: 'Christmas Tree', w: 220, h: 250, body:
    `<rect x="94" y="206" width="32" height="30" rx="5" ${f(P.brown2)}/>` +
    `<path d="M110 112 L188 202 Q110 220 32 202 Z" ${f(P.green2)}/>` +
    `<path d="M110 72 L166 150 Q110 164 54 150 Z" ${f(P.green)}/>` +
    `<path d="M110 36 L148 104 Q110 116 72 104 Z" ${f(P.green)}/>` +
    `<path d="M50 188 Q110 168 172 186 M70 140 Q110 126 152 140 M84 96 Q110 88 136 96" ${ln(6, P.cream)}/>` +
    [[66, 196, P.red], [154, 194, P.mustard], [110, 176, P.blue], [84, 150, P.mustard], [136, 152, P.red], [100, 110, P.red], [124, 106, P.blue]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" ${f(c, 3.5)}/>`).join('') +
    `<path d="${star(110, 32, 24, 11)}" ${f(P.mustard)}/>` },

  reindeer: { name: 'Little Reindeer', w: 230, h: 250, body:
    `<path d="M88 66 Q70 44 76 16 M78 42 Q60 38 50 24 M146 66 Q164 44 158 16 M156 42 Q174 38 184 24" ${ln(17)}/><path d="M88 66 Q70 44 76 16 M78 42 Q60 38 50 24 M146 66 Q164 44 158 16 M156 42 Q174 38 184 24" ${ln(9, P.cream2)}/>` +
    `<rect x="82" y="200" width="28" height="40" rx="12" ${f(P.brown2)}/><rect x="124" y="200" width="28" height="40" rx="12" ${f(P.brown2)}/>` +
    `<ellipse cx="117" cy="182" rx="52" ry="44" ${f(P.brown)}/><ellipse cx="117" cy="190" rx="28" ry="26" fill="${P.cream}"/>` +
    `<ellipse cx="58" cy="86" rx="26" ry="12" transform="rotate(-24 58 86)" ${f(P.brown)}/><ellipse cx="176" cy="86" rx="26" ry="12" transform="rotate(24 176 86)" ${f(P.brown)}/>` +
    `<circle cx="117" cy="104" r="50" ${f(P.brown)}/><ellipse cx="117" cy="130" rx="30" ry="22" fill="${P.cream}"/>` +
    happy(117, 100, 18) + blush(117, 118, 33) + `<circle cx="117" cy="122" r="11" ${f(P.red, 4)}/><circle cx="113" cy="118" r="3" fill="#fff" opacity=".8"/>` + smile(117, 138) +
    `<path d="M70 146 Q117 166 164 146 L166 162 Q117 182 68 162 Z" ${f(P.green)}/><path d="${wave(76, 158, 156, 4, 6)}" ${ln(3.5, P.cream)}/>` },

  gingerbread: { name: 'Gingerbread Pal', w: 220, h: 240, body:
    blob(`<circle cx="110" cy="62" r="44"/><rect x="66" y="92" width="88" height="88" rx="34"/><rect x="18" y="104" width="80" height="38" rx="19" transform="rotate(-18 58 123)"/><rect x="122" y="104" width="80" height="38" rx="19" transform="rotate(18 162 123)"/><rect x="64" y="152" width="42" height="80" rx="21" transform="rotate(12 85 192)"/><rect x="114" y="152" width="42" height="80" rx="21" transform="rotate(-12 135 192)"/>`, P.brown) +
    `<path d="M32 112 q6 6 0 12 q6 6 0 12 M188 112 q-6 6 0 12 q-6 6 0 12 M70 222 q8 -6 16 0 q8 -6 16 0 M116 222 q8 -6 16 0 q8 -6 16 0" ${ln(5, P.cream)}/>` +
    `<path d="M80 38 Q110 22 140 38" ${ln(5, P.cream)}/>` +
    `<circle cx="110" cy="124" r="8" ${f(P.red, 3.5)}/><circle cx="110" cy="150" r="8" ${f(P.green, 3.5)}/>` +
    happy(110, 60, 17) + blush(110, 74, 30) + mouth(110, 76) },

  gifts: { name: 'Gift Stack', w: 240, h: 220, body:
    `<rect x="20" y="110" width="112" height="98" rx="8" ${f(P.red)}/><rect x="68" y="112" width="16" height="94" fill="${P.mustard}"/><rect x="20" y="110" width="112" height="98" rx="8" ${ln()}/>` +
    `<rect x="120" y="136" width="100" height="72" rx="8" ${f(P.green)}/><path d="M120 170 H220" ${ln(14, P.cream)}/><rect x="120" y="136" width="100" height="72" rx="8" ${ln()}/>` +
    [[36, 130], [112, 186], [40, 190], [108, 128]].map(([x, y]) => flake(x, y, 9, P.cream, 3)).join('') +
    `<rect x="48" y="44" width="84" height="68" rx="8" ${f(P.blue)}/><path d="M90 44 V112" ${ln(14, P.red)}/><rect x="48" y="44" width="84" height="68" rx="8" ${ln()}/>` +
    `<circle cx="64" cy="60" r="4" fill="${P.cream}"/><circle cx="116" cy="96" r="4" fill="${P.cream}"/><circle cx="64" cy="96" r="4" fill="${P.cream}"/><circle cx="116" cy="60" r="4" fill="${P.cream}"/>` +
    bow(90, 44, 0.7) + bow(170, 136, 0.55, P.red) },

  candy: { name: 'Candy Cane', w: 170, h: 240, body: (() => {
    const p = 'M108 224 L108 82 Q108 32 72 32 Q38 32 38 68';
    return `<path d="${p}" ${ln(38)}/><path d="${p}" ${ln(28, P.cream)}/><path d="${p}" fill="none" stroke="${P.red}" stroke-width="28" stroke-dasharray="13 13"/>` + holly(108, 130, 0.7) + bow(108, 140, 0.65, P.red);
  })() },

  cocoa: { name: 'Hot Cocoa', w: 230, h: 230, body:
    `<g transform="translate(0 8)"><path d="M88 52 Q76 36 88 22 Q100 8 88 -2 M120 52 Q108 36 120 22 Q132 8 120 -2" ${ln(10)}/><path d="M88 52 Q76 36 88 22 Q100 8 88 -2 M120 52 Q108 36 120 22 Q132 8 120 -2" ${ln(5, '#ffffff')}/></g>` +
    `<path d="M168 104 Q208 104 204 140 Q200 172 160 168" ${ln(28)}/><path d="M168 104 Q208 104 204 140 Q200 172 160 168" ${ln(18, P.red)}/>` +
    `<path d="M34 86 L178 86 L168 196 Q166 214 146 214 L66 214 Q46 214 44 196 Z" ${f(P.red)}/>` +
    `<path d="M40 128 H174" ${ln(16, P.cream)}/><path d="${wave(42, 172, 142, 6, 7)}" ${ln(5, P.cream)}/>` + flake(106, 178, 16, P.cream, 4) +
    `<ellipse cx="106" cy="88" rx="72" ry="16" ${f(P.brown2)}/>` +
    `<rect x="60" y="64" width="38" height="32" rx="10" transform="rotate(-10 79 80)" ${f(P.cream, 4)}/><rect x="104" y="62" width="36" height="30" rx="10" transform="rotate(10 122 77)" ${f(P.pink, 4)}/>` },

  ornament: { name: 'Bauble', w: 190, h: 230, body:
    `<path d="M95 14 Q74 14 76 34 M95 14 Q116 14 114 34" ${ln(4)}/>` +
    `<rect x="74" y="30" width="42" height="26" rx="5" ${f(P.mustard)}/><path d="M84 30 V56 M95 30 V56 M106 30 V56" ${ln(2.5)}/>` +
    `<circle cx="95" cy="138" r="78" ${f(P.red)}/>` +
    `<path d="M20 120 Q95 104 170 120 M20 158 Q95 174 170 158" ${ln(18, P.cream)}/>` +
    `<path d="${wave(20, 170, 128, 6, 8)}" ${ln(4, P.green)}/>` + [42, 72, 95, 118, 148].map(x => `<circle cx="${x}" cy="${164 + (x === 95 ? 4 : 0)}" r="5" fill="${P.green}"/>`).join('') +
    `<path d="M46 92 Q58 70 86 62" ${ln(8, '#fff')} opacity=".6"/><circle cx="95" cy="138" r="78" fill="none" stroke="${O}" stroke-width="${SW}"/>` },

  star: { name: 'Happy Star', w: 220, h: 220, body:
    `<path d="${star(110, 118, 94, 46)}" ${f(P.mustard)}/>` +
    `<path d="${star(110, 118, 74, 37)}" ${ln(4, '#fbe3a1')} stroke-dasharray="2 10"/>` +
    happy(110, 112, 20, 1.1) + blush(110, 128, 34) + mouth(110, 128, 0.9) },

  snowflake: { name: 'Snowflake', w: 220, h: 220, body:
    `<g>${flake(110, 110, 92, O, 22)}</g>${flake(110, 110, 92, P.blue, 13)}${flake(110, 110, 92, '#ffffff', 4)}` +
    `<circle cx="110" cy="110" r="22" ${f(P.cream)}/>` + happy(110, 108, 8, 0.6) + blush(110, 116, 13, 0.5) },

  cat: { name: 'Stocking Kitty', w: 210, h: 250, body:
    `<path d="M60 100 L60 172 Q60 184 50 192 L30 208 Q10 230 34 242 Q56 250 84 232 L144 190 Q154 182 154 166 L154 100 Z" ${f(P.red)}/>` +
    `<path d="M30 208 Q10 230 34 242 Q56 250 72 238 Q52 222 50 194 Z" ${f(P.cream, 4)}/>` +
    flake(104, 168, 16, P.cream, 4) +
    `<path d="M70 52 L62 16 L96 36 Z" ${f(P.orange)}/><path d="M144 52 L152 16 L118 36 Z" ${f(P.orange)}/><path d="M70 44 L66 26 L84 36 Z M144 44 L148 26 L130 36 Z" fill="${P.pink}"/>` +
    `<ellipse cx="107" cy="72" rx="50" ry="42" ${f(P.orange)}/>` +
    `<path d="M96 34 l3 12 M107 32 v14 M118 34 l-3 12" ${ln(4, '#d98544')}/>` +
    happy(107, 72, 19) + blush(107, 86, 32) + `<path d="M102 82 L112 82 L107 88 Z" fill="${P.pink}" stroke="${O}" stroke-width="2"/><path d="M107 88 Q101 95 95 91 M107 88 Q113 95 119 91" ${ln(2.8)}/>` +
    blob(fluff(46, 168, 108, 14), P.cream) +
    `<ellipse cx="76" cy="104" rx="17" ry="11" ${f(P.orange)}/><ellipse cx="138" cy="104" rx="17" ry="11" ${f(P.orange)}/>` },

  polarbear: { name: 'Polar Bear', w: 230, h: 240, body:
    `<ellipse cx="115" cy="180" rx="70" ry="54" ${f(P.cream)}/>` +
    `<ellipse cx="76" cy="226" rx="24" ry="12" ${f(P.cream)}/><ellipse cx="154" cy="226" rx="24" ry="12" ${f(P.cream)}/>` +
    `<circle cx="62" cy="70" r="18" ${f(P.cream)}/><circle cx="168" cy="70" r="18" ${f(P.cream)}/><circle cx="62" cy="70" r="8" fill="${P.pink}"/><circle cx="168" cy="70" r="8" fill="${P.pink}"/>` +
    `<ellipse cx="115" cy="104" rx="58" ry="50" ${f(P.cream)}/>` +
    happy(115, 104, 20) + blush(115, 120, 34) + `<ellipse cx="115" cy="118" rx="9" ry="6" fill="${O}"/>` + smile(115, 128, 0.9) +
    `<rect x="78" y="152" width="74" height="60" rx="8" ${f(P.green)}/><path d="M115 152 V212 M78 182 H152" ${ln(10, P.red)}/><rect x="78" y="152" width="74" height="60" rx="8" ${ln()}/>` + bow(115, 152, 0.5) +
    `<ellipse cx="72" cy="184" rx="16" ry="22" transform="rotate(30 72 184)" ${f(P.cream)}/><ellipse cx="158" cy="184" rx="16" ry="22" transform="rotate(-30 158 184)" ${f(P.cream)}/>` +
    `<path d="M66 64 Q72 20 124 18 Q168 18 178 52 L170 66 Z" ${f(P.red)}/><path d="M172 52 Q200 60 198 92" ${ln(26)}/><path d="M172 52 Q200 60 198 92" ${ln(16, P.red)}/><circle cx="198" cy="98" r="14" ${f(P.cream)}/>` +
    blob(fluff(60, 172, 66, 11), P.cream) },

  lamp: { name: 'Lamppost', w: 150, h: 260, body:
    `<rect x="66" y="96" width="18" height="140" ${f(P.green2)}/>` +
    `<rect x="48" y="228" width="54" height="22" rx="8" ${f(P.green2)}/>` +
    `<path d="M50 94 L100 94 L94 48 L56 48 Z" ${f(P.mustard)}/><path d="M60 54 Q62 72 60 88" ${ln(6, '#fbe3a1')}/>` +
    `<path d="M42 48 L108 48 L75 20 Z" ${f(P.green2)}/><circle cx="75" cy="16" r="6" ${f(P.green2, 3.5)}/>` +
    `<path d="M46 46 Q60 30 75 22 Q90 30 104 46 Q94 52 86 46 Q78 52 70 46 Q60 52 46 46 Z" ${f(P.cream, 3.5)}/>` +
    `<rect x="44" y="92" width="62" height="10" rx="5" ${f(P.green2)}/>` +
    `<circle cx="75" cy="146" r="20" fill="none" stroke="${O}" stroke-width="16"/><circle cx="75" cy="146" r="20" fill="none" stroke="${P.green}" stroke-width="8"/>` +
    bow(75, 164, 0.42) },

  fox: { name: 'Scarf Fox', w: 230, h: 250, body:
    `<path d="M150 214 Q214 214 210 150 Q206 112 176 120 Q196 150 176 180 Q164 196 140 196 Z" ${f(P.orange)}/><path d="M196 138 Q212 150 208 170 Q196 160 186 160 Z" fill="${P.cream}"/>` +
    `<ellipse cx="104" cy="182" rx="56" ry="52" ${f(P.orange)}/><ellipse cx="104" cy="192" rx="30" ry="34" fill="${P.cream}"/>` +
    `<ellipse cx="80" cy="232" rx="20" ry="11" ${f(P.brown2)}/><ellipse cx="128" cy="232" rx="20" ry="11" ${f(P.brown2)}/>` +
    `<path d="M56 74 L48 22 L92 52 Z" ${f(P.orange)}/><path d="M152 74 L160 22 L116 52 Z" ${f(P.orange)}/><path d="M54 50 L50 28 L70 42 Z M154 50 L158 28 L138 42 Z" fill="${P.brown2}"/>` +
    `<path d="M104 46 Q160 46 164 96 Q166 128 132 140 L104 150 L76 140 Q42 128 44 96 Q48 46 104 46 Z" ${f(P.orange)}/>` +
    `<path d="M104 150 L76 140 Q62 132 58 116 Q84 118 104 104 Q124 118 150 116 Q146 132 132 140 Z" fill="${P.cream}"/>` +
    happy(104, 100, 22) + blush(104, 116, 36) + `<ellipse cx="104" cy="122" rx="7" ry="5" fill="${O}"/>` + smile(104, 130, 0.7) +
    `<path d="M50 150 Q104 172 158 150 L160 168 Q104 190 48 168 Z" ${f(P.green)}/><path d="${wave(56, 152, 160, 4, 6)}" ${ln(3.5, P.cream)}/>` +
    `<path d="M136 166 L144 208 L162 204 L152 162 Z" ${f(P.green)}/><path d="M140 182 L156 179" ${ln(3.5, P.cream)}/>` },

  bunny: { name: 'Snow Bunny', w: 220, h: 260, body:
    `<path d="M80 96 Q56 46 70 12 Q94 18 98 80 Z" ${f(P.cream)}/><path d="M140 96 Q164 46 150 12 Q126 18 122 80 Z" ${f(P.cream)}/>` +
    `<path d="M80 84 Q66 48 74 24 Q88 30 90 76 Z M140 84 Q154 48 146 24 Q132 30 130 76 Z" fill="${P.pink}"/>` +
    `<ellipse cx="110" cy="198" rx="58" ry="52" ${f(P.cream)}/>` +
    `<ellipse cx="82" cy="246" rx="22" ry="11" ${f(P.cream)}/><ellipse cx="138" cy="246" rx="22" ry="11" ${f(P.cream)}/>` +
    `<ellipse cx="110" cy="124" rx="54" ry="46" ${f(P.cream)}/>` +
    happy(110, 122, 20) + blush(110, 136, 33) + `<path d="M104 134 L116 134 L110 140 Z" fill="${P.pink}" stroke="${O}" stroke-width="2.4"/>` + smile(110, 146, 0.7) +
    `<path d="M62 162 Q110 182 158 162 L160 178 Q110 198 60 178 Z" ${f(P.red)}/>` + [[78, 172], [96, 178], [116, 179], [136, 176], [152, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${P.cream}"/>`).join('') +
    `<path d="M64 176 L56 214 L74 218 L80 180 Z" ${f(P.red)}/>` + holly(140, 70, 0.45) },

  elf: { name: 'Little Elf', w: 230, h: 260, body:
    `<path d="M88 214 V244 M140 214 V244" ${ln(22)}/><path d="M88 214 V244 M140 214 V244" ${ln(14, P.cream)}/><path d="M88 214 V244 M140 214 V244" fill="none" stroke="${P.red}" stroke-width="14" stroke-dasharray="6 6"/>` +
    `<path d="M70 244 Q60 236 74 230 L100 232 Q104 246 92 248 Z M158 244 Q168 236 154 230 L128 232 Q124 246 136 248 Z" ${f(P.green2)}/>` +
    `<path d="M70 150 L160 150 L174 222 L56 222 Z" ${f(P.green)}/><rect x="60" y="190" width="110" height="14" ${f(P.brown2, 4)}/><rect x="104" y="186" width="22" height="22" rx="3" ${f(P.mustard, 4)}/>` +
    `<path d="M62 150 L80 166 L96 150 L114 166 L132 150 L150 166 L168 150 L158 140 L72 140 Z" ${f(P.red)}/>` +
    `<path d="M50 104 L28 90 L58 84 Z M180 104 L202 90 L172 84 Z" ${f(P.skin)}/>` +
    `<ellipse cx="115" cy="104" rx="54" ry="44" ${f(P.skin)}/>` +
    happy(115, 104, 20) + blush(115, 118, 33) + `<circle cx="115" cy="114" r="5" fill="${P.pink}"/>` + mouth(115, 124, 0.8) +
    `<path d="M60 80 Q64 20 120 16 Q160 16 196 40 Q170 44 166 78 Z" ${f(P.green)}/><circle cx="200" cy="42" r="12" ${f(P.mustard)}/>` +
    blob(fluff(58, 170, 80, 11), P.red) },

  nutcracker: { name: 'Nutcracker', w: 180, h: 270, body:
    `<rect x="60" y="214" width="26" height="40" ${f(P.gray)}/><rect x="94" y="214" width="26" height="40" ${f(P.gray)}/><rect x="56" y="246" width="34" height="16" rx="6" ${f(O)}/><rect x="90" y="246" width="34" height="16" rx="6" ${f(O)}/>` +
    `<path d="M40 150 V196" ${ln(26)}/><path d="M40 150 V196" ${ln(16, P.red)}/><path d="M140 150 V196" ${ln(26)}/><path d="M140 150 V196" ${ln(16, P.red)}/><circle cx="40" cy="204" r="10" ${f(P.cream, 4)}/><circle cx="140" cy="204" r="10" ${f(P.cream, 4)}/>` +
    `<rect x="52" y="136" width="76" height="86" rx="10" ${f(P.red)}/><path d="M90 136 V222" ${ln(4, P.mustard)}/>` + [156, 176, 196].map(y => `<circle cx="78" cy="${y}" r="4" fill="${P.mustard}"/><circle cx="102" cy="${y}" r="4" fill="${P.mustard}"/>`).join('') +
    `<rect x="48" y="132" width="84" height="12" rx="4" ${f(P.mustard, 4)}/>` +
    `<rect x="58" y="80" width="64" height="58" rx="10" ${f(P.skin)}/>` +
    happy(90, 98, 14) + blush(90, 110, 22) + `<path d="M74 118 Q90 110 106 118 Q98 126 90 122 Q82 126 74 118 Z" ${f(P.cream, 3)}/><circle cx="90" cy="112" r="5" fill="${P.pink}"/>` +
    `<rect x="54" y="20" width="72" height="66" rx="6" ${f(P.gray)}/><rect x="52" y="72" width="76" height="14" ${f(P.mustard, 4)}/><path d="${star(90, 46, 12, 5)}" fill="${P.mustard}"/>` +
    `<path d="M108 20 Q112 2 128 6 Q120 14 118 24 Z" ${f(P.red, 4)}/>` },

  cardinal: { name: 'Red Cardinal', w: 240, h: 210, body:
    `<path d="M10 176 Q120 160 230 184" ${ln(16)}/><path d="M10 176 Q120 160 230 184" ${ln(9, P.brown)}/>` +
    `<path d="M40 172 L26 152 M70 168 L60 146 M170 172 L184 150 M200 176 L214 158" ${ln(6, P.green2)}/>` + [[52, 160], [190, 162], [178, 172]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${f(P.red, 3)}/>`).join('') +
    `<path d="M80 150 Q30 158 26 120 Q50 132 72 124 Z" ${f(P.red2)}/>` +
    `<path d="M126 30 L150 70 Q180 80 180 120 Q180 170 122 170 Q72 170 70 126 Q68 84 104 66 Z" ${f(P.red)}/>` +
    `<path d="M104 118 Q130 104 150 126 Q132 150 104 138 Z" ${f(P.red2, 4)}/>` +
    `<path d="M140 76 Q172 70 172 96 Q160 108 140 100 Z" fill="${O}"/>` +
    `<path d="M164 84 L192 92 L164 102 Z" ${f(P.orange, 4)}/>` +
    `<path d="M140 84 Q146 78 152 84" ${ln(3.4, '#fff')}/><ellipse cx="150" cy="104" rx="6" ry="4" fill="${P.blush}"/>` +
    `<path d="M108 170 L104 182 M124 170 L128 182" ${ln(4)}/>` },

  bear: { name: 'Sweater Bear', w: 230, h: 250, body:
    `<ellipse cx="80" cy="236" rx="24" ry="12" ${f(P.brown)}/><ellipse cx="150" cy="236" rx="24" ry="12" ${f(P.brown)}/>` +
    `<path d="M174 160 Q204 136 200 108" ${ln(30)}/><path d="M174 160 Q204 136 200 108" ${ln(20, P.green)}/><circle cx="200" cy="100" r="14" ${f(P.brown)}/>` +
    `<path d="M56 162 Q34 184 44 204" ${ln(30)}/><path d="M56 162 Q34 184 44 204" ${ln(20, P.green)}/><circle cx="46" cy="210" r="13" ${f(P.brown)}/>` +
    `<path d="M60 150 Q115 136 170 150 L178 228 Q115 240 52 228 Z" ${f(P.green)}/>` +
    `<path d="${wave(58, 172, 178, 6, 6)}" ${ln(5, P.cream)}/>` + flake(115, 206, 15, P.cream, 4) +
    `<path d="M60 150 Q115 136 170 150" ${ln(12, P.red)}/>` +
    `<circle cx="66" cy="58" r="20" ${f(P.brown)}/><circle cx="164" cy="58" r="20" ${f(P.brown)}/><circle cx="66" cy="58" r="9" fill="${P.pink}"/><circle cx="164" cy="58" r="9" fill="${P.pink}"/>` +
    `<ellipse cx="115" cy="98" rx="60" ry="52" ${f(P.brown)}/><ellipse cx="115" cy="118" rx="24" ry="17" fill="${P.cream}"/>` +
    happy(115, 94, 22) + blush(115, 110, 36) + `<ellipse cx="115" cy="112" rx="8" ry="6" fill="${O}"/>` + smile(115, 122, 0.8) },

  bulb: { name: 'Light Bulb', w: 150, h: 200, body:
    `<path d="M75 8 V30" ${ln(5, P.green2)}/>` +
    `<rect x="52" y="28" width="46" height="36" rx="6" ${f(P.green)}/><path d="M52 40 H98 M52 52 H98" ${ln(3)}/>` +
    `<path d="M75 190 Q28 172 30 120 Q32 80 58 64 L92 64 Q118 80 120 120 Q122 172 75 190 Z" ${f(P.mustard)}/>` +
    `<path d="M48 100 Q50 84 62 76" ${ln(7, '#fbe3a1')}/>` +
    happy(75, 124, 15) + blush(75, 138, 26) + mouth(75, 138, 0.8) },
};

// Stickers that look great standing up in the pop-up scene
export const POP_FRIENDLY = ['house', 'tree', 'snowman', 'globe', 'santa', 'reindeer', 'penguin', 'polarbear', 'gingerbread', 'sleigh', 'gifts', 'cat', 'lamp', 'candy', 'fox', 'bunny', 'elf', 'nutcracker', 'cardinal', 'bear'];
// How each sticker reacts when tapped in the finished card
export const REACTIONS = {
  santa: 'wave', elf: 'wave', nutcracker: 'wiggle', tree: 'glow', house: 'glow', snowman: 'glow', globe: 'glow', lamp: 'wiggle', candy: 'wiggle', bell: 'ring', snowflake: 'snow', mittens: 'hearts',
  star: 'stars', ornament: 'stars', wreath: 'stars', bulb: 'stars', gifts: 'confetti', sleigh: 'confetti', cocoa: 'hearts',
};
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
