// Paper-cut plates drawn as layered SVG. Runs at build time; the output is static markup.

type Pt = [number, number];

export interface PaperLayer {
  c: string;
  s?: string;
}

export interface PaperScene {
  w: number;
  h: number;
  note: string;
  layers: PaperLayer[];
}

const TAU = Math.PI * 2;
let BB = { w: 300, h: 400, x0: -18, x1: 318, y0: -24, y1: 424 };
const sb = (w: number, h: number) => { BB = { w, h, x0: -0.06 * w, x1: 1.06 * w, y0: -0.06 * h, y1: 1.06 * h }; };
const F = (n: number) => Math.round(n * 10) / 10;
const P = (pts: Pt[]) => pts.map((p) => `${F(p[0])} ${F(p[1])}`).join(' L');
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Seg = [Pt, Pt, Pt, Pt];
function bez(pts: Pt[], closed: boolean): Seg[] {
  const n = pts.length;
  const g = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs: Seg[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    segs.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
  }
  return segs;
}
function curveD(pts: Pt[], closed = false) {
  const s = bez(pts, closed);
  return `M${F(s[0][0][0])} ${F(s[0][0][1])}` + s.map((q) => ` C${F(q[1][0])} ${F(q[1][1])} ${F(q[2][0])} ${F(q[2][1])} ${F(q[3][0])} ${F(q[3][1])}`).join('') + (closed ? ' Z' : '');
}
function yAt(pts: Pt[], x: number) {
  const d: Pt[] = [];
  for (const [a, b, c, e] of bez(pts, false)) {
    for (let i = 0; i < 16; i++) {
      const t = i / 16, u = 1 - t;
      d.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1]]);
    }
  }
  d.push(pts[pts.length - 1]);
  for (let i = 1; i < d.length; i++) {
    if (d[i][0] >= x) { const [xa, ya] = d[i - 1], [xb, yb] = d[i]; return ya + ((yb - ya) * (x - xa)) / (xb - xa || 1); }
  }
  return d[d.length - 1][1];
}
const hp = (y: number, amp: number, n: number, seed: number, x0 = BB.x0, x1 = BB.x1) => {
  const r = rng(seed), pts: Pt[] = [];
  for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y + (r() * 2 - 1) * amp]);
  return pts;
};
const fillDown = (pts: Pt[]) => `<path d="${curveD(pts)} L${F(pts[pts.length - 1][0])} ${F(BB.y1)} L${F(pts[0][0])} ${F(BB.y1)} Z"/>`;
const hills = (y: number, amp: number, n: number, seed: number) => fillDown(hp(y, amp, n, seed));
const land = (pts: Pt[]) => `<path d="M${F(pts[0][0])} ${F(BB.y1)} L${P(pts)} L${F(pts[pts.length - 1][0])} ${F(BB.y1)} Z"/>`;
const poly = (pts: Pt[]) => `<path d="M${P(pts)} Z"/>`;
const circ = (x: number, y: number, r: number) => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}"/>`;
const rect = (x: number, y: number, w: number, h: number, rx = 0) => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}"${rx ? ` rx="${F(rx)}"` : ''}/>`;
const ell = (x: number, y: number, rx: number, ry: number, rot = 0) => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" transform="rotate(${F(rot)} ${F(x)} ${F(y)})"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, w: number) => `<line x1="${F(x1)}" y1="${F(y1)}" x2="${F(x2)}" y2="${F(y2)}" stroke-width="${w}"/>`;
const pline = (pts: Pt[], w: number, extra = '') => `<polyline points="${pts.map((p) => `${F(p[0])},${F(p[1])}`).join(' ')}" fill="none" stroke-width="${w}"${extra}/>`;
const strokeD = (d: string, w: number, extra = '') => `<path d="${d}" fill="none" stroke-width="${w}"${extra}/>`;
function sea(y: number, amp: number, waves: number, ph = 0) {
  const pts: Pt[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([BB.x0 + (BB.x1 - BB.x0) * t, y + Math.sin(t * waves * TAU + ph) * amp]); }
  return fillDown(pts);
}
function scallops(y: number, r: number, ph = 0) {
  let x = BB.x0 - ph;
  const sx = x;
  let d = `M${F(x)} ${F(y)}`;
  while (x < BB.x1) { d += ` A${r} ${F(r * 0.8)} 0 0 1 ${F(x + 2 * r)} ${F(y)}`; x += 2 * r; }
  return `<path d="${d} L${F(x)} ${F(BB.y1)} L${F(sx)} ${F(BB.y1)} Z"/>`;
}
function crests(y: number, r: number, ph = 0, w = 2.4) {
  let x = BB.x0 - ph, d = '';
  while (x < BB.x1) { d += `M${F(x + r * 0.3)} ${F(y - r * 0.45)} A${r} ${F(r * 0.8)} 0 0 1 ${F(x + r * 1.5)} ${F(y - r * 0.62)} `; x += 2 * r; }
  return strokeD(d, w);
}
function rays(cx: number, cy: number, n: number, R: number, frac = 0.5, rot = 0) {
  let d = '';
  for (let k = 0; k < n; k++) {
    const a = rot + (k * TAU) / n, w = (Math.PI / n) * frac;
    d += `M${F(cx)} ${F(cy)} L${F(cx + R * Math.cos(a - w))} ${F(cy + R * Math.sin(a - w))} L${F(cx + R * Math.cos(a + w))} ${F(cy + R * Math.sin(a + w))} Z`;
  }
  return `<path d="${d}"/>`;
}
function stars(n: number, x0: number, y0: number, x1: number, y1: number, seed: number, s0 = 1.5, s1 = 4.5) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), s = s0 + r() * (s1 - s0), k = s * 0.16;
    d += `M${F(x)} ${F(y - s)} Q${F(x + k)} ${F(y - k)} ${F(x + s)} ${F(y)} Q${F(x + k)} ${F(y + k)} ${F(x)} ${F(y + s)} Q${F(x - k)} ${F(y + k)} ${F(x - s)} ${F(y)} Q${F(x - k)} ${F(y - k)} ${F(x)} ${F(y - s)} Z`;
  }
  return `<path d="${d}"/>`;
}
const cloud = (cx: number, cy: number, s: number) =>
  circ(cx - 1.15 * s, cy + 0.15 * s, 0.5 * s) + circ(cx - 0.45 * s, cy - 0.25 * s, 0.72 * s) + circ(cx + 0.4 * s, cy - 0.1 * s, 0.62 * s) + circ(cx + 1.1 * s, cy + 0.2 * s, 0.42 * s) + rect(cx - 1.6 * s, cy + 0.05 * s, 3.1 * s, 0.6 * s, 0.3 * s);
function crescent(cx: number, cy: number, r: number, dx: number, dy: number) {
  const d = Math.hypot(dx, dy), base = Math.atan2(dy, dx), half = Math.acos(d / (2 * r)), pts: Pt[] = [], N = 40;
  for (let i = 0; i <= N; i++) { const t = base + half + ((TAU - 2 * half) * i) / N; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  for (let i = 1; i < N; i++) { const t = base + Math.PI + half - (2 * half * i) / N; pts.push([cx + dx + r * Math.cos(t), cy + dy + r * Math.sin(t)]); }
  return poly(pts);
}
function pine(x: number, y: number, h: number) {
  const w = h * 0.62;
  return poly([[x, y - h], [x + 0.3 * w, y - 0.62 * h], [x + 0.16 * w, y - 0.62 * h], [x + 0.42 * w, y - 0.3 * h], [x + 0.24 * w, y - 0.3 * h], [x + 0.5 * w, y - 0.06 * h], [x + 0.06 * w, y - 0.06 * h], [x + 0.06 * w, y], [x - 0.06 * w, y], [x - 0.06 * w, y - 0.06 * h], [x - 0.5 * w, y - 0.06 * h], [x - 0.24 * w, y - 0.3 * h], [x - 0.42 * w, y - 0.3 * h], [x - 0.16 * w, y - 0.62 * h], [x - 0.3 * w, y - 0.62 * h]]);
}
const tree = (x: number, y: number, h: number) => rect(x - h * 0.04, y - h * 0.48, h * 0.08, h * 0.5) + circ(x, y - h * 0.66, h * 0.28) + circ(x - h * 0.17, y - h * 0.52, h * 0.2) + circ(x + h * 0.18, y - h * 0.54, h * 0.19);
function deadTree(x: number, y: number, h: number, seed: number) {
  const r = rng(seed);
  let out = poly([[x - h * 0.07, y + 4], [x - h * 0.035, y - h * 0.1], [x + h * 0.035, y - h * 0.1], [x + h * 0.08, y + 4]]);
  const br = (x1: number, y1: number, ang: number, len: number, w: number, depth: number) => {
    const x2 = x1 + Math.cos(ang) * len, y2 = y1 + Math.sin(ang) * len;
    out += line(x1, y1, x2, y2, F(w));
    if (depth === 0) return;
    const n = depth > 3 ? 2 : r() < 0.45 ? 3 : 2;
    for (let i = 0; i < n; i++) br(x2, y2, ang + (i - (n - 1) / 2) * 0.62 + (r() - 0.5) * 0.5, len * (0.66 + r() * 0.14), w * 0.64, depth - 1);
  };
  br(x, y, -Math.PI / 2, h * 0.36, h * 0.065, 5);
  return out;
}
function walker(x: number, y: number, h: number, stick = true) {
  return circ(x + h * 0.04, y - h * 0.9, h * 0.09) + line(x + h * 0.02, y - h * 0.77, x - h * 0.01, y - h * 0.47, F(h * 0.15))
    + pline([[x - h * 0.01, y - h * 0.47], [x + h * 0.07, y - h * 0.25], [x + h * 0.15, y - h * 0.02]], F(h * 0.1))
    + pline([[x - h * 0.01, y - h * 0.47], [x - h * 0.05, y - h * 0.24], [x - h * 0.13, y - h * 0.03]], F(h * 0.1))
    + pline([[x + h * 0.03, y - h * 0.73], [x + h * 0.1, y - h * 0.6], [x + h * 0.18, y - h * 0.56]], F(h * 0.08))
    + (stick ? line(x + h * 0.19, y - h * 0.62, x + h * 0.27, y, F(h * 0.035)) : '');
}
const pack = (x: number, y: number, h: number) => rect(x - h * 0.19, y - h * 0.82, h * 0.17, h * 0.3, h * 0.05);
function leaper(x: number, y: number, h: number) {
  return circ(x + h * 0.2, y - h * 0.84, h * 0.09) + line(x + h * 0.13, y - h * 0.72, x - h * 0.04, y - h * 0.44, F(h * 0.15))
    + pline([[x - h * 0.04, y - h * 0.44], [x + h * 0.16, y - h * 0.34], [x + h * 0.12, y - h * 0.1]], F(h * 0.1))
    + pline([[x - h * 0.04, y - h * 0.44], [x - h * 0.26, y - h * 0.3], [x - h * 0.44, y - h * 0.38]], F(h * 0.1))
    + pline([[x + h * 0.1, y - h * 0.68], [x + h * 0.24, y - h * 0.76], [x + h * 0.36, y - h * 0.84]], F(h * 0.08))
    + pline([[x + h * 0.08, y - h * 0.67], [x - h * 0.06, y - h * 0.74], [x - h * 0.18, y - h * 0.86]], F(h * 0.08));
}
const gull = (x: number, y: number, s: number) =>
  `<path d="M${F(x - s)} ${F(y)} Q${F(x - s * 0.5)} ${F(y - s * 0.55)} ${F(x)} ${F(y)} Q${F(x + s * 0.5)} ${F(y - s * 0.55)} ${F(x + s)} ${F(y)} Q${F(x + s * 0.5)} ${F(y - s * 0.28)} ${F(x)} ${F(y + s * 0.14)} Q${F(x - s * 0.5)} ${F(y - s * 0.28)} ${F(x - s)} ${F(y)} Z"/>`;
function bird(x: number, y: number, s: number) {
  return ell(x, y, s * 0.55, s * 0.26, -14) + circ(x + s * 0.48, y - s * 0.2, s * 0.2)
    + poly([[x + s * 0.64, y - s * 0.27], [x + s * 0.9, y - s * 0.2], [x + s * 0.64, y - s * 0.12]])
    + `<path d="M${F(x - s * 0.12)} ${F(y - s * 0.08)} Q${F(x - s * 0.22)} ${F(y - s * 0.95)} ${F(x - s * 0.8)} ${F(y - s * 1.08)} Q${F(x - s * 0.36)} ${F(y - s * 0.55)} ${F(x + s * 0.26)} ${F(y - s * 0.04)} Z"/>`
    + poly([[x - s * 0.48, y + s * 0.02], [x - s * 1.02, y - s * 0.1], [x - s * 0.96, y + s * 0.2]]);
}
function ribbon(p0: Pt, p1: Pt, p2: Pt, p3: Pt, w0: number, w1: number, steps = 28) {
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
    const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
    const m = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2;
    L.push([x - (dy / m) * w, y + (dx / m) * w]);
    R.unshift([x + (dy / m) * w, y - (dx / m) * w]);
  }
  return poly(L.concat(R));
}
function blob(cx: number, cy: number, r: number, seed: number) {
  const g = rng(seed), a = g() * TAU, b = g() * TAU, c = g() * TAU, pts: Pt[] = [];
  for (let i = 0; i < 30; i++) {
    const t = (i / 30) * TAU, rr = r * (1 + 0.13 * Math.sin(2 * t + a) + 0.07 * Math.sin(3 * t + b) + 0.04 * Math.sin(5 * t + c));
    pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]);
  }
  return `<path d="${curveD(pts, true)}"/>`;
}
const flag = (x: number, y: number) => line(x, y, x, y - 24, 2) + poly([[x + 1, y - 24], [x + 19, y - 19], [x + 1, y - 13]]);
function grass(pts: Pt[], x0: number, x1: number, n: number, seed: number, h = 10) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = yAt(pts, x) + 2, hh = h * (0.6 + r() * 0.7), lean = (r() - 0.5) * 6;
    d += `M${F(x - 1.6)} ${F(y)} Q${F(x + lean * 0.4)} ${F(y - hh * 0.6)} ${F(x + lean)} ${F(y - hh)} Q${F(x + lean * 0.3)} ${F(y - hh * 0.5)} ${F(x + 1.6)} ${F(y)} Z`;
  }
  return `<path d="${d}"/>`;
}

const S = (w: number, h: number, layers: PaperLayer[], note: string): PaperScene => ({ w, h, note, layers });

const SCENES: Record<string, () => PaperScene> = {
  '1am-thoughts-creativity': () => {
    sb(300, 400);
    const hill = hp(330, 8, 5, 11), hx = 160, hy = yAt(hill, hx) + 6;
    return S(300, 400, [
      { c: '#1a2044' }, { c: '#e8dcb4', s: stars(30, 0, 0, 300, 220, 3, 1.4, 4.4) }, { c: '#f2cf73', s: crescent(205, 92, 34, -15, -9) },
      { c: '#2a3468', s: hills(245, 16, 5, 21) }, { c: '#38457f', s: hills(285, 18, 4, 22) },
      { c: '#131838', s: fillDown(hill) + rect(hx - 32, hy - 48, 64, 52) + poly([[hx - 40, hy - 46], [hx, hy - 82], [hx + 40, hy - 46]]) + rect(hx + 14, hy - 84, 10, 24) },
      { c: '#f6b44e', s: rect(hx - 20, hy - 36, 17, 19) + poly([[hx - 20, hy - 17], [hx - 3, hy - 17], [hx + 10, hy + 30], [hx - 44, hy + 30]]) },
      { c: '#0b0f26', s: circ(hx - 11.5, hy - 26, 3.3) + rect(hx - 17, hy - 22, 11, 6, 2) + hills(374, 7, 7, 23) + grass(hp(374, 7, 7, 23), 0, 300, 26, 5, 12) },
    ], 'A lit window, one in the morning');
  },
  'I-bet-on-edtech': () => {
    sb(300, 400);
    const base = 338;
    let a = '', b = '', pg = '';
    for (let i = 0; i < 5; i++) {
      const x = 34 + i * 46;
      for (let j = 0; j <= i; j++) {
        const y = base - (j + 1) * 24, off = ((i + j) % 2) * 3 - 1.5;
        const bk = rect(x + off, y + 1, 40, 11, 1.5) + rect(x - off, y + 13, 40, 10, 1.5);
        if ((i + j) % 2) a += bk; else b += bk;
        pg += rect(x + off + 33, y + 3.5, 5, 6) + rect(x - off + 33, y + 15, 5, 5.5);
      }
    }
    return S(300, 400, [
      { c: '#f5d3b3' }, { c: '#f9e3c9', s: rays(150, 250, 18, 420, 0.45) }, { c: '#f0a23c', s: circ(150, 250, 58) },
      { c: '#8fa6c3', s: hills(270, 12, 4, 31) }, { c: '#1f2d46', s: hills(338, 3, 3, 32) },
      { c: '#e4664f', s: a }, { c: '#2f5f9e', s: b }, { c: '#f3e9d6', s: pg }, { c: '#1a2438', s: walker(258, base - 120, 30) },
    ], 'A staircase of books into the sun');
  },
  'being-remembered-after-death': () => {
    sb(300, 400);
    const hill = hp(300, 12, 4, 42), ox = 185, oy = yAt(hill, ox) + 4;
    return S(300, 400, [
      { c: '#252a42' }, { c: '#ebe4d2', s: stars(42, 0, 0, 300, 250, 5, 1.2, 4) },
      { c: '#a9b7cc', s: circ(96, 98, 7) + poly([[91, 93], [250, 22], [101, 103]]) + poly([[96, 92], [205, 30], [98, 98]]) },
      { c: '#363c5c', s: hills(250, 18, 5, 41) }, { c: '#4e5479', s: fillDown(hill) },
      { c: '#d9d2c0', s: rect(ox - 20, oy - 12, 40, 14) + poly([[ox - 13, oy - 12], [ox - 9, oy - 128], [ox + 9, oy - 128], [ox + 13, oy - 12]]) + poly([[ox - 9, oy - 128], [ox, oy - 144], [ox + 9, oy - 128]]) },
      { c: '#181b2d', s: hills(368, 9, 6, 43) + grass(hp(368, 9, 6, 43), 0, 300, 22, 8, 11) },
    ], 'An obelisk under a comet');
  },
  'choose-the-right-boat': () => {
    sb(300, 400);
    const bx = 150, by = 266;
    return S(300, 400, [
      { c: '#d6e7e9' }, { c: '#f3c467', s: circ(222, 105, 34) }, { c: '#f8f4ea', s: cloud(78, 92, 26) + cloud(246, 160, 16) },
      { c: '#80b0bd', s: sea(232, 3, 3, 0) }, { c: '#4f879d', s: sea(262, 6, 2.5, 1) },
      { c: '#2b2421', s: poly([[bx - 42, by], [bx + 42, by], [bx + 30, by + 17], [bx - 31, by + 17]]) + line(bx, by, bx, by - 98, 2.6) + gull(88, 150, 9) + gull(112, 138, 7) },
      { c: '#fbf6ea', s: poly([[bx + 3, by - 94], [bx + 3, by - 6], [bx + 50, by - 6]]) + poly([[bx - 3, by - 86], [bx - 3, by - 8], [bx - 36, by - 8]]) },
      { c: '#26536e', s: scallops(300, 16, 6) }, { c: '#e9f1ee', s: crests(300, 16, 6) },
      { c: '#1b3d55', s: scallops(345, 22, 12) },
    ], 'A small boat on a choppy sea');
  },
  'edtech-startups': () => {
    sb(300, 400);
    const rx = 210, ry = 150;
    return S(300, 400, [
      { c: '#1d2947' }, { c: '#e6dfcc', s: stars(30, 0, 0, 300, 240, 51, 1.2, 3.6) }, { c: '#2e3f63', s: hills(268, 14, 4, 52) },
      { c: '#c4573f', s: '<path fill-rule="evenodd" d="M40 252 L130 252 L130 345 L40 345 Z M78 300 L92 300 L92 334 L78 334 Z M52 264 L66 264 L66 278 L52 278 Z M104 264 L118 264 L118 278 L104 278 Z"/>' + poly([[32, 254], [85, 214], [138, 254]]) + rect(76, 192, 18, 26) + poly([[72, 194], [85, 178], [98, 194]]) },
      { c: '#d6cebf', s: cloud(rx, 272, 24) + cloud(rx - 46, 292, 18) + cloud(rx + 44, 288, 20) },
      { c: '#efe8da', s: `<path fill-rule="evenodd" d="M${rx} ${ry - 64} C${rx + 18} ${ry - 42} ${rx + 18} ${ry + 12} ${rx + 13} ${ry + 34} L${rx - 13} ${ry + 34} C${rx - 18} ${ry + 12} ${rx - 18} ${ry - 42} ${rx} ${ry - 64} Z M${rx + 7} ${ry - 18} A7 7 0 1 0 ${rx - 7} ${ry - 18} A7 7 0 1 0 ${rx + 7} ${ry - 18} Z"/>` },
      { c: '#e5614b', s: poly([[rx - 13, ry + 6], [rx - 28, ry + 38], [rx - 12, ry + 34]]) + poly([[rx + 13, ry + 6], [rx + 28, ry + 38], [rx + 12, ry + 34]]) + `<path d="M${rx - 9} ${ry + 36} Q${rx} ${ry + 86} ${rx + 9} ${ry + 36} Z"/>` + circ(rx, ry - 18, 4.5) },
      { c: '#f3eee4', s: cloud(rx - 20, 318, 26) + cloud(rx + 40, 326, 22) },
      { c: '#213830', s: hills(342, 6, 5, 53) },
    ], 'A rocket leaving a schoolhouse');
  },
  'educational-system-startup': () => {
    sb(300, 400);
    let rows = '';
    for (let k = -9; k <= 9; k++) rows += poly([[150 + k * 1.6, 246], [150 + k * 1.6 + 0.9, 246], [150 + k * 46 + 8, 425], [150 + k * 46 - 8, 425]]);
    const soil = hp(360, 9, 4, 62), sx = 196, sy = yAt(soil, sx) + 2, wy = yAt(soil, 120);
    return S(300, 400, [
      { c: '#ecdcb2' }, { c: '#e2923c', s: circ(78, 150, 40) }, { c: '#c9a957', s: hills(228, 6, 4, 61) },
      { c: '#7e3d2d', s: '<path fill-rule="evenodd" d="M200 206 L250 206 L250 250 L200 250 Z M218 222 L232 222 L232 250 L218 250 Z"/>' + poly([[195, 208], [204, 190], [225, 180], [246, 190], [255, 208]]) + rect(256, 182, 16, 66) + circ(264, 183, 8) },
      { c: '#b8933f', s: land([[BB.x0, 246], [BB.x1, 246]]) }, { c: '#8c6c2c', s: rows },
      { c: '#4c3a27', s: fillDown(soil) + strokeD(`M120 ${F(wy + 2)} C122 ${F(wy - 30)} 132 ${F(wy - 40)} 146 ${F(wy - 26)}`, 3) + ell(147, wy - 21, 7, 2.6, 70) },
      { c: '#6fa04b', s: line(sx, sy, sx, sy - 18, 2.4) + ell(sx - 7, sy - 18, 8, 3.6, -30) + ell(sx + 7, sy - 22, 8, 3.6, 30) },
    ], 'A field of crops planted wrong');
  },
  'how-ill-win-over-the-next-100-years': () => {
    sb(300, 400);
    return S(300, 400, [
      { c: '#f5e3c6' }, { c: '#f9edd9', s: rays(150, 150, 22, 420, 0.5) }, { c: '#eaa13b', s: circ(150, 150, 54) },
      { c: '#8a9bb1', s: land([[BB.x0, 215], [40, 185], [85, 205], [140, 135], [175, 175], [215, 150], [260, 195], [BB.x1, 180]]) },
      { c: '#e5604d', s: flag(140, 137) },
      { c: '#5a6f8b', s: hills(252, 12, 4, 72) }, { c: '#f6ead5', s: ribbon([150, 330], [140, 300], [175, 280], [165, 250], 9, 2) },
      { c: '#33455f', s: hills(312, 10, 4, 73) }, { c: '#f6ead5', s: ribbon([175, 430], [80, 400], [210, 350], [152, 312], 70, 8) },
    ], 'A long road to a far summit');
  },
  juststart: () => {
    sb(300, 400);
    const near = hp(352, 7, 5, 82), fx = 92, fy = yAt(near, fx) + 2;
    return S(300, 400, [
      { c: '#dfe7ee' }, { c: '#f7f2e4', s: circ(66, 96, 28) },
      { c: '#3d4b61', s: land([[BB.x0, 330], [30, 280], [95, 170], [130, 190], [175, 62], [230, 170], [262, 150], [BB.x1, 250]]) },
      { c: '#f6f5f0', s: poly([[175, 62], [198, 108], [188, 101], [180, 114], [171, 103], [163, 113], [159, 108]]) },
      { c: '#6e806b', s: hills(305, 12, 4, 81) }, { c: '#2d3a2e', s: fillDown(near) },
      { c: '#151515', s: walker(fx, fy, 24) }, { c: '#e5604d', s: pack(fx, fy, 24) },
    ], 'A small figure at the foot of a big mountain');
  },
  'missionary-vs-mercenary': () => {
    sb(300, 400);
    const tx = 235, tb = 232, th = 105, tw = (y: number) => 11 + (7 * (y - (tb - th))) / th;
    const band = (y0: number, y1: number) => poly([[tx - tw(y0), y0], [tx + tw(y0), y0], [tx + tw(y1), y1], [tx - tw(y1), y1]]);
    return S(300, 400, [
      { c: '#394a5e' }, { c: '#495c73', s: cloud(70, 70, 30) + cloud(240, 48, 22) + cloud(176, 108, 16) },
      { c: '#f2e2a6', s: poly([[tx, 116], [-20, 38], [-20, 176], [tx, 124]]) },
      { c: '#55728a', s: sea(255, 3, 3, 0.5) },
      { c: '#1d2128', s: poly([[150, 425], [160, 300], [176, 262], [192, 236], [BB.x1, 228], [BB.x1, 425]]) + poly([[34, 252], [74, 252], [69, 258], [39, 258]]) + line(54, 252, 54, 226, 1.4) + poly([[55, 228], [55, 250], [68, 250]]) },
      { c: '#ece5d8', s: band(tb - th, tb + 2) + rect(tx - 9, tb - th - 14, 18, 14) },
      { c: '#c4513d', s: band(150, 165) + band(186, 201) + band(218, tb + 2) + poly([[tx - 13, tb - th - 14], [tx, tb - th - 28], [tx + 13, tb - th - 14]]) },
      { c: '#2e4a62', s: scallops(318, 15, 4) }, { c: '#dde6e9', s: crests(318, 15, 4) }, { c: '#223a4f', s: scallops(352, 20, 10) },
    ], 'A lighthouse keeping its light on');
  },
  'reflections-on-uncertainty': () => {
    sb(300, 400);
    const r = rng(101);
    let pines = '';
    for (let x = -10; x < 315; x += 13) pines += pine(x, 224, 30 + r() * 26);
    const band = (y: number, a: number, s: number) => { const t = hp(y, a, 4, s), b = hp(y + 16, a, 4, s + 1).reverse(); return `<path d="${curveD(t)} L${P(b)} Z"/>`; };
    let leaves = '';
    const lr = rng(7);
    for (let i = 0; i < 16; i++) leaves += ell(20 + lr() * 260, 40 + lr() * 300, 5, 2.4, lr() * 180);
    return S(300, 400, [
      { c: '#dcd6ca' }, { c: '#bcae98', s: pines + hills(222, 3, 4, 108) }, { c: '#e8e3d9', s: band(208, 5, 109) },
      { c: '#9b7c5c', s: tree(40, 272, 60) + tree(120, 268, 52) + tree(205, 270, 58) + tree(280, 272, 50) + hills(270, 5, 4, 102) },
      { c: '#e8e3d9', s: band(256, 6, 111) },
      { c: '#c8733a', s: tree(28, 312, 84) + tree(262, 310, 92) + hills(308, 7, 4, 103) },
      { c: '#5a3f2b', s: hills(332, 6, 4, 104) },
      { c: '#efe7d8', s: ribbon([150, 430], [150, 400], [152, 380], [150, 362], 46, 22) + ribbon([150, 366], [120, 356], [92, 344], [62, 336], 20, 3) + ribbon([150, 366], [185, 354], [214, 344], [240, 336], 20, 3) },
      { c: '#d9873d', s: leaves },
    ], 'A path that forks into fog');
  },
  'the-joy-of-learning': () => {
    sb(300, 400);
    let bs = '';
    for (let i = 0; i < 7; i++) { const t = i / 6; bs += gull(150 + t * 95 + Math.sin(t * 5) * 14, 290 - t * 225, 5 + t * 11); }
    return S(300, 400, [
      { c: '#cbe6db' }, { c: '#f6d26b', s: circ(220, 96, 32) }, { c: '#8fc4b0', s: hills(268, 14, 4, 111) }, { c: '#5f9d89', s: hills(310, 12, 4, 112) },
      { c: '#2f6c66', s: poly([[150, 334], [58, 314], [50, 356], [150, 376]]) + poly([[150, 334], [242, 314], [250, 356], [150, 376]]) },
      { c: '#fbf5e8', s: '<path d="M150 328 C125 312 92 304 64 308 L58 346 C88 341 125 347 150 366 Z M150 328 C175 312 208 304 236 308 L242 346 C212 341 175 347 150 366 Z"/>' },
      { c: '#c6bca7', s: [0, 1, 2, 3].map((i) => strokeD(`M76 ${318 + i * 7} C100 ${315 + i * 7} 124 ${318 + i * 7} 142 ${330 + i * 7} M224 ${318 + i * 7} C200 ${315 + i * 7} 176 ${318 + i * 7} 158 ${330 + i * 7}`, 1.3)).join('') },
      { c: '#24495b', s: bs },
    ], 'Birds rising out of an open book');
  },
  'verbs-over-substantives': () => {
    sb(300, 400);
    let dash = '';
    for (let i = 0; i < 6; i++) { const t = i / 6; dash += ell(102 + t * 44, 258 - Math.sin(t * Math.PI * 0.9) * 52 - t * 6, 4.5, 1.8, -50 + t * 70); }
    return S(300, 400, [
      { c: '#fbe0c6' }, { c: '#f6bf8c', s: circ(150, 176, 70) },
      { c: '#a796bf', s: land([[BB.x0, 250], [30, 226], [70, 240], [120, 206], [165, 236], [210, 214], [260, 240], [BB.x1, 220]]) },
      { c: '#fff3e5', s: cloud(150, 306, 30) + cloud(108, 326, 22) + cloud(196, 322, 24) },
      { c: '#3c3359', s: poly([[BB.x0, 425], [BB.x0, 262], [86, 262], [100, 270], [112, 300], [118, 425]]) + poly([[180, 425], [186, 290], [196, 252], [214, 244], [BB.x1, 244], [BB.x1, 425]]) },
      { c: '#e5604d', s: dash }, { c: '#1c1729', s: leaper(156, 232, 62) },
    ], 'A leap across a gap');
  },
  'what-are-you-optimising-for': () => {
    sb(300, 400);
    const ring = ['#21483f', '#2f6153', '#417c66', '#5f9a7c', '#88b694', '#b9d4ae', '#e2edcc'], R = [205, 168, 134, 104, 77, 52, 29];
    return S(300, 400, [{ c: '#173530' } as PaperLayer].concat(ring.map((c, k) => ({ c, s: blob(150 + k * 3.4, 214 - k * 7, R[k], 130 + k) }))).concat([
      { c: '#f3ead6', s: strokeD('M24 420 C60 360 40 320 92 296 C140 274 112 220 168 186', 3, ' stroke-dasharray="5 7"') },
      { c: '#e5604d', s: flag(170, 168) },
    ]), 'Contour lines climbing to one summit');
  },
  'what-does-edtech-really-need': () => {
    sb(300, 400);
    return S(300, 400, [
      { c: '#1b1e2b' }, { c: '#262a3d', s: rays(150, 165, 24, 420, 0.5, 0.1) }, { c: '#343956', s: circ(150, 165, 118) },
      { c: '#464c72', s: circ(150, 165, 92) + stars(10, 70, 80, 230, 250, 14, 2, 4.5) },
      { c: '#f3e7b8', s: circ(150, 160, 62) + '<path d="M116 192 C127 214 130 230 130 250 L170 250 C170 230 173 214 184 192 Z"/>' },
      { c: '#e8873b', s: line(141, 250, 141, 188, 2.4) + line(159, 250, 159, 188, 2.4) + pline([[141, 188], [145.5, 174], [150, 188], [154.5, 174], [159, 188]], 3, ' stroke-linejoin="round"') },
      { c: '#8d929d', s: rect(127, 250, 46, 11, 4) + rect(129, 262, 42, 11, 4) + rect(131, 274, 38, 11, 4) },
      { c: '#5d626d', s: poly([[137, 286], [163, 286], [157, 299], [143, 299]]) },
    ], 'A lightbulb in a dark room');
  },
  'why-are-you-doing-what-youre-doing': () => {
    sb(300, 400);
    return S(300, 400, [
      { c: '#f2c690' }, { c: '#fff0d4', s: circ(150, 150, 72) }, { c: '#e5a96b', s: hills(246, 12, 3, 151) }, { c: '#cd8952', s: hills(292, 14, 3, 152) },
      { c: '#fbe8c8', s: '<path d="M112 156 C112 205 140 222 146 236 C140 250 112 267 112 316 L188 316 C188 267 160 250 154 236 C160 222 188 205 188 156 Z"/>' },
      { c: '#e3a85f', s: '<path d="M118 316 C125 291 140 284 150 280 C160 284 175 291 182 316 Z M128 202 C136 214 144 226 148.5 234 L151.5 234 C156 226 164 214 172 202 Z"/>' + rect(149.2, 234, 1.6, 48) },
      { c: '#3a2a20', s: rect(100, 142, 100, 11, 3) + rect(100, 315, 100, 11, 3) + line(106, 152, 106, 316, 5) + line(194, 152, 194, 316, 5) },
      { c: '#a7643a', s: hills(348, 9, 3, 153) },
    ], 'An hourglass in the dunes');
  },
  'why-edtech-is-dead': () => {
    sb(300, 400);
    const g = hp(356, 7, 5, 163), sx = 176, sy = yAt(g, sx) + 2;
    return S(300, 400, [
      { c: '#cdc9c0' }, { c: '#e9e5dc', s: circ(222, 108, 30) }, { c: '#a29e95', s: hills(250, 12, 4, 161) }, { c: '#77736b', s: hills(300, 10, 4, 162) },
      { c: '#2a2826', s: deadTree(140, 318, 220, 7) + gull(236, 70, 9) + gull(256, 86, 7) },
      { c: '#4f4c46', s: fillDown(g) },
      { c: '#7fb069', s: line(sx, sy, sx, sy - 16, 2.2) + ell(sx - 6, sy - 16, 7, 3.2, -28) + ell(sx + 6, sy - 19, 7, 3.2, 28) },
    ], 'A dead tree with one green sprout');
  },
  'why-teaching-can-prevent-learning': () => {
    sb(300, 400);
    const cx = 116, base = yAt(hp(345, 8, 5, 173), cx) + 6;
    let bars = '';
    for (let k = -4; k <= 4; k++) { const x = cx + k * 10.5; bars += strokeD(`M${F(x)} ${F(base - 8)} L${F(x)} ${F(base - 118)} Q${F(x)} ${F(base - 168)} ${F(cx)} ${F(base - 172)}`, 2.2); }
    const door = pline([[cx + 44, base - 42], [cx + 82, base - 34], [cx + 82, base - 92], [cx + 44, base - 102]], 2.6, ' stroke-linejoin="round"') + line(cx + 57, base - 39, cx + 57, base - 98, 2) + line(cx + 70, base - 36, cx + 70, base - 95, 2);
    return S(300, 400, [
      { c: '#e3ecef' }, { c: '#f8faf7', s: cloud(70, 90, 24) + cloud(236, 58, 18) }, { c: '#3b6fd8', s: bird(266, 168, 9) },
      { c: '#b3c9be', s: hills(255, 12, 4, 171) }, { c: '#77998a', s: hills(295, 12, 4, 172) }, { c: '#3e6152', s: hills(345, 8, 5, 173) },
      { c: '#b88a3b', s: rect(cx - 50, base - 9, 100, 10, 3) + bars + line(cx - 43, base - 42, cx + 43, base - 42, 3) + line(cx - 43, base - 118, cx + 43, base - 118, 3) + `<circle cx="${cx}" cy="${F(base - 180)}" r="7" fill="none" stroke-width="2.6"/>` + door },
      { c: '#e5604d', s: bird(222, 118, 26) },
    ], 'An open cage and a bird that left');
  },
  'writing-about-nothing': () => {
    sb(300, 400);
    const sheet = (rot: number) => `<g transform="rotate(${rot} 150 200)">`;
    const tf = '<g transform="translate(72 336) rotate(-30)">';
    return S(300, 400, [
      { c: '#d8d3c9' }, { c: '#e8e3d9', s: sheet(-9) + rect(55, 75, 190, 250) + '</g>' }, { c: '#f2eee6', s: sheet(5) + rect(55, 75, 190, 250) + '</g>' },
      { c: '#fffcf5', s: sheet(-2) + '<path fill-rule="evenodd" d="M55 75 L245 75 L245 325 L55 325 Z M132 205 a7 7 0 1 0 -14 0 a7 7 0 1 0 14 0 Z M157 205 a7 7 0 1 0 -14 0 a7 7 0 1 0 14 0 Z M182 205 a7 7 0 1 0 -14 0 a7 7 0 1 0 14 0 Z"/></g>' },
      { c: '#e9b43c', s: tf + rect(30, -8, 160, 16) + '</g>' }, { c: '#ead3a9', s: tf + poly([[190, -8], [225, 0], [190, 8]]) + '</g>' },
      { c: '#2a2a2a', s: tf + poly([[214, -2.8], [225, 0], [214, 2.8]]) + rect(18, -8.6, 13, 17.2) + '</g>' }, { c: '#df7a68', s: tf + rect(0, -8, 20, 16, 3) + '</g>' },
    ], 'Blank sheets and a pencil');
  },
  'writing-and-thinking': () => {
    sb(300, 400);
    return S(300, 400, [
      { c: '#102538' }, { c: '#1d4561', s: pline([[20, 40], [20, 110], [70, 110], [70, 150]], 2) + pline([[280, 30], [240, 30], [240, 90], [270, 90]], 2) + pline([[100, 20], [100, 60], [140, 60]], 2) + circ(70, 150, 4) + circ(270, 90, 4) + circ(140, 60, 4) + circ(20, 40, 4) },
      { c: '#1b3f5e', s: sea(252, 14, 1.5, 0) }, { c: '#245785', s: sea(294, 12, 1.8, 1.5) }, { c: '#3174a5', s: sea(336, 10, 2.2, 3) },
      { c: '#d9b46b', s: '<g transform="translate(165 236) rotate(28)"><path fill-rule="evenodd" d="M-42 -150 L42 -150 L42 -100 C42 -60 18 -25 0 0 C-18 -25 -42 -60 -42 -100 Z M8 -78 a8 8 0 1 0 -16 0 a8 8 0 1 0 16 0 Z M-1.4 -70 L1.4 -70 L.4 -3 L-.4 -3 Z"/></g>' },
      { c: '#7fd0e2', s: pline([[165, 238], [165, 266], [118, 266], [118, 304], [58, 304], [58, 350]], 3, ' stroke-linejoin="round"') + circ(118, 266, 4.5) + circ(58, 304, 4.5) + circ(58, 352, 6) },
    ], 'A pen nib whose ink turns into circuits');
  },
  'you-dont-want-a-happy-life': () => {
    sb(300, 400);
    return S(300, 400, [
      { c: '#261c39' }, { c: '#3d3056', s: cloud(60, 70, 36) + cloud(222, 50, 30) + cloud(150, 96, 26) },
      { c: '#ffd35c', s: poly([[172, 96], [140, 170], [162, 168], [118, 258], [178, 150], [156, 152], [186, 96]]) },
      { c: '#57487a', s: cloud(78, 112, 30) + cloud(192, 122, 32) + cloud(272, 96, 22) },
      { c: '#352a4d', s: land([[BB.x0, 300], [40, 250], [80, 280], [120, 230], [160, 290], [BB.x1, 300]]) },
      { c: '#16111f', s: land([[110, 300], [150, 320], [185, 230], [204, 158], [220, 192], [250, 260], [BB.x1, 300]]) + walker(204, 160, 18, false) + line(207, 146, 212, 136, 2) },
      { c: '#8f80b0', s: strokeD('M10 425 C0 380 60 372 44 330 C30 292 84 282 70 244', 9) + strokeD('M44 425 C40 392 92 384 80 352 C70 326 110 318 104 292', 5) },
    ], 'A climber on a peak in a storm');
  },
  moldova: () => {
    sb(900, 400);
    const near = hp(350, 10, 8, 203), hx = 236, hy = yAt(near, hx) + 2;
    const vine: Pt[] = [[BB.x0, 270], [120, 240], [260, 228], [400, 250], [520, 300], [640, 362]];
    let rows = '';
    for (let i = 1; i <= 8; i++) rows += strokeD(curveD(vine.map(([x, y]) => [x, y + i * 13] as Pt)), 3, ' stroke-dasharray="5 4"');
    let flowers = '';
    const fr = rng(88);
    for (let i = 0; i < 70; i++) { const x = 360 + fr() * 560; flowers += circ(x, yAt(near, x) + 8 + fr() * 40, 3 + fr() * 2.5); }
    let caves = '';
    ([[596, 232], [632, 256], [690, 246], [748, 262], [612, 300], [668, 290], [806, 248]] as Pt[]).forEach(([x, y]) => { caves += rect(x - 7, y - 10, 14, 20, 6); });
    return S(900, 400, [
      { c: '#efdfc2' }, { c: '#f3a64a', s: circ(640, 112, 48) },
      { c: '#fbf8f1', s: ell(330, 105, 34, 10, -4) + line(300, 103, 271, 99, 6) + circ(266, 99, 6.5) + poly([[310, 100], [352, 99], [392, 58], [336, 66]]) + poly([[318, 108], [356, 108], [372, 140], [330, 132]]) + poly([[362, 103], [384, 98], [384, 110]]) },
      { c: '#1e1d1b', s: poly([[352, 99], [392, 58], [378, 57], [344, 92]]) + poly([[356, 108], [372, 140], [361, 140], [349, 114]]) },
      { c: '#d4472f', s: poly([[262, 97], [236, 101], [262, 103]]) + line(362, 108, 402, 115, 2.4) + line(360, 110, 398, 120, 2.4) },
      { c: '#b9b18f', s: hills(250, 16, 7, 201) },
      { c: '#dccfb1', s: land([[520, 425], [540, 300], [575, 215], [600, 190], [880, 182], [BB.x1, 182]]) },
      { c: '#f6f1e6', s: rect(704, 152, 56, 32) + poly([[698, 153], [732, 132], [766, 153]]) + rect(760, 108, 22, 76) + poly([[756, 109], [771, 84], [786, 109]]) + line(771, 84, 771, 66, 2.4) + line(764, 73, 778, 73, 2.4) },
      { c: '#4b4337', s: caves + rect(767, 120, 8, 14, 4) + rect(726, 166, 10, 18, 5) },
      { c: '#7ca5b3', s: ribbon([420, 430], [520, 350], [600, 326], [930, 336], 70, 20) },
      { c: '#7f9150', s: fillDown(vine) }, { c: '#5e6f37', s: rows },
      { c: '#384629', s: fillDown(near) }, { c: '#f1c232', s: flowers },
      { c: '#1b1b19', s: walker(hx, hy, 46) }, { c: '#e5604d', s: pack(hx, hy, 46) },
    ], 'Orheiul Vechi above the Răut river, a vineyard, sunflowers and a stork');
  },
  notclass: () => {
    sb(600, 360);
    const X = (i: number) => 60 + i * 4.8;
    const G = (A: number, s: number) => { const p: Pt[] = []; for (let i = 0; i <= 100; i++) { const x = X(i); p.push([x, 270 - A * Math.exp(-((x - 300) ** 2) / (2 * s * s))]); } return p; };
    let grid = '';
    for (let x = 60; x <= 540; x += 40) grid += line(x, 36, x, 270, 1);
    for (let y = 30; y <= 270; y += 40) grid += line(60, y, 540, y, 1);
    const label = (x: number, y: number, t: string, anchor = 'start') => `<text x="${x}" y="${y}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="14" text-anchor="${anchor}" stroke-width="0">${t}</text>`;
    return S(600, 360, [
      { c: '#1d2b29' }, { c: '#273835', s: grid },
      { c: '#3d4c49', s: rect(60, 298, 480, 22, 11) }, { c: '#f2a541', s: ell(300, 309, 46, 8) },
      { c: '#e9e2d3', s: line(60, 270, 540, 270, 2.5) + line(60, 270, 60, 30, 2.5) + pline(G(215, 22), 2, ' stroke-dasharray="6 6"') + label(310, 50, 't = 0') + label(540, 290, 'position along the rod', 'end') + label(70, 50, 'temperature') + label(60, 345, 'cold end') + label(540, 345, 'cold end', 'end') },
      { c: '#ff7b66', s: pline(G(190, 30), 5, ' stroke-linejoin="round"') + label(196, 92, 'your guess', 'end') },
      { c: '#6b97ff', s: pline(G(120, 72), 5, ' stroke-linejoin="round"') + label(436, 172, 'what happens') },
      { c: '#f3ecdd', s: '<circle cx="376" cy="226" r="38" fill="none" stroke-width="3"/>' + label(420, 252, 't = 1 s') },
    ], 'Heat in a rod, one second after the middle is heated');
  },
};

const PALETTES = [
  ['#e9e1d2', '#f3c467', '#b7c4b0', '#7f9a86', '#3f5c4f'],
  ['#dfe7ee', '#f7f2e4', '#a7b6c8', '#6c809b', '#34465e'],
  ['#f3dcc4', '#eaa13b', '#c99f86', '#94705c', '#4f3b30'],
  ['#262a42', '#ebe4d2', '#3d4466', '#5a6290', '#181b2d'],
];
// An essay added later gets rolling hills in one of these palettes until it has its own plate.
function fallback(id: string): PaperScene {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const p = PALETTES[h % PALETTES.length];
  sb(300, 400);
  return S(300, 400, [
    { c: p[0] }, { c: p[1], s: circ(80 + (h % 140), 110 + (h % 40), 34) },
    { c: p[2], s: hills(250, 16, 4, h) }, { c: p[3], s: hills(300, 14, 4, h + 1) }, { c: p[4], s: hills(352, 10, 5, h + 2) },
  ], 'Hills under a sun');
}

const cache = new Map<string, PaperScene>();
export function sceneFor(id: string): PaperScene {
  let sc = cache.get(id);
  if (!sc) { sc = SCENES[id] ? SCENES[id]() : fallback(id); cache.set(id, sc); }
  return sc;
}

export function pliesMarkup(sc: PaperScene): string {
  const vb = `0 0 ${sc.w} ${sc.h}`, n = sc.layers.length;
  return sc.layers.map((L, i) => {
    const open = `<svg class="paper-ply" style="--k:${n - i}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`;
    if (i === 0) return `${open}<rect x="${-sc.w * 0.06}" y="${-sc.h * 0.06}" width="${sc.w * 1.12}" height="${sc.h * 1.12}" fill="${L.c}" filter="url(#paper-grain)"/></svg>`;
    return `${open}<g filter="url(#paper-cut)" fill="${L.c}" stroke="${L.c}" stroke-width="0" stroke-linecap="round">${L.s ?? ''}</g></svg>`;
  }).join('');
}
