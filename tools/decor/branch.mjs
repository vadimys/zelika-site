// Gałązka świerku: igły i łodyżki jako zwarte ścieżki SVG w kolorach strony. To samo ziarno (seed) → ten sam rysunek.
export const K = 8; // 1 px rysunku = 8 jednostek viewBox: dokładność 1/8 px bez ułamków w ścieżkach

// ciemna zieleń, zieleń marki, szałwia; łodyżki i nieliczne igły (glint) — złoto
export const PAL = {
  deep: { back: "#143a20", mid: "#1f5e30", front: "#7ba07f", stem: "#8a6a2c", glint: "#c9a35b" },
  green: { back: "#1c4a2a", mid: "#2b6b3d", front: "#8fb091", stem: "#8a6a2c", glint: "#c9a35b" },
  sage: { back: "#9db39b", mid: "#b4c5ae", front: "#cfd9c7", stem: "#c3b083", glint: "#d9c48f" },
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const lerp = (a, b, t) => a + (b - a) * t;
const I = (v) => Math.round(v * K) || 0;
const J = (v) => (v < 0 ? String(v) : " " + v); // minus zastępuje odstęp
const DEG = Math.PI / 180;

// Punkt i kierunek na krzywej Béziera [p0, p1, p2, p3].
export function bez(c, t) {
  const [p0, p1, p2, p3] = c, u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
  const x = a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0];
  const y = a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1];
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return { x, y, a: Math.atan2(dy, dx) };
}
function bezLen(c, n = 40) {
  let L = 0, p = bez(c, 0);
  for (let i = 1; i <= n; i++) {
    const q = bez(c, i / n);
    L += Math.hypot(q.x - p.x, q.y - p.y);
    p = q;
  }
  return L;
}

// Igły jednego koloru w jednej ścieżce. Igła — smukły płatek: prosty grzbiet i wypukły brzuszek po stronie wygięcia.
class Pen {
  constructor(w, hide) {
    Object.assign(this, { w, hide, s: "", x: 0, y: 0, n: 0, alt: 1 });
  }
  stroke(x, y, ang, len, bend) {
    const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
    if (this.hide(x, y) && this.hide(x + dx, y + dy)) return; // cała za ramą zdjęcia
    const side = bend > 0 ? 1 : bend < 0 ? -1 : (this.alt = -this.alt);
    const h = 2 * this.w * side;
    let cx = dx * 0.45 - Math.sin(ang) * h, cy = dy * 0.45 + Math.cos(ang) * h, sx = x, sy = y, ex = dx, ey = dy;
    if (side < 0) { // zawsze ten sam kierunek obiegu — inaczej nakładające się igły robiłyby dziury
      sx = x + dx; sy = y + dy; cx -= dx; cy -= dy; ex = -dx; ey = -dy;
    }
    const X = I(sx), Y = I(sy);
    this.s += (this.n ? "m" + (X - this.x) + J(Y - this.y) : "M" + X + J(Y)) + "q" + I(cx) + J(I(cy)) + J(I(ex)) + J(I(ey)) + "z";
    this.x = X;
    this.y = Y;
    this.n++;
  }
}

function needlesOn(curve, o, R, pens) {
  const n = Math.max(3, Math.round(bezLen(curve) / o.step)), jit = () => R() + R() - 1;
  for (const s of [-1, 1]) {
    for (let i = 0; i <= n; i++) {
      const t = Math.min(1, Math.max(0, (i + (s > 0 ? 0.5 : 0) + jit() * 0.42) / n));
      if (t < (o.from ?? 0)) continue;
      const p = bez(curve, t), grow = Math.min(1, 0.5 + 2.4 * t), end = t > 0.7 ? lerp(1, 0.52, (t - 0.7) / 0.3) : 1;
      const base = lerp(o.a0, o.a1, t) * DEG, len = o.len * grow * end * lerp(0.76, 1.2, R());
      const pen = R() < o.dark ? pens.back : pens.mid;
      pen.stroke(p.x, p.y, p.a + s * (base + jit() * 0.2), len, s);
      if (R() < o.front) {
        const q = bez(curve, Math.min(1, Math.max(0, t + ((R() - 0.5) * 0.8) / n)));
        const top = R() < o.glint ? pens.glint : pens.front;
        top.stroke(q.x, q.y, q.a + s * base * lerp(0.2, 0.85, R()), len * lerp(0.6, 0.92, R()), s);
      }
    }
  }
  const q = bez(curve, 1);
  for (const [u, l] of [[-0.36, 0.5], [0, 0.74], [0.34, 0.54]]) { // zakończenie: trzy krótkie igły
    (R() < 0.55 ? pens.mid : pens.back).stroke(q.x, q.y, q.a + u + jit() * 0.12, o.len * l * lerp(0.85, 1.15, R()), 0);
  }
}

// Łodyżka: wąski klin, u nasady szerszy.
function sliver(c, w) {
  const n = 7, L = [], Q = [], off = (p, d) => [p.x - Math.sin(p.a) * d, p.y + Math.cos(p.a) * d];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = bez(c, t), h = (w / 2) * (1 - t * 0.85);
    L.push(off(p, h));
    Q.unshift(off(p, -h));
  }
  const a = [...L, ...Q];
  let d = `M${I(a[0][0])}${J(I(a[0][1]))}L`;
  for (let i = 1; i < a.length; i++) d += (i > 1 ? " " : "") + I(a[i][0]) + J(I(a[i][1]));
  return d + "z";
}
// Odgałęzienie długości len pod kątem a, z lekkim zwisem g; cu — skręt.
const twig = (p, a, len, cu, g, k) => [
  [p.x, p.y],
  [p.x + Math.cos(a) * len * 0.34, p.y + Math.sin(a) * len * 0.34 + g * k[0]],
  [p.x + Math.cos(a + cu[0]) * len * 0.68, p.y + Math.sin(a + cu[0]) * len * 0.68 + g * k[1]],
  [p.x + Math.cos(a + cu[1]) * len, p.y + Math.sin(a + cu[1]) * len + g * k[2]],
];

// Gałązka wzdłuż krzywej: pędy boczne na przemian, na dłuższych — jeszcze dwa mniejsze. Zwraca SVG w kolorach c.
export function spray(curve, o, c) {
  const R = rng(o.seed), L = bezLen(curve), stems = [];
  const pens = Object.fromEntries(Object.entries({ back: 1.05, mid: 1, front: 0.85, glint: 0.85 }).map(([k, w]) => [k, new Pen(1.05 * w, o.hide)]));
  const W0 = o.stem * 1.55, at = (w, t) => Math.max(0.7, w * (1 - 0.85 * t) * 0.8), m = o.twigs, list = [];
  stems.push(sliver(curve, W0));
  for (let i = 0; i < m; i++) {
    const s = i % 2 ? 1 : -1, t = Math.min(0.95, Math.max(0.02, lerp(o.t0, o.t1, i / Math.max(1, m - 1)) + (R() - 0.5) * 0.03));
    const p = bez(curve, t), len = (L * o.spread * Math.pow(1 - t, 0.7) + (o.min ?? 12)) * lerp(0.84, 1.14, R());
    if (len < 10) continue;
    const a = p.a + s * lerp(o.ta0, o.ta1, t) * DEG + (R() - 0.5) * 0.16, cu = -s * o.curl;
    list.push({ c: twig(p, a, len, [cu * 0.5, cu * 0.64], o.droop * len, [0.02, 0.09, 0.2]), len, t });
  }
  for (const w of list) {
    const W1 = at(W0, w.t);
    stems.push(sliver(w.c, W1));
    needlesOn(w.c, { ...o, len: o.len * lerp(1, 0.8, w.t), from: 0.04 }, R, pens);
    if (w.len <= o.sub) continue;
    for (const [t, s] of [[0.36, 1], [0.52, -1]]) {
      const p = bez(w.c, t), len = w.len * 0.36 * lerp(0.8, 1.15, R());
      const c2 = twig(p, p.a + s * 0.8, len, [-s * 0.16, -s * 0.22], o.droop * len, [0, 0.06, 0.14]);
      stems.push(sliver(c2, at(W1, t)));
      needlesOn(c2, { ...o, len: o.len * 0.82, from: 0.08 }, R, pens);
    }
  }
  needlesOn(curve, o, R, pens);
  const g = (pen, fill) => (pen.n ? `<path d="${pen.s}" fill="${fill}"/>` : "");
  return g(pens.back, c.back) + `<path d="${stems.join("")}" fill="${c.stem}"/>` + g(pens.mid, c.mid) + g(pens.front, c.front) + g(pens.glint, c.glint);
}
