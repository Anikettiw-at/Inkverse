// "Chintu & Bolt" — an original illustrated demo comic, drawn entirely in SVG so the demo needs no binary art.
// Routes: /gen/story/cover.svg and /gen/story/:ep/:page.svg  (ep 1-2, pages 1-4)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SKIN = '#c68642', INK = '#1b1b1b';

// ---------- characters (drawn with feet at 0,0) ----------
function person(x, y, s = 1, o = {}) {
  const { pose = 'down', expr = 'normal', shirt = '#e63946', shorts = '#2e5aac', hair = 'spiky', shoes = INK, flip = false, skirt = false } = o;
  const arms = {
    down: [[-36, -165, -54, -105], [36, -165, 54, -105]],
    up: [[-36, -165, -70, -245], [36, -165, 70, -245]],
    wave: [[-36, -165, -54, -105], [36, -165, 75, -240]],
    point: [[-36, -165, -54, -105], [36, -165, 110, -175]],
    run: [[-36, -165, -85, -130], [36, -165, 80, -200]],
    think: [[-36, -165, -54, -105], [36, -165, 20, -205]],
  }[pose];
  const legs = pose === 'run'
    ? `<path d="M-14 -70 L-55 -10" stroke="${SKIN}" stroke-width="16" stroke-linecap="round"/><path d="M14 -70 L40 -5" stroke="${SKIN}" stroke-width="16" stroke-linecap="round"/><ellipse cx="-58" cy="-6" rx="22" ry="10" fill="${shoes}"/><ellipse cx="46" cy="-2" rx="22" ry="10" fill="${shoes}"/>`
    : `<rect x="-24" y="-72" width="15" height="68" rx="6" fill="${SKIN}"/><rect x="9" y="-72" width="15" height="68" rx="6" fill="${SKIN}"/><ellipse cx="-20" cy="-4" rx="20" ry="10" fill="${shoes}"/><ellipse cx="20" cy="-4" rx="20" ry="10" fill="${shoes}"/>`;
  const lower = skirt ? `<path d="M-34 -100 L-46 -10 L46 -10 L34 -100Z" fill="${shorts}" stroke="${INK}" stroke-width="3"/>` : `<rect x="-32" y="-104" width="64" height="40" rx="6" fill="${shorts}" stroke="${INK}" stroke-width="3"/>`;
  const hairSvg = {
    spiky: `<path d="M-56 -245 L-60 -282 L-40 -268 L-34 -300 L-14 -276 L0 -305 L14 -276 L34 -300 L40 -268 L60 -282 L56 -245 Q0 -275 -56 -245Z" fill="${INK}"/>`,
    flat: `<path d="M-57 -238 Q-58 -300 0 -296 Q58 -300 57 -238 Q30 -262 -57 -238Z" fill="${o.hairColor || '#3b2314'}"/>`,
    bun: `<circle cx="0" cy="-300" r="22" fill="${o.hairColor || INK}"/><path d="M-57 -232 Q-60 -295 0 -292 Q60 -295 57 -232 Q0 -262 -57 -232Z" fill="${o.hairColor || INK}"/>`,
  }[hair];
  const E = { // eyes + mouth
    normal: `<circle cx="-20" cy="-238" r="7" fill="${INK}"/><circle cx="20" cy="-238" r="7" fill="${INK}"/><path d="M-16 -205 Q0 -195 16 -205" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    happy: `<path d="M-30 -236 Q-20 -250 -10 -236 M10 -236 Q20 -250 30 -236" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-22 -212 Q0 -185 22 -212Z" fill="#7a1f1f" stroke="${INK}" stroke-width="3"/>`,
    shocked: `<circle cx="-20" cy="-240" r="14" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="-240" r="14" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="-20" cy="-240" r="4" fill="${INK}"/><circle cx="20" cy="-240" r="4" fill="${INK}"/><ellipse cx="0" cy="-202" rx="11" ry="15" fill="#7a1f1f" stroke="${INK}" stroke-width="3"/>`,
    sad: `<circle cx="-20" cy="-236" r="6" fill="${INK}"/><circle cx="20" cy="-236" r="6" fill="${INK}"/><path d="M-32 -252 L-10 -246 M32 -252 L10 -246" stroke="${INK}" stroke-width="4"/><path d="M-16 -198 Q0 -212 16 -198" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 -228 q4 10 0 14 q-4 -4 0 -14Z" fill="#6ec6ff"/>`,
    angry: `<circle cx="-20" cy="-234" r="7" fill="${INK}"/><circle cx="20" cy="-234" r="7" fill="${INK}"/><path d="M-34 -256 L-8 -244 M34 -256 L8 -244" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-18 -202 L18 -202" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    sweat: `<circle cx="-20" cy="-238" r="7" fill="${INK}"/><circle cx="20" cy="-238" r="7" fill="${INK}"/><path d="M-14 -204 Q-7 -210 0 -204 Q7 -198 14 -204" stroke="${INK}" stroke-width="4" fill="none"/><path d="M50 -268 q8 16 0 22 q-8 -6 0 -22Z" fill="#6ec6ff" stroke="${INK}" stroke-width="2"/><path d="M-54 -258 q7 13 0 18 q-7 -5 0 -18Z" fill="#6ec6ff" stroke="${INK}" stroke-width="2"/>`,
    grin: `<circle cx="-20" cy="-240" r="8" fill="${INK}"/><circle cx="20" cy="-240" r="8" fill="${INK}"/><circle cx="-17" cy="-243" r="3" fill="#fff"/><circle cx="23" cy="-243" r="3" fill="#fff"/><path d="M-26 -214 Q0 -180 26 -214Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`,
  }[expr];
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${legs}${lower}
    ${arms.map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="${SKIN}" stroke-width="15" stroke-linecap="round"/>`).join('')}
    <rect x="-38" y="-182" width="76" height="86" rx="18" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-235" r="56" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><circle cx="-56" cy="-232" r="10" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><circle cx="56" cy="-232" r="10" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
    ${hairSvg}<g transform="scale(${flip ? -1 : 1} 1)">${E}${o.mustache ? `<path d="M-26 -216 Q-12 -230 0 -219 Q12 -230 26 -216 Q12 -209 0 -213 Q-12 -209 -26 -216Z" fill="${o.hairColor || INK}"/>` : ''}${o.specs ? `<circle cx="-20" cy="-238" r="15" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="-238" r="15" fill="none" stroke="${INK}" stroke-width="3"/><path d="M-5 -238 h10" stroke="${INK}" stroke-width="3"/>` : ''}</g><circle cx="-34" cy="-215" r="7" fill="#e07a5f" opacity=".45"/><circle cx="34" cy="-215" r="7" fill="#e07a5f" opacity=".45"/></g>`;
}
const chintu = (x, y, s, o = {}) => person(x, y, s, o);
const tiger = (x, y, s, o = {}) => person(x, y, s, { shirt: '#2a9d8f', shorts: '#264653', hair: 'flat', ...o });
const teacher = (x, y, s, o = {}) => person(x, y, s, { shirt: '#8e44ad', shorts: '#f4a261', hair: 'bun', skirt: true, ...o });

function bolt(x, y, s = 1, o = {}) {
  const { expr = 'happy', arms = 'down', copter = false, glow = false } = o;
  const eyes = {
    happy: `<path d="M-24 -100 Q-16 -114 -8 -100 M8 -100 Q16 -114 24 -100" stroke="#5ef2ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-12 -86 Q0 -78 12 -86" stroke="#5ef2ff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    normal: `<rect x="-24" y="-112" width="12" height="16" rx="3" fill="#5ef2ff"/><rect x="12" y="-112" width="12" height="16" rx="3" fill="#5ef2ff"/><path d="M-10 -86 L10 -86" stroke="#5ef2ff" stroke-width="4" stroke-linecap="round"/>`,
    wink: `<rect x="-24" y="-112" width="12" height="16" rx="3" fill="#5ef2ff"/><path d="M10 -103 L26 -103" stroke="#5ef2ff" stroke-width="5" stroke-linecap="round"/><path d="M-12 -88 Q0 -78 12 -88" stroke="#5ef2ff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    angry: `<path d="M-26 -112 L-10 -104 M26 -112 L10 -104" stroke="#ff5e5e" stroke-width="5" stroke-linecap="round"/><rect x="-22" y="-102" width="10" height="10" fill="#ff5e5e"/><rect x="12" y="-102" width="10" height="10" fill="#ff5e5e"/><path d="M-12 -84 L12 -84" stroke="#ff5e5e" stroke-width="4"/>`,
    shocked: `<circle cx="-16" cy="-104" r="9" fill="none" stroke="#5ef2ff" stroke-width="4"/><circle cx="16" cy="-104" r="9" fill="none" stroke="#5ef2ff" stroke-width="4"/><circle cx="0" cy="-84" r="5" fill="#5ef2ff"/>`,
  }[expr];
  const A = { down: [[-52, -90, -72, -55], [52, -90, 72, -55]], up: [[-52, -100, -80, -150], [52, -100, 80, -150]], zap: [[-52, -90, -72, -55], [52, -95, 110, -100]] }[arms];
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${glow ? '<circle cx="0" cy="-95" r="95" fill="#ffe66d" opacity=".35"/>' : ''}
    ${copter ? `<path d="M0 -165 L0 -200" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="-202" rx="80" ry="9" fill="#999" opacity=".8" stroke="${INK}" stroke-width="2"/>` : `<path d="M0 -150 L0 -182" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="-188" r="10" fill="#ff3b3b" stroke="${INK}" stroke-width="3"/><circle cx="-3" cy="-191" r="3" fill="#fff"/>`}
    ${A.map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="#adb5bd" stroke-width="10" stroke-linecap="round"/><circle cx="${c}" cy="${d}" r="9" fill="#ff9f1c" stroke="${INK}" stroke-width="3"/>`).join('')}
    <rect x="-52" y="-152" width="104" height="122" rx="26" fill="#ff9f1c" stroke="${INK}" stroke-width="4"/>
    <rect x="-38" y="-132" width="76" height="62" rx="14" fill="#1d3557" stroke="${INK}" stroke-width="3"/>${eyes}
    <path d="M-6 -62 L6 -62 L-2 -48 L8 -48 L-6 -34 L-2 -46 L-10 -46Z" fill="#ffe66d" stroke="${INK}" stroke-width="2"/>
    <circle cx="0" cy="-16" r="16" fill="#495057" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="-16" r="5" fill="#adb5bd"/></g>`;
}

// ---------- comic furniture ----------
function wrap(t, n) { const out = []; let cur = ''; for (const w of t.split(' ')) { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } out.push(cur); return out; }
function bubble(x, y, w, text, tx, ty, o = {}) {
  const lines = wrap(text, Math.floor(w / (o.shout ? 17 : 13))), h = lines.length * 30 + (o.shout ? 44 : 28), cx = x + w / 2;
  const shape = o.shout
    ? `<path d="${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, r = i % 2 ? 1 : 1.18; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * w / 2 * r).toFixed(1)} ${(y + h / 2 + Math.sin(a) * h / 2 * r).toFixed(1)}`; }).join(' ')}Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.whisper ? 8 : 26}" fill="#fff" stroke="${INK}" stroke-width="3" ${o.whisper ? 'stroke-dasharray="8 6"' : ''}/>`;
  const tail = tx == null ? '' : `<path d="M${cx - 16} ${y + h - 3} L${tx} ${ty} L${cx + 16} ${y + h - 3}Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M${cx - 13} ${y + h - 4} L${cx + 13} ${y + h - 4}" stroke="#fff" stroke-width="6"/>`;
  return `<g>${tail}${shape}${lines.map((l, i) => `<text x="${cx}" y="${y + (o.shout ? 46 : 38) + i * 30}" text-anchor="middle" font-family="Comic Sans MS,Comic Neue,Nirmala UI,Mangal,Noto Sans Devanagari,Arial" font-weight="700" font-size="${o.shout ? 25 : 22}" fill="${INK}">${esc(l)}</text>`).join('')}</g>`;
}
const caption = (x, y, t, w) => { const lines = wrap(t, Math.floor((w || 300) / 12)); w = w || Math.max(...lines.map(l => l.length)) * 12 + 30; return `<rect x="${x}" y="${y}" width="${w}" height="${lines.length * 28 + 18}" fill="#ffe66d" stroke="${INK}" stroke-width="3"/>${lines.map((l, i) => `<text x="${x + 14}" y="${y + 32 + i * 28}" font-family="Arial,Nirmala UI,Mangal,Noto Sans Devanagari" font-weight="700" font-size="20" fill="${INK}">${esc(l)}</text>`).join('')}`; };
const sfx = (x, y, t, size = 64, rot = -10, fill = '#ffe66d') => `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" text-anchor="middle" font-family="Impact,Arial Black,Nirmala UI,Mangal,Noto Sans Devanagari,sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="${INK}" stroke-width="4" paint-order="stroke" letter-spacing="2">${esc(t)}</text>`;
const speed = (x, y, w, h, n = 9) => Array.from({ length: n }, (_, i) => `<path d="M${x + (i * 37) % (w / 3)} ${y + (i + 0.5) * h / n} l${w * 0.45} 0" stroke="#fff" stroke-width="${3 + (i % 3) * 2}" stroke-linecap="round" opacity=".85"/>`).join('');
const burst = (cx, cy, r, fill = '#fff3b0') => `<path d="${Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2, rr = i % 2 ? r : r * 0.55; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(' ')}Z" fill="${fill}"/>`;

// ---------- backgrounds (fill a w×h panel) ----------
const BG = {
  bedroom: (w, h) => `<rect width="${w}" height="${h}" fill="#ffe8d6"/><rect y="${h * 0.72}" width="${w}" height="${h}" fill="#c9a87c"/><rect x="${w * 0.62}" y="30" width="${w * 0.28}" height="${h * 0.34}" fill="#bde0fe" stroke="#7f5539" stroke-width="8"/><circle cx="${w * 0.8}" cy="${30 + h * 0.12}" r="26" fill="#ffd166"/><path d="M${w * 0.76} 30 v${h * 0.34} M${w * 0.62} ${30 + h * 0.17} h${w * 0.28}" stroke="#7f5539" stroke-width="6"/><rect x="40" y="50" width="70" height="90" fill="#ff8fab" stroke="${INK}" stroke-width="2"/><text x="75" y="105" text-anchor="middle" font-size="30">🦖</text>`,
  street: (w, h) => `<rect width="${w}" height="${h}" fill="#8ecae6"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * w / 6}" y="${h * 0.15 + (i % 3) * 30}" width="${w / 6 - 8}" height="${h}" fill="${['#adb5bd', '#ced4da', '#9aa5b1'][i % 3]}"/>${[0, 1, 2].map(j => `<rect x="${i * w / 6 + 14}" y="${h * 0.22 + (i % 3) * 30 + j * 50}" width="20" height="26" fill="#fff8b8"/><rect x="${i * w / 6 + 46}" y="${h * 0.22 + (i % 3) * 30 + j * 50}" width="20" height="26" fill="#fff8b8"/>`).join('')}`).join('')}<rect y="${h * 0.75}" width="${w}" height="${h}" fill="#495057"/><path d="M0 ${h * 0.86} H${w}" stroke="#fff" stroke-width="6" stroke-dasharray="40 30"/>`,
  classroom: (w, h) => `<rect width="${w}" height="${h}" fill="#fefae0"/><rect x="${w * 0.1}" y="25" width="${w * 0.8}" height="${h * 0.38}" fill="#2d6a4f" stroke="#7f5539" stroke-width="10"/><text x="${w / 2}" y="${25 + h * 0.15}" text-anchor="middle" font-family="Comic Sans MS,Arial" font-size="32" fill="#fff">MATH TEST</text><text x="${w / 2}" y="${25 + h * 0.29}" text-anchor="middle" font-family="Comic Sans MS,Arial" font-size="30" fill="#fff">7 × 8 = ?</text><rect y="${h * 0.78}" width="${w}" height="${h}" fill="#bc8a5f"/>`,
  rooftop: (w, h) => `<defs><linearGradient id="sky${w}${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#48cae4"/><stop offset="1" stop-color="#caf0f8"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#sky${w}${h})"/><ellipse cx="${w * 0.2}" cy="70" rx="70" ry="24" fill="#fff" opacity=".9"/><ellipse cx="${w * 0.75}" cy="110" rx="90" ry="28" fill="#fff" opacity=".8"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * w / 8}" y="${h * 0.62 - (i % 3) * 25}" width="${w / 8 - 6}" height="${h}" fill="#90a4ae" opacity=".7"/>`).join('')}<rect y="${h * 0.8}" width="${w}" height="${h}" fill="#e9c46a" stroke="${INK}" stroke-width="3"/><rect y="${h * 0.76}" width="${w}" height="18" fill="#d4a373" stroke="${INK}" stroke-width="3"/>`,
  action: (w, h, c = '#ff006e') => `<rect width="${w}" height="${h}" fill="${c}"/>${burst(w / 2, h / 2, Math.max(w, h) * 0.75, '#ffbe0b')}`,
};
const kite = (x, y, s, c1, c2, o = {}) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${o.rot || 0})"><path d="M0 -60 L45 0 L0 70 L-45 0Z" fill="${c1}" stroke="${INK}" stroke-width="3"/><path d="M0 -60 L0 70 M-45 0 L45 0" stroke="${INK}" stroke-width="2"/><path d="M0 -60 L45 0 L0 0Z" fill="${c2}"/>${o.holes ? '<circle cx="-18" cy="10" r="8" fill="#caf0f8" stroke="#1b1b1b"/><circle cx="12" cy="30" r="6" fill="#caf0f8" stroke="#1b1b1b"/><circle cx="20" cy="-14" r="5" fill="#caf0f8" stroke="#1b1b1b"/>' : ''}<path d="M0 70 q20 30 -6 55 q-20 25 8 50" stroke="${INK}" stroke-width="2" fill="none"/>${o.tangle ? '<path d="M-40 30 q40 -30 70 20 q-50 40 -80 -10 q30 -40 60 0" stroke="#1b1b1b" stroke-width="3" fill="none"/>' : ''}</g>`;

// ---------- page layouts: [x, y, w, h] ----------
const L = {
  tri: [[30, 30, 740, 360], [30, 410, 360, 400], [410, 410, 360, 400], [30, 830, 740, 340]],
  three: [[30, 30, 740, 370], [30, 420, 740, 370], [30, 810, 740, 360]],
  big: [[30, 30, 740, 560], [30, 610, 360, 560], [410, 610, 360, 560]],
};
function page(layout, panels, footer) {
  const rects = L[layout];
  const body = panels.map((draw, i) => { const [x, y, w, h] = rects[i]; return `<clipPath id="p${i}"><rect width="${w}" height="${h}"/></clipPath><g transform="translate(${x} ${y})"><g clip-path="url(#p${i})">${draw(w, h)}</g><rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="7"/></g>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200"><rect width="800" height="1200" fill="#fdfcf7"/>${body}<text x="400" y="1192" text-anchor="middle" font-family="Arial" font-size="16" fill="#777">${esc(footer)}</text></svg>`;
}

// ---------- the story ----------
const EPISODES = {
  1: { title: 'The Box That Beeped', pages: [
    ['tri', [
      (w, h) => BG.bedroom(w, h) + `<rect x="60" y="${h - 150}" width="420" height="110" rx="14" fill="#577590" stroke="${INK}" stroke-width="3"/><rect x="40" y="${h - 190}" width="90" height="70" rx="20" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="110" cy="${h - 170}" r="42" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><path d="M75 -10" /><path d="M92 ${h - 172} h14 M120 ${h - 172} h14" stroke="${INK}" stroke-width="4"/>` + sfx(180, h - 220, 'z z Z', 40, -15, '#fff') + `<circle cx="590" cy="${h - 95}" r="40" fill="#ff595e" stroke="${INK}" stroke-width="4"/><circle cx="590" cy="${h - 95}" r="30" fill="#fff"/><path d="M590 ${h - 95} v-18 M590 ${h - 95} h14" stroke="${INK}" stroke-width="4"/>` + sfx(600, h - 150, 'RRRING!!', 56, 8) + caption(14, 14, 'Mumbai. 7:58 AM.'),
      (w, h) => BG.bedroom(w, h) + bubble(20, 20, 320, 'CHINTU!! School starts in TWO minutes!', 330, -40, { shout: true }) + chintu(190, h - 20, 0.95, { expr: 'shocked', pose: 'up', shirt: '#ffb4a2' }) + caption(14, h - 60, 'Mom (from the kitchen)', 270),
      (w, h) => BG.action(w, h, '#3a86ff') + chintu(170, h - 30, 0.9, { expr: 'shocked', pose: 'run', shirt: '#ffb4a2' }) + sfx(240, 300, 'THUD!', 64, -8) + bubble(20, 20, 220, 'AAAH! The MATH TEST!', 120, 150),
      (w, h) => BG.bedroom(w, h) + `<rect x="${w * 0.35}" y="${h - 140}" width="200" height="120" fill="#d4a373" stroke="${INK}" stroke-width="4"/><path d="M${w * 0.35} ${h - 140} l40 -30 h200 l-40 30Z" fill="#e6b980" stroke="${INK}" stroke-width="4"/><text x="${w * 0.35 + 100}" y="${h - 70}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="20">FRAGILE · FUTURE</text>` + `<circle cx="${w * 0.35 + 100}" cy="${h - 80}" r="120" fill="#ffe66d" opacity=".25"/>` + sfx(w * 0.35 + 100, h - 170, 'BEEP... BEEP...', 44, -4, '#5ef2ff') + chintu(120, h - 10, 0.75, { expr: 'sweat', pose: 'think', shirt: '#ffb4a2' }) + bubble(470, 20, 250, 'Huh? A box... that BEEPS?', 380, 130),
    ]],
    ['big', [
      (w, h) => BG.action(w, h, '#ff006e') + bolt(w / 2, h - 60, 1.7, { expr: 'happy', arms: 'up', glow: true }) + sfx(150, 120, 'POP!!', 90, -14) + `<path d="M${w / 2 - 190} ${h - 40} l60 -80 l50 70 l70 -90 l60 90 l70 -60 l40 70Z" fill="#d4a373" stroke="${INK}" stroke-width="4"/>` + bubble(440, 30, 300, 'Greetings! I am BOLT-7, Homework-Helper Robot from the year 2126!', 470, 190),
      (w, h) => BG.bedroom(w, h) + chintu(180, h - 30, 0.95, { expr: 'shocked', pose: 'up', shirt: '#ffb4a2' }) + bubble(20, 20, 320, 'A... a TALKING TOASTER?!', 200, 200),
      (w, h) => BG.bedroom(w, h) + bolt(180, h - 40, 1.25, { expr: 'angry', arms: 'up' }) + bubble(20, 120, 320, 'TOASTER?! I have 4,000 apps and a laser pointer!', 180, 290, { shout: true }),
    ]],
    ['tri', [
      (w, h) => BG.bedroom(w, h) + chintu(220, h - 15, 0.8, { expr: 'grin', pose: 'point', shirt: '#ffb4a2' }) + bolt(560, h - 30, 1.0, { expr: 'normal' }) + bubble(20, 20, 330, 'Then do my math test for me, Bolt!', 220, 120) + bubble(420, 20, 300, 'Negative. Cheating is not in my code.', 560, 170),
      (w, h) => BG.action(w, h, '#8338ec') + bolt(110, h - 40, 0.95, { expr: 'wink', arms: 'zap' }) + `<path d="M215 ${h - 130} L260 ${h - 160} L250 ${h - 120} L300 ${h - 150} L280 ${h - 100} L340 ${h - 110}" stroke="#ffe66d" stroke-width="10" fill="none" stroke-linejoin="round"/>` + sfx(220, 120, 'ZZZAP!', 64, -8) + bubble(20, 20, 300, 'But I CAN make you fast.', 110, 160),
      (w, h) => BG.bedroom(w, h) + `<ellipse cx="${w / 2}" cy="${h - 90}" rx="120" ry="45" fill="#ff006e" stroke="${INK}" stroke-width="4"/><path d="M${w / 2 - 120} ${h - 90} l-40 -10 m40 25 l-50 0 m50 15 l-40 10" stroke="#ffbe0b" stroke-width="6" stroke-linecap="round"/>` + burst(w / 2, h - 90, 170, 'rgba(255,230,109,.5)') + bubble(30, 20, 300, 'TURBO-SNEAKERS: ACTIVATED!', w / 2, h - 150),
      (w, h) => BG.street(w, h) + speed(0, 30, w, h - 60, 12) + chintu(470, h - 10, 0.9, { expr: 'grin', pose: 'run', shoes: '#ff006e' }) + bolt(230, h - 30, 0.6, { expr: 'happy', arms: 'up' }) + sfx(560, 110, 'ZOOOOM!', 64, -6) + bubble(30, 20, 260, 'WHOAAAA! Too fast, too fast!', 430, 130),
    ]],
    ['three', [
      (w, h) => BG.classroom(w, h) + sfx(400, 330, 'SKREEECH!', 44, -8) + chintu(240, h - 15, 0.85, { expr: 'sweat', pose: 'wave', shoes: '#ff006e' }) + teacher(560, h - 10, 0.95, { expr: 'shocked', flip: true }) + bubble(430, 20, 300, 'Chintu?! You are... EARLY?', 560, 120),
      (w, h) => BG.classroom(w, h) + `<rect x="120" y="${h - 120}" width="520" height="30" fill="#7f5539"/><rect x="250" y="${h - 160}" width="170" height="50" fill="#fff" stroke="${INK}" stroke-width="3" transform="rotate(-4 335 ${h - 135})"/>` + chintu(330, h - 60, 0.75, { expr: 'sweat', pose: 'think' }) + bolt(560, h - 90, 0.5, { expr: 'wink' }) + `<rect x="510" y="${h - 110}" width="110" height="80" rx="14" fill="#e76f51" stroke="${INK}" stroke-width="3"/>` + bubble(440, 20, 290, 'Psst... you already know this one. Remember the 7 rhyme!', 560, 170, { whisper: true }),
      (w, h) => BG.action(w, h, '#06d6a0') + chintu(220, h - 15, 0.9, { expr: 'happy', pose: 'up' }) + sfx(560, 150, '56!!', 110, -8) + bubble(380, 190, 330, 'Seven times eight is fifty-six! I DID know it!', 260, 260) + caption(470, h - 70, 'To be continued…', 270),
    ]],
  ] },
  2: { title: 'Kite War on the Rooftop', pages: [
    ['tri', [
      (w, h) => BG.rooftop(w, h) + kite(560, 120, 1.3, '#9b5de5', '#f15bb5') + kite(380, 170, 0.8, '#00bbf9', '#00f5d4') + kite(170, 90, 0.7, '#fee440', '#f15bb5') + caption(14, 14, 'Makar Sankranti. Every roof in the colony is fighting for the sky.', 420) + sfx(600, 320, 'WHOOSH', 40, -6, '#fff'),
      (w, h) => BG.rooftop(w, h) + tiger(190, h - 15, 1.05, { expr: 'grin', pose: 'point' }) + kite(300, 70, 0.6, '#9b5de5', '#f15bb5') + bubble(20, 20, 240, 'My kite RULES this sky, Chintu!', 190, 120),
      (w, h) => BG.rooftop(w, h) + chintu(150, h - 15, 0.85, { expr: 'sad' }) + kite(270, 140, 0.7, '#e63946', '#ffb703', { holes: true }) + bolt(290, h - 20, 0.55, { expr: 'normal' }) + bubble(150, 20, 200, 'Analyzing… your kite has 3 holes.', 280, 190),
      (w, h) => BG.rooftop(w, h) + chintu(140, h - 10, 0.8, { expr: 'sad', pose: 'think' }) + bolt(520, h - 20, 0.85, { expr: 'happy', arms: 'up' }) + bubble(220, 20, 280, 'Mine is just old paper and tape…', 160, 110) + bubble(450, 140, 280, 'Old paper + tape + ME = mission possible!', 520, 210),
    ]],
    ['big', [
      (w, h) => BG.action(w, h, '#3a86ff') + bolt(w / 2, h - 80, 1.7, { expr: 'happy', copter: true }) + speed(0, 40, w, h - 80, 8) + sfx(160, 130, 'WHIRRRR!', 72, -10) + bubble(460, 40, 280, 'KITE-COPTER MODE! I will just push your kite higher!', 500, 260),
      (w, h) => BG.rooftop(w, h) + chintu(180, h - 15, 0.95, { expr: 'angry', pose: 'point' }) + bubble(20, 20, 320, 'NO cheating, Bolt! We win fair or not at all.', 190, 230),
      (w, h) => BG.rooftop(w, h) + bolt(180, h - 40, 1.2, { expr: 'shocked' }) + bubble(20, 20, 320, '…Recalculating. Plan B: we FIX it. Together.', 180, 230),
    ]],
    ['tri', [
      (w, h) => BG.rooftop(w, h) + chintu(220, h - 15, 0.85, { expr: 'happy', pose: 'up' }) + bolt(520, h - 30, 0.9, { expr: 'happy', arms: 'up' }) + kite(370, 120, 0.9, '#e63946', '#ffb703') + sfx(120, 120, 'SNIP!', 48, -12) + sfx(640, 110, 'TAPE!', 48, 10) + sfx(380, 300, 'SWISH', 42, -4, '#fff') + caption(14, h - 56, 'Twenty minutes of teamwork later…', 420),
      (w, h) => BG.rooftop(w, h) + kite(180, 120, 1.1, '#e63946', '#ffb703', { rot: -12 }) + speed(0, 160, w, 150, 5) + chintu(120, h - 10, 0.7, { expr: 'grin', pose: 'up' }) + bubble(170, 230, 180, 'IT FLIES!!', 120, 300, { shout: true }),
      (w, h) => BG.rooftop(w, h) + kite(200, 160, 1.0, '#9b5de5', '#f15bb5', { tangle: true, rot: 25 }) + tiger(130, h - 10, 0.8, { expr: 'shocked', pose: 'up' }) + sfx(260, 70, 'SNAG!', 52, 10, '#ff595e') + bubble(170, 260, 180, 'Hey! HELP! It\'s stuck!', 140, 330),
      (w, h) => BG.rooftop(w, h) + chintu(200, h - 15, 0.85, { expr: 'normal', pose: 'point' }) + bolt(380, h - 20, 0.6, { expr: 'normal' }) + tiger(600, h - 10, 0.85, { expr: 'sad', flip: true }) + bubble(20, 20, 330, 'Bolt, let\'s help him untangle it. Fair is fair.', 200, 120),
    ]],
    ['three', [
      (w, h) => BG.rooftop(w, h) + kite(300, 120, 0.9, '#e63946', '#ffb703', { rot: -8 }) + kite(480, 100, 0.9, '#9b5de5', '#f15bb5', { rot: 10 }) + bolt(390, 300, 0.8, { expr: 'happy', copter: true }) + sfx(640, 300, 'FLUTTER!', 46, -8, '#fff') + caption(14, 14, 'Two kites, side by side, higher than anyone on the street.', 470),
      (w, h) => BG.rooftop(w, h) + tiger(470, h - 10, 0.95, { expr: 'happy', flip: true }) + chintu(240, h - 15, 0.9, { expr: 'happy', pose: 'wave' }) + bubble(470, 20, 260, '…Thanks, Chintu. Your kite is actually cool.', 470, 130) + bubble(30, 20, 260, 'Next year we build one TOGETHER!', 240, 120),
      (w, h) => BG.action(w, h, '#06d6a0') + bolt(w / 2, h - 50, 1.3, { expr: 'wink', arms: 'up', glow: true }) + bubble(30, 30, 260, 'Friendship.exe successfully installed!', w / 2 - 60, 160) + sfx(600, 120, 'BEEP-BOOP!', 52, 8) + caption(470, h - 70, 'THE END… for now!', 270),
    ]],
  ] },
};


// ---------- extra props for the Hinglish & Hindi stories ----------
const uncle = (x, y, s, o = {}) => person(x, y, s, { shirt: '#f1faee', shorts: '#6c757d', hair: 'flat', hairColor: '#8d8d8d', mustache: true, specs: true, ...o });
const dadi = (x, y, s, o = {}) => person(x, y, s, { shirt: '#e76f51', shorts: '#f4a261', hair: 'bun', hairColor: '#e0e0e0', skirt: true, specs: true, ...o });
const ball = (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d62828" stroke="${INK}" stroke-width="3"/><path d="M${x - r} ${y} Q${x} ${y - 6} ${x + r} ${y}" stroke="#fff" stroke-width="2" fill="none"/>`;
const trail = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 120} ${x2} ${y2}" stroke="#fff" stroke-width="6" stroke-dasharray="14 12" fill="none" opacity=".9"/>`;
const bat = (x, y, s = 1, r = -30) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-7" y="-130" width="14" height="55" rx="5" fill="#6f4518" stroke="${INK}" stroke-width="2"/><rect x="-18" y="-80" width="36" height="150" rx="10" fill="#e9c46a" stroke="${INK}" stroke-width="3"/></g>`;
const stumps = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[-18, 0, 18].map(d => `<rect x="${d - 4}" y="-110" width="8" height="110" fill="#f4d58d" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="-24" y="-116" width="48" height="6" fill="#bc6c25"/></g>`;
const diya = (x, y, s = 1, lit = true) => `<g transform="translate(${x} ${y}) scale(${s})">${lit ? '<circle cx="0" cy="-26" r="26" fill="#ffd166" opacity=".35"/><path d="M0 -48 Q11 -30 0 -18 Q-11 -30 0 -48Z" fill="#ffb703" stroke="#e85d04" stroke-width="2"/>' : ''}<path d="M-24 -16 Q0 14 24 -16Z" fill="#bc6c25" stroke="${INK}" stroke-width="3"/></g>`;
const firework = (cx, cy, r, c) => `<g>${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<path d="M${(cx + Math.cos(a) * r * 0.3).toFixed(1)} ${(cy + Math.sin(a) * r * 0.3).toFixed(1)} L${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="${(cx + Math.cos(a) * r * 1.1).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 1.1).toFixed(1)}" r="3" fill="${c}"/>`; }).join('')}</g>`;
BG.park = (w, h, o = {}) => `<rect width="${w}" height="${h}" fill="#a2d2ff"/><ellipse cx="${w * 0.25}" cy="60" rx="70" ry="22" fill="#fff"/>${o.house ? `<rect x="${w - 260}" y="${h * 0.15}" width="230" height="${h}" fill="#ffcad4" stroke="${INK}" stroke-width="4"/><path d="M${w - 280} ${h * 0.15} L${w - 145} ${h * 0.02} L${w - 10} ${h * 0.15}Z" fill="#9d0208" stroke="${INK}" stroke-width="4"/><rect x="${w - 200}" y="${h * 0.24}" width="110" height="90" fill="#bde0fe" stroke="${INK}" stroke-width="5"/>${o.broken ? `<path d="M${w - 145} ${h * 0.24 + 45} l-40 -30 m40 30 l45 -25 m-45 25 l-30 40 m30 -40 l40 35 m-40 -35 l-55 5" stroke="${INK}" stroke-width="3"/><circle cx="${w - 145}" cy="${h * 0.24 + 45}" r="12" fill="#d62828" stroke="${INK}" stroke-width="3"/>` : ''}` : `<circle cx="${w * 0.82}" cy="${h * 0.42}" r="${h * 0.22}" fill="#2d6a4f"/><rect x="${w * 0.82 - 12}" y="${h * 0.5}" width="24" height="${h * 0.3}" fill="#7f5539"/>`}<rect y="${h * 0.78}" width="${w}" height="${h}" fill="#80b918"/><path d="M0 ${h * 0.78} H${w}" stroke="#55a630" stroke-width="6"/>`;
BG.night = (w, h, lit = true) => `<defs><linearGradient id="n${w}${h}${lit}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b132b"/><stop offset="1" stop-color="${lit ? '#5a189a' : '#1c2541'}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#n${w}${h}${lit})"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 97) % w}" cy="${(i * 53) % (h * 0.45)}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".8"/>`).join('')}<circle cx="${w * 0.85}" cy="60" r="28" fill="#fdf0d5"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * w / 8}" y="${h * 0.48 - (i % 3) * 28}" width="${w / 8 - 6}" height="${h}" fill="#22223b"/>${[0, 1].map(j => `<rect x="${i * w / 8 + 12}" y="${h * 0.54 - (i % 3) * 28 + j * 44}" width="16" height="20" fill="${lit ? '#ffd166' : '#3a3a55'}"/><rect x="${i * w / 8 + 40}" y="${h * 0.54 - (i % 3) * 28 + j * 44}" width="16" height="20" fill="${lit ? '#ffd166' : '#3a3a55'}"/>`).join('')}`).join('')}${lit ? Array.from({ length: 16 }, (_, i) => `<circle cx="${i * w / 15}" cy="${h * 0.4 + Math.sin(i / 15 * Math.PI) * 30}" r="6" fill="${['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0'][i % 4]}"/>`).join('') : ''}<rect y="${h * 0.8}" width="${w}" height="${h}" fill="${lit ? '#6d597a' : '#2b2d42'}" stroke="${INK}" stroke-width="3"/>`;
const diyaRow = (w, h, n = 7, lit = true) => Array.from({ length: n }, (_, i) => diya((i + 0.5) * w / n, h * 0.8 + 4, 0.8, lit)).join('');

const HINGLISH = {
  1: { title: 'Cricket Ka Jugaad', pages: [
    ['tri', [
      (w, h) => BG.park(w, h) + stumps(640, h - 30, 0.9) + chintu(140, h - 15, 0.8, { expr: 'sad' }) + tiger(440, h - 15, 0.8, { pose: 'point', expr: 'grin', flip: true }) + caption(14, 14, 'Sunday. Gully cricket. Full serious.', 440) + bubble(470, 70, 250, 'Aaj toh tumhari team pakka haaregi!', 450, 120),
      (w, h) => BG.park(w, h) + chintu(180, h - 15, 0.85, { expr: 'sad', pose: 'think' }) + bubble(20, 20, 320, 'Yaar, humara fast bowler Golu bimaar hai…', 190, 120),
      (w, h) => BG.park(w, h) + bolt(180, h - 30, 1.1, { expr: 'happy', arms: 'up' }) + bubble(20, 20, 320, 'Tension mat lo boss! Main hoon na!', 180, 140),
      (w, h) => BG.action(w, h, '#3a86ff') + bolt(170, h - 30, 1.0, { expr: 'wink', arms: 'zap' }) + speed(260, 120, w, 120, 7) + ball(560, 180, 18) + sfx(600, 110, 'WHOOSH!', 60, -6) + bubble(300, 220, 300, 'Bowling Mode ON! Speed: 150 km/h!', 200, 300),
    ]],
    ['big', [
      (w, h) => BG.park(w, h) + chintu(560, h - 20, 1.2, { expr: 'angry', pose: 'point', flip: true }) + bolt(190, h - 40, 1.3, { expr: 'shocked' }) + bubble(250, 30, 360, 'Oye Bolt, RUK! Robot ka khelna allowed nahi hai. Yeh cheating hai!', 520, 190, { shout: true }),
      (w, h) => BG.park(w, h) + bolt(180, h - 40, 1.2, { expr: 'shocked' }) + bubble(20, 30, 320, 'Oops… rules.exe abhi padha. Sorry boss!', 180, 260),
      (w, h) => BG.park(w, h) + bolt(180, h - 40, 1.2, { expr: 'happy', arms: 'up' }) + bubble(20, 30, 320, 'Lekin COACHING toh de sakta hoon na? 😎', 180, 260),
    ]],
    ['tri', [
      (w, h) => BG.park(w, h) + chintu(240, h - 15, 0.85, { expr: 'grin', pose: 'up' }) + bat(300, h - 205, 0.8, 20) + bolt(570, h - 30, 0.9, { expr: 'happy', arms: 'up' }) + sfx(420, 200, 'THWACK!', 48) + caption(14, 14, 'Coach Bolt ki training: 1 ghanta.', 400) + bubble(440, 70, 280, 'Aankh ball pe! Pair line pe!', 560, 150),
      (w, h) => BG.park(w, h) + tiger(200, h - 15, 0.85, { expr: 'grin', pose: 'run', flip: true }) + ball(70, 220) + bubble(20, 20, 320, 'Le! Mera special YORKER!', 200, 110),
      (w, h) => BG.action(w, h, '#ff006e') + chintu(150, h - 15, 0.85, { expr: 'grin', pose: 'up' }) + bat(210, h - 210, 0.8, 50) + sfx(240, 120, 'CHAKKA!!', 54, -12),
      (w, h) => BG.park(w, h, { house: true }) + trail(60, h - 60, w - 160, 120) + ball(w - 300, 110, 16) + sfx(300, 120, 'SIXXX!', 84, -6) + caption(14, h - 60, 'Ball seedha… Sharma Uncle ke ghar!', 470),
    ]],
    ['three', [
      (w, h) => BG.park(w, h, { house: true, broken: true }) + sfx(400, 120, 'CRAASH!!', 84, 8, '#ff595e') + uncle(140, h - 10, 0.95, { expr: 'angry', pose: 'up' }) + bubble(230, 200, 300, 'KAUN HAI YEH?! Kiski ball hai?!', 170, 140, { shout: true }),
      (w, h) => BG.park(w, h) + speed(0, 40, w, h - 80, 10) + chintu(300, h - 10, 0.85, { pose: 'run', expr: 'shocked' }) + tiger(540, h - 10, 0.85, { pose: 'run', expr: 'grin' }) + bubble(20, 20, 220, 'BHAAGO!!', 290, 110, { shout: true }) + bubble(470, 20, 260, 'Pehli baar hum ek hi team mein hain!', 540, 100),
      (w, h) => BG.action(w, h, '#06d6a0') + bolt(180, h - 40, 1.1, { expr: 'wink', arms: 'zap' }) + bubble(330, 30, 380, 'Jugaad Mode: Uncle ki khidki repair… 10% complete!', 230, 200) + caption(460, h - 70, 'Agli baar: Uncle ka badla!', 280),
    ]],
  ] },
};

const HINDI = {
  1: { title: 'दिवाली की रोशनी', pages: [
    ['tri', [
      (w, h) => BG.night(w, h, true) + firework(560, 110, 70, '#ff006e') + firework(680, 70, 45, '#ffbe0b') + diyaRow(w, h, 9) + chintu(180, h - 15, 0.8, { expr: 'happy', pose: 'up' }) + caption(14, 14, 'दिवाली की रात।', 200) + bubble(300, 160, 300, 'वाह! पूरी कॉलोनी जगमगा रही है!', 220, 120),
      (w, h) => BG.night(w, h, false) + diyaRow(w, h, 4, false) + sfx(180, 200, 'खट्ट!', 90, -8, '#fff') + caption(14, h - 70, 'अचानक… बिजली चली गई!', 330),
      (w, h) => BG.night(w, h, false) + chintu(180, h - 15, 0.85, { expr: 'sad' }) + bubble(20, 20, 320, 'अरे नहीं! अब दिवाली कैसे मनाएँगे?', 190, 120),
      (w, h) => BG.night(w, h, false) + chintu(180, h - 10, 0.75, { expr: 'shocked' }) + bolt(560, h - 20, 0.9, { expr: 'happy', arms: 'up' }) + bubble(270, 30, 280, 'चिंता मत करो, चिंटू! बोल्ट है ना!', 540, 140),
    ]],
    ['big', [
      (w, h) => BG.night(w, h, false) + `<circle cx="${w / 2}" cy="${h - 180}" r="260" fill="#ffe66d" opacity=".25"/>` + bolt(w / 2, h - 60, 1.7, { expr: 'happy', arms: 'up', glow: true }) + sfx(170, 130, 'झिलमिल!', 70) + bubble(450, 30, 280, 'टॉर्च मोड: चालू! रोशनी 1000%!', 470, 230),
      (w, h) => BG.night(w, h, false) + `<circle cx="${w}" cy="${h / 2}" r="200" fill="#ffe66d" opacity=".25"/>` + tiger(180, h - 20, 0.95, { expr: 'shocked', pose: 'up' }) + bubble(20, 30, 320, 'अरे! यह रोबोट तो बल्ब की तरह चमक रहा है!', 180, 230),
      (w, h) => BG.night(w, h, false) + chintu(180, h - 20, 0.95, { expr: 'grin', pose: 'point' }) + bubble(20, 30, 320, 'चलो, सबके घर जाकर दीये जलाते हैं!', 180, 230),
    ]],
    ['tri', [
      (w, h) => BG.night(w, h, false) + bolt(110, h - 25, 0.7, { expr: 'happy', glow: true }) + chintu(330, h - 15, 0.8, { expr: 'happy', pose: 'up' }) + diya(330 - 56, h - 210, 0.9) + diya(330 + 56, h - 210, 0.9) + tiger(560, h - 15, 0.8, { expr: 'happy', pose: 'up' }) + diya(560 - 56, h - 210, 0.9) + diya(560 + 56, h - 210, 0.9) + caption(14, 14, 'बोल्ट ने रास्ता दिखाया, बच्चों ने दीये बाँटे।', 520),
      (w, h) => BG.night(w, h, false) + diyaRow(w, h, 3) + dadi(180, h - 15, 0.9, { expr: 'happy' }) + bubble(20, 20, 320, 'शाबाश बच्चो! असली रोशनी मिल-जुलकर ही होती है।', 190, 110),
      (w, h) => BG.night(w, h, false) + diyaRow(w, h, 6) + diya(110, 240, 1.6) + diya(250, 260, 1.6) + sfx(180, 120, 'जगमग!', 70, -6),
      (w, h) => BG.night(w, h, false) + diyaRow(w, h, 14) + diya(150, 200, 1.2) + diya(370, 170, 1.2) + diya(590, 200, 1.2) + caption(14, 14, 'एक-एक करके पूरी गली में दीये जल उठे।', 460),
    ]],
    ['three', [
      (w, h) => BG.night(w, h, true) + diyaRow(w, h, 12) + firework(200, 120, 80, '#06d6a0') + firework(380, 90, 55, '#ff006e') + sfx(600, 160, 'टिंग!', 80, 6) + caption(14, 14, 'और तभी… बिजली भी वापस आ गई!', 380),
      (w, h) => BG.night(w, h, true) + diyaRow(w, h, 12) + dadi(110, h - 10, 0.85, { expr: 'happy' }) + chintu(290, h - 10, 0.8, { expr: 'happy', pose: 'up' }) + tiger(460, h - 10, 0.8, { expr: 'happy', pose: 'wave' }) + bolt(640, h - 20, 0.85, { expr: 'happy', arms: 'up', glow: true }) + bubble(200, 10, 340, 'शुभ दीपावली!!', 370, 70, { shout: true }),
      (w, h) => BG.action(w, h, '#ff9f1c') + bolt(200, h - 40, 1.1, { expr: 'wink', glow: true }) + bubble(340, 30, 360, 'मेरी बैटरी 1% बची है… पर दिल 100% खुश है!', 230, 200) + caption(530, h - 70, 'समाप्त', 200),
    ]],
  ] },
};

const STORIES = {
  chintu: { name: 'Chintu & Bolt', eps: EPISODES, top: 'CHINTU', bottom: '& BOLT', bg: '#3a86ff' },
  jugaad: { name: 'Bolt Ka Jugaad (Hinglish)', eps: HINGLISH, top: 'BOLT KA', bottom: 'JUGAAD!', bg: '#80b918' },
  diwali: { name: 'दिवाली की रोशनी (हिंदी)', eps: HINDI, top: 'दिवाली की', bottom: 'रोशनी', bg: '#5a189a' },
};

function storyPage(ep, n, slug = 'chintu') {
  const st = STORIES[slug]; const e = st && st.eps[ep]; const p = e && e.pages[n - 1]; if (!p) return null;
  return page(p[0], p[1], `${st.name} · Ep.${ep} "${e.title}" · page ${n}/${e.pages.length} · an original InkVerse demo comic`);
}
function cover(slug = 'chintu') {
  const st = STORIES[slug]; if (!st) return null;
  const night = slug === 'diwali', font = 'Impact,Arial Black,Nirmala UI,Mangal,Noto Sans Devanagari,sans-serif';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><clipPath id="cc"><rect width="300" height="400"/></clipPath><g clip-path="url(#cc)">${night ? BG.night(300, 400, true) + diyaRow(300, 400, 6) : BG.action(300, 400, st.bg)}${chintu(100, 385, 0.85, { expr: 'grin', pose: 'up' })}${bolt(225, 380, 0.85, { expr: 'wink', arms: 'up', glow: true })}</g>
  <text x="150" y="62" text-anchor="middle" font-family="${font}" font-weight="900" font-size="44" fill="#ffe66d" stroke="${INK}" stroke-width="3" paint-order="stroke">${esc(st.top)}</text><text x="150" y="106" text-anchor="middle" font-family="${font}" font-weight="900" font-size="40" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke">${esc(st.bottom)}</text></svg>`;
}

function mount(app) {
  const svg = (res, out) => out ? res.type('image/svg+xml').set('Cache-Control', 'public,max-age=3600').send(out) : res.status(404).send('Not found');
  app.get('/gen/story/cover.svg', (req, res) => svg(res, cover()));
  app.get('/gen/story/:ep/:n.svg', (req, res) => svg(res, storyPage(Number(req.params.ep), Number(req.params.n))));
  app.get('/gen/s/:slug/cover.svg', (req, res) => svg(res, cover(req.params.slug)));
  app.get('/gen/s/:slug/:ep/:n.svg', (req, res) => svg(res, storyPage(Number(req.params.ep), Number(req.params.n), req.params.slug)));
}
const pagesOf = (ep, slug = 'chintu') => STORIES[slug].eps[ep].pages.map((_, i) => slug === 'chintu' ? `/gen/story/${ep}/${i + 1}.svg` : `/gen/s/${slug}/${ep}/${i + 1}.svg`);
module.exports = { mount, pagesOf, EPISODES, STORIES, storyPage, cover };
