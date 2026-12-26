// Screens for the About, Work experience and Tech stack chapters, and the page on the phone.
import { ABOUT_FILES } from './about-files';
import { drawIcon, TOOLS } from './screens.js';

const SANS = '"Inter Tight Variable", system-ui, sans-serif',
  LIGHT = '#f2f0ea',
  SOFT = '#b4b7c0',
  BLUE = '#6ea8ff';
const clamp = (x) => Math.min(1, Math.max(0, x)),
  out = (x) => 1 - (1 - clamp(x)) ** 3;
const text = (e, s, x, y, size, weight = 500, color = LIGHT, align = 'left') => {
  e.font = `${weight} ${size}px ${SANS}`;
  e.fillStyle = color;
  e.textAlign = align;
  e.fillText(s, x, y);
  e.textAlign = 'left';
};
const box = (e, x, y, w, h, r, fill, line) => {
  e.beginPath();
  e.roundRect(x, y, w, h, r);
  if (fill) {
    e.fillStyle = fill;
    e.fill();
  }
  if (line) {
    e.strokeStyle = line;
    e.lineWidth = 2;
    e.stroke();
  }
};
// k 0..1: rise into place while appearing
const rise = (e, k, draw, dy = 26) => {
  k = out(k);
  if (k <= 0) return;
  e.save();
  e.globalAlpha *= k;
  e.translate(0, (1 - k) * dy);
  draw();
  e.restore();
};
const page = (e, w, h, gx, gy) => {
  const g = e.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#10131b');
  g.addColorStop(1, '#090a0d');
  e.fillStyle = g;
  e.fillRect(0, 0, w, h);
  const r = e.createRadialGradient(gx, gy, 0, gx, gy, w * 0.5);
  r.addColorStop(0, 'rgba(110,168,255,.26)');
  r.addColorStop(1, 'rgba(110,168,255,0)');
  e.fillStyle = r;
  e.fillRect(0, 0, w, h);
};

/* ---------------- About: a code editor that types out the file you pick */
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';
const TOKENS =
  /(\/\/.*)|('[^']*'|"[^"]*")|\b(import|from|export|const|class|readonly)\b|(@\w+|\b[A-Z]\w*)|(\b\d[\d.]*\b)|(^[*|$])/g;
const TOKEN_COLORS = ['#7d8597', '#c3e88d', '#c792ea', '#82aaff', '#f78c6c', '#ffcb6b'];
// Split a line into [text, color] pieces.
const paintLine = (line) => {
  const parts = [];
  let last = 0;
  for (const m of line.matchAll(TOKENS)) {
    if (m.index > last) parts.push([line.slice(last, m.index), '#dfe3ee']);
    parts.push([m[0], TOKEN_COLORS[m.slice(1).findIndex((group) => group !== undefined)]]);
    last = m.index + m[0].length;
  }
  if (last < line.length) parts.push([line.slice(last), '#dfe3ee']);
  return parts;
};
const FILES = ABOUT_FILES.map((file) => ({
  ...file,
  painted: file.lines.map(paintLine),
  size: file.lines.join('').length,
}));
/** `typed` is when the file was opened. Without it the whole file shows at once. */
export function drawAbout(e, w, h, t, index, typed) {
  const file = FILES[index],
    s = typed === undefined ? 99 : t - typed,
    BAR = 66,
    FOOT = 46;
  page(e, w, h, 1000, 120);
  // tabs
  e.fillStyle = 'rgba(0,0,0,.35)';
  e.fillRect(0, 0, w, BAR);
  const tab = w / FILES.length;
  FILES.forEach((f, i) => {
    const on = i === index;
    if (on) {
      e.fillStyle = '#171b26';
      e.fillRect(i * tab, 0, tab, BAR);
      e.fillStyle = f.color;
      e.fillRect(i * tab, BAR - 4, tab, 4);
    }
    e.beginPath();
    e.arc(i * tab + 36, BAR / 2, 7, 0, 7);
    e.fillStyle = f.color;
    e.fill();
    e.font = `500 26px ${MONO}`;
    e.fillStyle = on ? LIGHT : SOFT;
    e.fillText(f.name, i * tab + 56, BAR / 2 + 9);
  });
  // code
  const X = 104,
    Y = BAR + 56,
    LINE = 49;
  let left = Math.floor(clamp((s - 0.25) / 3) * file.size),
    cx = X,
    cy = Y;
  e.font = `500 30px ${MONO}`;
  const cell = e.measureText('0').width;
  for (let i = 0; i < file.lines.length; i++) {
    const y = Y + i * LINE;
    e.textAlign = 'right';
    e.fillStyle = '#596175';
    e.fillText(String(i + 1), X - 34, y);
    e.textAlign = 'left';
    if (left <= 0 && i > 0) continue;
    let x = X;
    for (const [piece, color] of file.painted[i]) {
      const shown = piece.slice(0, Math.max(0, left));
      e.fillStyle = color;
      e.fillText(shown, x, y);
      x += shown.length * cell;
      left -= shown.length;
      if (shown.length < piece.length) break;
    }
    cx = x;
    cy = y;
  }
  // The cursor stops blinking once the screen stops being redrawn.
  if (s < 3.3 || s > 11 || s % 1.1 < 0.55) {
    e.fillStyle = BLUE;
    e.fillRect(cx + 3, cy - 27, 4, 36);
  }
  // status bar
  e.fillStyle = '#2563c9';
  e.fillRect(0, h - FOOT, w, FOOT);
  text(e, 'main', 36, h - 14, 24, 600);
  text(e, `${file.lines.length} lines, 0 problems`, w - 36, h - 14, 24, 500, LIGHT, 'right');
}

/* ---------------- Work experience: the two roles on a line, then what came out of them */
export function drawExperience(e, w, h, t, since) {
  const s = t - since;
  page(e, w, h, 1000, 120);
  rise(e, s / 0.6, () => {
    text(e, 'DIATOZ Solutions', 64, 118, 78, 600);
    text(e, 'Bengaluru, India', 66, 170, 34, 500, SOFT);
  });
  const y0 = 262,
    y1 = 424,
    grow = out((s - 0.4) / 1.1);
  box(e, 82, y0, 6, 200, 3, 'rgba(255,255,255,.12)');
  if (grow > 0) box(e, 82, y0, 6, 200 * grow, 3, BLUE);
  [
    [y0, 'Intern', 'Jun 2023 – Aug 2023', 0.45],
    [y1, 'Software Development Engineer', 'Sep 2023 – Present', 1.0],
  ].forEach(([y, a, b, d], i) =>
    rise(e, (s - d) / 0.6, () => {
      if (i) {
        const p = (t * 0.7) % 1;
        e.beginPath();
        e.arc(85, y, 16 + p * 20, 0, 7);
        e.fillStyle = `rgba(110,168,255,${0.35 * (1 - p)})`;
        e.fill();
      }
      e.beginPath();
      e.arc(85, y, 16, 0, 7);
      e.fillStyle = BLUE;
      e.fill();
      e.beginPath();
      e.arc(85, y, 7, 0, 7);
      e.fillStyle = '#0c0f16';
      e.fill();
      text(e, a, 138, y + 6, 48, 600);
      text(e, b, 138, y + 54, 35, 500, BLUE);
    }),
  );
  [
    [25, '+', 'UI components'],
    [10000, '+', 'records, kept fast'],
    [15, '+', 'modules'],
  ].forEach(([n, u, b], i) =>
    rise(e, (s - 1.3 - i * 0.14) / 0.6, () => {
      const cw = [350, 416, 350][i],
        x = [64, 432, 866][i];
      box(e, x, 536, cw, 206, 28, 'rgba(255,255,255,.06)', 'rgba(255,255,255,.10)');
      text(
        e,
        Math.round(n * out((s - 1.3 - i * 0.14) / 1.4)).toLocaleString('en-US') + u,
        x + 32,
        640,
        78,
        600,
      );
      text(e, b, x + 32, 698, 34, 500, SOFT);
    }),
  );
}

/* ---------------- Phone: one website, shown at every screen size, with a line about it */
const SIZES = [
  ['Desktop', 440, 290],
  ['Tablet', 236, 312],
  ['Phone', 158, 312],
];
const site = (e, x, y, w, h) => {
  // a small web page that rearranges itself to the width it is given
  e.save();
  e.beginPath();
  e.roundRect(x, y, w, h, 16);
  e.clip();
  e.fillStyle = '#f4f2ec';
  e.fillRect(x, y, w, h);
  const m = 14,
    n = w > 340 ? 3 : w > 200 ? 2 : 1,
    dark = '#15171c';
  box(e, x + m, y + 14, 46, 10, 5, dark);
  if (n > 1)
    for (let i = 0; i < 3; i++) box(e, x + w - m - 24 - i * 34, y + 15, 24, 7, 4, '#a9a69c');
  else for (let i = 0; i < 3; i++) box(e, x + w - m - 20, y + 12 + i * 6, 20, 3, 1.5, dark);
  const hero = h * 0.36;
  const g = e.createLinearGradient(x, y, x + w, y + hero);
  g.addColorStop(0, '#2b5fd0');
  g.addColorStop(1, '#6ea8ff');
  box(e, x + m, y + 38, w - 2 * m, hero, 12, g);
  box(e, x + m + 14, y + 56, Math.min(w * 0.5, 170), 13, 6, '#fff');
  box(e, x + m + 14, y + 77, Math.min(w * 0.36, 118), 13, 6, '#fff');
  box(e, x + m + 14, y + 102, 56, 18, 9, dark);
  const top = y + 38 + hero + 12,
    cw = (w - 2 * m - (n - 1) * 10) / n,
    rows = n === 1 ? 2 : 1,
    ch = (y + h - m - top - (rows - 1) * 10) / rows;
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < n; i++) {
      const cx = x + m + i * (cw + 10),
        cy = top + r * (ch + 10);
      box(e, cx, cy, cw, ch, 10, '#fff', '#dcd8cc');
      box(
        e,
        cx + 10,
        cy + 10,
        cw - 20,
        ch * 0.4,
        6,
        ['#ffd9ae', '#bfe6d2', '#cfd8ff'][(i + r) % 3],
      );
      box(e, cx + 10, cy + ch * 0.4 + 20, cw * 0.55, 7, 3, '#8d8a80');
    }
  e.restore();
};
export function drawPhonePage(e, w, h, t, still) {
  page(e, w, h, w * 0.5, 520);
  text(e, '9:41', 52, 56, 30, 600);
  for (let i = 0; i < 4; i++) box(e, w - 160 + i * 10, 44 - i * 5, 7, 8 + i * 5, 2, LIGHT);
  box(e, w - 96, 32, 50, 24, 7, null, LIGHT);
  box(e, w - 91, 37, 34, 14, 3, LIGHT);
  box(e, w / 2 - 92, 20, 184, 54, 27, '#000');
  text(e, 'One website,', 44, 180, 70, 600);
  text(e, 'every screen', 44, 256, 70, 600, BLUE);
  const u = still ? 0 : t / 2.4,
    a = Math.floor(u) % 3,
    b = (a + 1) % 3,
    q = clamp(((u % 1) - 0.72) / 0.28),
    k = q * q * (3 - 2 * q),
    A = SIZES[a],
    B = SIZES[b];
  const sw = A[1] + (B[1] - A[1]) * k,
    sh = A[2] + (B[2] - A[2]) * k,
    cx = w / 2,
    cy = 498,
    f = 12;
  box(
    e,
    cx - sw / 2 - f,
    cy - sh / 2 - f,
    sw + 2 * f,
    sh + 2 * f,
    26,
    '#05060a',
    'rgba(255,255,255,.28)',
  );
  site(e, cx - sw / 2, cy - sh / 2, sw, sh);
  const on = k > 0.5 ? b : a;
  SIZES.forEach(([n], i) => {
    const x = 40 + i * 156;
    box(e, x, 704, 148, 58, 29, i === on ? BLUE : 'rgba(255,255,255,.08)');
    text(e, n, x + 74, 743, 30, 600, i === on ? '#08101e' : SOFT, 'center');
  });
  ['I design and build', 'layouts that adapt to', 'desktop, tablet', 'and phone.'].forEach((l, i) =>
    text(e, l, 44, 844 + i * 60, 48, 500, '#e4e2dc'),
  );
  box(e, w / 2 - 100, h - 26, 200, 9, 5, 'rgba(242,240,234,.85)');
}

/* ---------------- Tech stack: big icons that grow under the pointer while the rest make room */
export const USED = {
  Angular:
    'My main framework at DIATOZ: enterprise web and hybrid apps with 25+ reusable components.',
  TypeScript: 'Interfaces, generics and type safety across my Angular and React apps.',
  React: 'The Agri tablet and handheld apps, with shared state in the Context API.',
  JavaScript: 'ES6+ with Promises and async/await, used in AIMS Manager and EPS.',
  HTML5: 'Page structure for the AIMS Manager and EPS screens.',
  SCSS: 'Responsive styling with Flexbox and CSS Grid in AIMS Manager and EPS.',
  RxJS: 'Real-time updates in AIMS Manager, plus caching and debouncing to cut repeat API calls.',
  NgRx: 'Application state with Store, Effects and Selectors.',
  Ionic: 'Hybrid mobile apps, together with Capacitor and Cordova.',
  Bootstrap: 'Responsive interfaces, alongside Angular Material and PrimeNG.',
  'Node.js': 'Basic backend work: the upload APIs I designed for SnapCompare, with Express.',
  Git: 'Version control and code reviews with GitHub in an Agile team.',
};
const COLS = 4,
  ICON = 158,
  cell = (i) => [40 + 150 + (i % COLS) * 300, 176 + ((i / COLS) | 0) * 240]; // centre of each icon, on a 1280 x 830 screen
const scale = TOOLS.map(() => 1);
export const toolAt = (x, y) => {
  for (let i = 0; i < TOOLS.length; i++) {
    const [cx, cy] = cell(i);
    if (Math.abs(x - cx) < 128 && y > cy - 100 && y < cy + 136) return i;
  }
  return -1;
};
export const toolTop = (i) => {
  const [x, y] = cell(i);
  return [x, y - (ICON / 2) * scale[i]];
};
export const toolInfo = (i) => [TOOLS[i].name, USED[TOOLS[i].name]];
export function drawTools(e, w, h, t, since, hover, dt) {
  const g = e.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1b2a4a');
  g.addColorStop(0.55, '#3a2f5c');
  g.addColorStop(1, '#c0705a');
  e.fillStyle = g;
  e.fillRect(0, 0, w, h);
  box(e, 24, 50, w - 48, h - 72, 30, 'rgba(24,24,31,.66)', 'rgba(255,255,255,.12)');
  const order = TOOLS.map((_, i) => i);
  if (hover >= 0) order.push(...order.splice(hover, 1)); // the big one is painted last
  for (const i of order) {
    const k = out((t - since - i * 0.06) / 0.5),
      [cx, cy] = cell(i),
      to = hover < 0 ? 1 : i === hover ? 1.24 : 0.84;
    scale[i] += (to - scale[i]) * (1 - Math.exp(-dt * 11));
    if (k <= 0) continue;
    const z = ICON * scale[i];
    e.save();
    e.globalAlpha = k * (hover >= 0 && i !== hover ? 0.72 : 1);
    e.translate(0, (1 - k) * 34);
    drawIcon(e, i, cx - z / 2, cy - z / 2, z);
    text(
      e,
      TOOLS[i].name,
      cx,
      cy + (ICON / 2) * Math.max(1, scale[i]) + 40,
      i === hover ? 36 : 32,
      i === hover ? 600 : 500,
      LIGHT,
      'center',
    );
    e.restore();
  }
}
