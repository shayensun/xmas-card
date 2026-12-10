// 温暖可爱风格的圣诞贴纸（全部原创 SVG）
// 每个贴纸：{ name, w, h, body }，body 为 SVG 内部内容，viewBox = 0 0 w h

const O = '#5a3a2e';       // 描边
const SW = 5;              // 描边宽度
const C = {
  cream: '#fff8ec', white: '#ffffff', snow: '#f7fbff',
  red: '#e0564f', red2: '#c8433d', green: '#5aa073', green2: '#3f8058', green3: '#7cc08f',
  gold: '#f5c451', gold2: '#e0a535', brown: '#a8683f', brown2: '#87502f', ginger: '#cf8a4f',
  tan: '#e2b07a', blush: '#f59a9a', orange: '#f28c3a', blue: '#8ec5e8', blue2: '#5d9fd0',
  yellow: '#ffd66b', pink: '#f6b3b3', navy: '#4a5578',
};

// 外形合并：先画粗描边，再盖填色，得到干净的外轮廓
function blob(shapes, fill) {
  return `<g fill="${O}" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" stroke-linecap="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
}
function s(fill, extra = '') { return `fill="${fill}" stroke="${O}" ${extra.includes('stroke-width') ? '' : `stroke-width="${SW}"`} stroke-linejoin="round" stroke-linecap="round" ${extra}`; }
function face(cx, cy, k = 1, opts = {}) {
  const ex = 13 * k, ey = 0;
  const eye = (x) => `<ellipse cx="${x}" cy="${cy + ey}" rx="${3.6 * k}" ry="${4.6 * k}" fill="${O}"/><circle cx="${x + 1.2 * k}" cy="${cy - 1.6 * k}" r="${1.3 * k}" fill="#fff"/>`;
  const mouth = opts.open
    ? `<path d="M${cx - 5 * k} ${cy + 8 * k} Q${cx} ${cy + 16 * k} ${cx + 5 * k} ${cy + 8 * k} Z" fill="${C.red2}" stroke="${O}" stroke-width="${2.6 * k}" stroke-linejoin="round"/>`
    : `<path d="M${cx - 5 * k} ${cy + 8 * k} Q${cx} ${cy + 13 * k} ${cx + 5 * k} ${cy + 8 * k}" fill="none" stroke="${O}" stroke-width="${2.8 * k}" stroke-linecap="round"/>`;
  const blush = opts.noBlush ? '' : `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 8 * k}" rx="${6 * k}" ry="${3.6 * k}" fill="${C.blush}" opacity=".75"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 8 * k}" rx="${6 * k}" ry="${3.6 * k}" fill="${C.blush}" opacity=".75"/>`;
  return blush + eye(cx - ex) + eye(cx + ex) + (opts.noMouth ? '' : mouth);
}
function starPath(cx, cy, R, r, n = 5, rot = -90) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + i * 180 / n) * Math.PI / 180;
    const rr = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}
function shine(cx, cy, k = 1) {
  return `<path d="M${cx} ${cy} q${4 * k} ${-6 * k} ${10 * k} ${-8 * k}" stroke="#fff" stroke-width="${4 * k}" fill="none" stroke-linecap="round" opacity=".8"/>`;
}

export const STICKERS = {
  tree: {
    name: '圣诞树', w: 200, h: 240, body: (() => {
      return `<rect x="85" y="196" width="30" height="30" rx="7" ${s(C.brown)}/>` +
        `<path d="M100 112 L172 198 Q100 214 28 198 Z" ${s(C.green2)}/>` +
        `<path d="M100 74 L156 150 Q100 164 44 150 Z" ${s(C.green)}/>` +
        `<path d="M100 38 L140 104 Q100 116 60 104 Z" ${s(C.green3)}/>` +
        `<path d="M52 186 Q100 170 150 182" stroke="${C.gold}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1 10"/>` +
        `<path d="M64 140 Q100 128 138 140" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1 10"/>` +
        [[60, 178, C.red], [140, 172, C.gold], [100, 192, C.blue], [74, 135, C.gold], [128, 128, C.red], [86, 96, C.red], [117, 92, C.blue]]
          .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" ${s(c, 'stroke-width="3.5"')}/>`).join('') +
        face(100, 152, 0.95) +
        `<path d="${starPath(100, 34, 22, 10)}" ${s(C.gold)}/>`;
    })()
  },
  house: {
    name: '小房子', w: 200, h: 200, body:
      `<circle cx="146" cy="28" r="9" fill="#fff" stroke="${O}" stroke-width="3.5" opacity=".95"/><circle cx="160" cy="16" r="6" fill="#fff" stroke="${O}" stroke-width="3" opacity=".9"/>` +
      `<rect x="128" y="44" width="22" height="40" rx="3" ${s(C.red2)}/>` +
      `<rect x="40" y="92" width="120" height="96" rx="8" ${s('#f3c98b')}/>` +
      `<path d="M24 100 L100 36 L176 100 Q100 112 24 100 Z" ${s(C.red)}/>` +
      `<path d="M38 88 L100 36 L162 88 Q150 98 140 88 Q128 100 116 88 Q104 100 92 88 Q80 100 68 88 Q56 98 38 88 Z" ${s(C.white)}/>` +
      `<rect x="122" y="38" width="34" height="12" rx="6" ${s(C.white)}/>` +
      `<path d="M86 188 L86 150 Q86 136 100 136 Q114 136 114 150 L114 188 Z" ${s(C.green2)}/>` +
      `<circle cx="100" cy="152" r="8" fill="none" stroke="${C.green3}" stroke-width="5"/><circle cx="100" cy="146" r="2.5" fill="${C.red}"/>` +
      `<circle cx="108" cy="170" r="2.6" fill="${C.gold}"/>` +
      [52, 124].map(x => `<rect x="${x}" y="118" width="26" height="26" rx="5" ${s(C.yellow)}/><path d="M${x + 13} 118 V144 M${x} 131 H${x + 26}" stroke="${O}" stroke-width="3.5"/><path d="M${x - 3} 146 Q${x + 13} 140 ${x + 29} 146 L${x + 29} 150 Q${x + 13} 145 ${x - 3} 150 Z" ${s(C.white, 'stroke-width="3"')}/>`).join('') +
      `<path d="M30 188 Q100 180 170 188 L170 196 Q100 202 30 196 Z" ${s(C.white, 'stroke-width="4"')}/>`
  },
  snowman: {
    name: '雪人', w: 200, h: 220, body:
      `<path d="M58 138 L22 112 M30 118 L22 126 M40 124 L36 110" stroke="${C.brown2}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
      `<path d="M142 138 L178 112 M170 118 L178 126 M160 124 L164 110" stroke="${C.brown2}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
      `<ellipse cx="100" cy="160" rx="56" ry="50" ${s(C.snow)}/>` +
      `<circle cx="100" cy="84" r="42" ${s(C.snow)}/>` +
      `<path d="M58 112 Q100 128 142 112 L144 126 Q100 142 56 126 Z" ${s(C.red)}/>` +
      `<path d="M120 122 L128 160 L146 156 L134 118 Z" ${s(C.red)}/><path d="M126 146 L142 143 M123 134 L138 131" stroke="#fff" stroke-width="4"/>` +
      `<path d="M66 122 L72 116 M84 128 L90 121 M104 129 L110 122" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` +
      [150, 172, 194].map(y => `<circle cx="100" cy="${y - 4}" r="5.5" fill="${O}"/>`).join('') +
      `<path d="M66 60 Q64 22 100 22 Q136 22 134 60 Q100 52 66 60 Z" ${s(C.green)}/>` +
      `<path d="M60 58 Q100 46 140 58 L140 70 Q100 60 60 70 Z" ${s(C.white)}/>` +
      `<circle cx="100" cy="20" r="11" ${s(C.white)}/>` +
      `<path d="M82 36 L118 32 M80 46 L120 42" stroke="${C.green3}" stroke-width="4" stroke-linecap="round"/>` +
      face(100, 80, 1, { noMouth: true }) +
      `<path d="M98 88 L122 94 L98 97 Z" ${s(C.orange, 'stroke-width="3.5"')}/>` +
      `<path d="M92 104 Q100 109 108 104" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  },
  gingerbread: {
    name: '姜饼人', w: 200, h: 220, body:
      blob(`<circle cx="100" cy="58" r="40"/><rect x="62" y="84" width="76" height="80" rx="30"/><rect x="18" y="96" width="70" height="34" rx="17" transform="rotate(-18 53 113)"/><rect x="112" y="96" width="70" height="34" rx="17" transform="rotate(18 147 113)"/><rect x="58" y="138" width="38" height="70" rx="19" transform="rotate(14 77 173)"/><rect x="104" y="138" width="38" height="70" rx="19" transform="rotate(-14 123 173)"/>`, C.ginger) +
      `<path d="M32 104 q5 8 0 16 M168 104 q-5 8 0 16 M66 196 q8 -5 16 0 M118 196 q8 -5 16 0" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>` +
      `<path d="M40 102 q6 6 0 12 q6 6 0 12 M160 102 q-6 6 0 12 q-6 6 0 12" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0"/>` +
      `<circle cx="100" cy="112" r="7" ${s(C.red, 'stroke-width="3"')}/><circle cx="100" cy="134" r="7" ${s(C.green, 'stroke-width="3"')}/>` +
      `<path d="M78 96 L100 104 L122 96 L122 112 L100 104 L78 112 Z" ${s(C.red, 'stroke-width="3.5"')} transform="translate(0 -6)"/><circle cx="100" cy="98" r="4.5" ${s(C.red2, 'stroke-width="3"')}/>` +
      face(100, 54, 1.05, { open: true })
  },
  reindeer: {
    name: '小鹿', w: 200, h: 220, body:
      `<g stroke="${O}" stroke-width="15" stroke-linecap="round" fill="none"><path d="M76 50 Q60 30 64 8 M66 32 Q50 28 42 16 M124 50 Q140 30 136 8 M134 32 Q150 28 158 16"/></g>` +
      `<g stroke="${C.tan}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M76 50 Q60 30 64 8 M66 32 Q50 28 42 16 M124 50 Q140 30 136 8 M134 32 Q150 28 158 16"/></g>` +
      `<rect x="70" y="170" width="22" height="40" rx="10" ${s(C.brown2)}/><rect x="108" y="170" width="22" height="40" rx="10" ${s(C.brown2)}/>` +
      `<ellipse cx="100" cy="158" rx="44" ry="40" ${s(C.brown)}/>` +
      `<ellipse cx="100" cy="164" rx="24" ry="24" fill="${C.tan}"/>` +
      `<ellipse cx="50" cy="70" rx="22" ry="11" transform="rotate(-25 50 70)" ${s(C.brown)}/><ellipse cx="150" cy="70" rx="22" ry="11" transform="rotate(25 150 70)" ${s(C.brown)}/>` +
      `<ellipse cx="51" cy="70" rx="12" ry="5" transform="rotate(-25 51 70)" fill="${C.pink}"/><ellipse cx="149" cy="70" rx="12" ry="5" transform="rotate(25 149 70)" fill="${C.pink}"/>` +
      `<circle cx="100" cy="86" r="44" ${s(C.brown)}/>` +
      `<ellipse cx="100" cy="108" rx="26" ry="18" fill="${C.tan}"/>` +
      `<path d="M66 124 Q100 138 134 124" stroke="${C.red}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      `<circle cx="100" cy="136" r="9" ${s(C.gold, 'stroke-width="3.5"')}/><path d="M95 138 H105" stroke="${O}" stroke-width="2.5"/>` +
      face(100, 82, 1, { noMouth: true }) +
      `<circle cx="100" cy="100" r="10" ${s(C.red, 'stroke-width="3.5"')}/>` + shine(95, 99, .5) +
      `<path d="M93 114 Q100 119 107 114" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  },
  gifts: {
    name: '礼物堆', w: 220, h: 200, body:
      `<rect x="20" y="104" width="96" height="86" rx="8" ${s(C.red)}/><rect x="58" y="104" width="20" height="86" fill="${C.gold}"/><rect x="20" y="104" width="96" height="86" rx="8" fill="none" stroke="${O}" stroke-width="${SW}"/>` +
      `<rect x="108" y="124" width="92" height="66" rx="8" ${s(C.green)}/><path d="M108 150 H200 M146 124 V190" stroke="#fff" stroke-width="12"/><rect x="108" y="124" width="92" height="66" rx="8" fill="none" stroke="${O}" stroke-width="${SW}"/>` +
      `<rect x="44" y="40" width="72" height="66" rx="8" ${s(C.blue)}/>` +
      [[56, 54], [80, 70], [104, 54], [60, 90], [100, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('') +
      `<rect x="44" y="40" width="72" height="66" rx="8" fill="none" stroke="${O}" stroke-width="${SW}"/>` +
      `<path d="M80 40 Q60 14 50 30 Q46 42 80 40 Q100 14 110 30 Q114 42 80 40 Z" ${s(C.red)}/><circle cx="80" cy="40" r="6" ${s(C.red2, 'stroke-width="3.5"')}/>` +
      `<path d="M154 124 Q140 104 132 114 Q130 124 154 124 Q168 104 176 114 Q178 124 154 124 Z" ${s(C.gold)}/>`
  },
  gift: {
    name: '礼物', w: 200, h: 200, body:
      `<rect x="36" y="88" width="128" height="96" rx="10" ${s(C.red)}/>` +
      `<rect x="28" y="64" width="144" height="34" rx="9" ${s(C.red2)}/>` +
      `<rect x="88" y="64" width="24" height="120" fill="${C.gold}" stroke="${O}" stroke-width="4"/>` +
      `<path d="M100 64 Q66 20 52 40 Q44 62 100 64 Q134 20 148 40 Q156 62 100 64 Z" ${s(C.gold)}/><circle cx="100" cy="62" r="9" ${s(C.gold2, 'stroke-width="4"')}/>` +
      face(100, 132, 1)
  },
  candy: {
    name: '拐杖糖', w: 160, h: 200, body:
      `<path d="M96 186 L96 70 Q96 26 66 26 Q38 26 38 58" fill="none" stroke="${O}" stroke-width="34" stroke-linecap="round"/>` +
      `<path d="M96 186 L96 70 Q96 26 66 26 Q38 26 38 58" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round"/>` +
      `<path d="M96 186 L96 70 Q96 26 66 26 Q38 26 38 58" fill="none" stroke="${C.red}" stroke-width="24" stroke-dasharray="13 13"/>` +
      `<path d="M86 50 Q150 30 140 100" fill="none" stroke="none"/>` +
      `<path d="M112 120 Q128 104 140 116 Q148 132 124 136 Z" ${s(C.green)}/><path d="M112 120 Q96 102 86 112 Q78 128 104 132 Z" ${s(C.green3)}/><circle cx="110" cy="128" r="7" ${s(C.red, 'stroke-width="3.5"')}/>`
  },
  bell: {
    name: '铃铛', w: 200, h: 200, body:
      `<path d="M58 70 Q60 34 86 30 Q112 34 114 70 L118 120 Q122 132 132 136 L40 136 Q50 132 54 120 Z" ${s(C.gold)} transform="rotate(-14 86 90)"/>` +
      `<circle cx="78" cy="148" r="10" ${s(C.gold2)} transform="rotate(-14 86 90)"/>` +
      `<path d="M98 70 Q100 34 126 30 Q152 34 154 70 L158 120 Q162 132 172 136 L80 136 Q90 132 94 120 Z" ${s(C.gold)} transform="rotate(14 126 90)"/>` +
      `<circle cx="126" cy="148" r="10" ${s(C.gold2)} transform="rotate(14 126 90)"/>` +
      shine(112, 72, 1) +
      `<path d="M106 34 Q70 6 64 26 Q62 42 106 34 Q142 6 148 26 Q150 42 106 34 Z" ${s(C.red)}/><circle cx="106" cy="34" r="8" ${s(C.red2, 'stroke-width="4"')}/>` +
      ''
  },
  star: {
    name: '星星', w: 200, h: 200, body:
      `<path d="${starPath(100, 106, 86, 40)}" ${s(C.gold)} />` + face(100, 104, 1.1) + shine(64, 92, 1)
  },
  stocking: {
    name: '圣诞袜', w: 180, h: 220, body:
      `<path d="M58 50 L58 140 Q58 150 50 156 L30 172 Q10 192 34 206 Q52 214 76 198 L126 160 Q134 154 134 140 L134 50 Z" ${s(C.red)}/>` +
      `<path d="M30 172 Q10 192 34 206 Q52 214 66 204 Q50 190 46 162 Z" fill="${C.green}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
      [[80, 90], [110, 110], [84, 130], [112, 76]].map(([x, y]) => `<path d="${starPath(x, y, 9, 4)}" fill="#fff"/>`).join('') +
      `<rect x="46" y="22" width="100" height="40" rx="18" ${s(C.white)}/>` +
      `<path d="M140 30 Q164 20 160 44" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`
  },
  mitten: {
    name: '手套', w: 180, h: 200, body:
      blob(`<rect x="44" y="30" width="96" height="130" rx="46"/><rect x="18" y="74" width="40" height="62" rx="20" transform="rotate(-24 38 105)"/>`, C.green) +
      `<path d="M92 92 C82 78 66 90 76 104 L92 118 L108 104 C118 90 102 78 92 92 Z" ${s(C.red, 'stroke-width="3.5"')}/>` +
      `<path d="M50 60 L134 60" stroke="#fff" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>` +
      `<rect x="40" y="148" width="104" height="38" rx="16" ${s(C.white)}/>`
  },
  ornament: {
    name: '彩球', w: 180, h: 200, body:
      `<path d="M90 14 Q70 14 72 34 M90 14 Q110 14 108 34" fill="none" stroke="${O}" stroke-width="4"/>` +
      `<rect x="72" y="30" width="36" height="22" rx="5" ${s(C.gold)}/>` +
      `<circle cx="90" cy="118" r="70" ${s(C.red)}/>` +
      `<path d="M22 108 Q90 132 158 108 L158 128 Q90 152 22 128 Z" fill="${C.gold}" stroke="${O}" stroke-width="4"/>` +
      [[42, 114], [66, 121], [90, 124], [114, 121], [138, 114]].map(([x, y]) => `<path d="${starPath(x, y, 6.5, 2.8)}" fill="#fff"/>`).join('') +
      `<circle cx="90" cy="118" r="70" fill="none" stroke="${O}" stroke-width="${SW}"/>` +
      shine(48, 84, 1.6)
  },
  holly: {
    name: '冬青', w: 200, h: 160, body:
      `<path d="M98 86 Q70 52 30 58 Q42 66 36 76 Q48 76 50 88 Q60 82 66 92 Q74 84 98 86 Z" ${s(C.green)}/>` +
      `<path d="M102 86 Q130 52 170 58 Q158 66 164 76 Q152 76 150 88 Q140 82 134 92 Q126 84 102 86 Z" ${s(C.green2)}/>` +
      `<path d="M98 86 Q74 70 44 66 M102 86 Q126 70 156 66" stroke="${O}" stroke-width="3" fill="none" opacity=".6"/>` +
      `<circle cx="88" cy="100" r="15" ${s(C.red)}/><circle cx="114" cy="98" r="15" ${s(C.red)}/><circle cx="101" cy="120" r="15" ${s(C.red)}/>` +
      shine(82, 98, .6) + shine(108, 96, .6) + shine(95, 118, .6)
  },
  snowflake: {
    name: '雪花', w: 200, h: 200, body: (() => {
      let p = '';
      for (let i = 0; i < 6; i++) {
        const a = i * 60;
        p += `<g transform="rotate(${a} 100 100)"><path d="M100 100 V22 M100 50 L84 36 M100 50 L116 36 M100 74 L88 64 M100 74 L112 64"/></g>`;
      }
      return `<g stroke="${O}" stroke-width="16" stroke-linecap="round" fill="none">${p}</g><g stroke="${C.blue}" stroke-width="8" stroke-linecap="round" fill="none">${p}</g><circle cx="100" cy="100" r="14" ${s('#fff')}/>`;
    })()
  },
  cocoa: {
    name: '热可可', w: 200, h: 200, body:
      `<path d="M84 46 q-10 -12 0 -24 q10 -12 0 -22 M110 50 q-10 -12 0 -24 q10 -12 0 -22" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".0"/>` +
      `<path d="M80 44 q-8 -10 0 -20 q8 -10 0 -18 M112 44 q-8 -10 0 -20 q8 -10 0 -18" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" opacity=".55"/>` +
      `<path d="M150 90 Q186 90 182 122 Q178 150 144 148" fill="none" stroke="${O}" stroke-width="24" stroke-linecap="round"/><path d="M150 90 Q186 90 182 122 Q178 150 144 148" fill="none" stroke="${C.red}" stroke-width="14" stroke-linecap="round"/>` +
      `<path d="M30 66 L160 66 L150 170 Q148 186 130 186 L60 186 Q42 186 40 170 Z" ${s(C.red)}/>` +
      `<ellipse cx="95" cy="68" rx="65" ry="14" ${s(C.brown2)}/>` +
      `<rect x="62" y="52" width="24" height="22" rx="6" ${s('#fff', 'stroke-width="3.5"')} transform="rotate(-12 74 63)"/><rect x="94" y="50" width="24" height="22" rx="6" ${s(C.pink, 'stroke-width="3.5"')} transform="rotate(10 106 61)"/><rect x="118" y="56" width="20" height="18" rx="6" ${s('#fff', 'stroke-width="3.5"')}/>` +
      `<path d="M40 110 Q95 124 154 110" stroke="#fff" stroke-width="6" fill="none" stroke-dasharray="2 12" stroke-linecap="round"/>` +
      face(95, 138, 1)
  },
  santahat: {
    name: '圣诞帽', w: 200, h: 180, body:
      `<path d="M40 128 Q52 50 110 34 Q150 26 166 70 Q172 90 160 104 L148 128 Z" ${s(C.red)}/>` +
      `<circle cx="164" cy="112" r="18" ${s('#fff')}/>` +
      `<rect x="26" y="118" width="150" height="40" rx="20" ${s('#fff')}/>` +
      shine(70, 90, 1.4)
  },
  penguin: {
    name: '小企鹅', w: 200, h: 220, body:
      `<ellipse cx="74" cy="204" rx="22" ry="9" ${s(C.orange)}/><ellipse cx="126" cy="204" rx="22" ry="9" ${s(C.orange)}/>` +
      `<path d="M44 120 Q20 150 36 168 Q50 150 54 134 Z" ${s(C.navy)}/><path d="M156 120 Q180 150 164 168 Q150 150 146 134 Z" ${s(C.navy)}/>` +
      `<path d="M100 26 Q160 26 160 110 Q164 200 100 200 Q36 200 40 110 Q40 26 100 26 Z" ${s(C.navy)}/>` +
      `<path d="M100 66 Q140 66 140 120 Q142 188 100 188 Q58 188 60 120 Q60 66 100 66 Z" fill="${C.cream}"/>` +
      `<path d="M64 84 Q76 58 100 70 Q124 58 136 84 Q140 104 100 104 Q60 104 64 84 Z" fill="${C.cream}"/>` +
      face(100, 86, 1, { noMouth: true }) +
      `<path d="M90 98 L110 98 L100 110 Z" ${s(C.orange, 'stroke-width="3.5"')}/>` +
      `<path d="M50 122 Q100 140 150 122 L150 136 Q100 154 50 136 Z" ${s(C.red)}/><path d="M126 136 L134 172 L150 168 L140 130 Z" ${s(C.red)}/><path d="M130 156 L146 153" stroke="#fff" stroke-width="4"/>` +
      `<path d="M58 40 Q100 0 142 40 Q100 30 58 40 Z" ${s(C.green)}/><circle cx="100" cy="14" r="10" ${s('#fff')}/>`
  },
  lamp: {
    name: '路灯', w: 140, h: 240, body:
      `<rect x="62" y="70" width="16" height="150" rx="6" ${s(C.green2)}/>` +
      `<rect x="44" y="212" width="52" height="18" rx="8" ${s(C.green2)}/>` +
      `<path d="M46 70 L94 70 L88 30 L52 30 Z" ${s(C.yellow)}/>` +
      `<path d="M40 30 L100 30 L70 8 Z" ${s(C.green2)}/>` +
      `<rect x="40" y="66" width="60" height="10" rx="5" ${s(C.green2)}/>` +
      `<circle cx="70" cy="120" r="22" fill="none" stroke="${O}" stroke-width="16"/><circle cx="70" cy="120" r="22" fill="none" stroke="${C.green}" stroke-width="8"/>` +
      `<path d="M62 138 L54 158 M78 138 L86 158" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/><circle cx="70" cy="138" r="7" ${s(C.red, 'stroke-width="3"')}/>` +
      `<path d="M56 34 Q60 50 58 64" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`
  },
  heart: {
    name: '爱心', w: 200, h: 180, body:
      `<path d="M100 166 C30 120 10 82 30 50 C48 22 86 24 100 56 C114 24 152 22 170 50 C190 82 170 120 100 166 Z" ${s(C.red)}/>` + shine(52, 70, 1.5) + face(100, 92, 1)
  },
  moon: {
    name: '月亮', w: 180, h: 200, body:
      `<path d="M120 20 Q40 30 40 104 Q44 176 128 184 Q70 150 72 104 Q74 52 120 20 Z" ${s(C.yellow)}/>` +
      `<path d="M58 96 q4 -4 8 0" stroke="${O}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M60 112 Q66 118 72 112" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="110" rx="5" ry="3" fill="${C.blush}"/>` +
      `<path d="${starPath(140, 64, 14, 6)}" ${s(C.gold, 'stroke-width="3.5"')}/><path d="${starPath(150, 130, 10, 4.5)}" ${s(C.gold, 'stroke-width="3"')}/>`
  },
  cookie: {
    name: '星星饼干', w: 200, h: 200, body:
      `<path d="${starPath(100, 106, 86, 46, 5)}" ${s(C.ginger)} />` +
      `<path d="${starPath(100, 106, 70, 37, 5)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/>` +
      face(100, 100, 1.05)
  },
};

// 底座页面推荐做成立体的元素
export const POP_FRIENDLY = ['tree', 'house', 'snowman', 'gingerbread', 'reindeer', 'gifts', 'penguin', 'lamp', 'candy', 'gift'];

export function stickerSVG(id) {
  const st = STICKERS[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${st.w} ${st.h}" width="${st.w * 4}" height="${st.h * 4}">${st.body}</svg>`;
}
