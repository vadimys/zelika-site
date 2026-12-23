// Las we mgle na śniegu — fryz pod stopką. Powtarza się w poziomie bez szwu (szerokość W).
import { lerp, rng } from "./branch.mjs";
import { G } from "./ornaments.mjs";

const TAU = Math.PI * 2;
const r0 = (v) => Math.round(v) || 0;
const J = (v) => (v < 0 ? "" + v : " " + v);
// Dwie fale o całkowitej liczbie okresów na szerokości — brzegi rysunku schodzą się same.
const wave = (x, W, { a, k, ph }) => Math.sin((x / W) * Math.PI * 2 * k + ph) * a + Math.sin((x / W) * Math.PI * 2 * (k * 2 + 1) + ph * 2) * (a * 0.4);

// Świerk: nierówne piętra po obu stronach, kontur jedną ścieżką w liczbach całkowitych.
function tree(x, base, h, w, tier, R) {
  const wl = lerp(0.88, 1.12, R()), wr = lerp(0.88, 1.12, R()), n = Math.max(6, Math.round(h / (tier * lerp(0.85, 1.25, R())))), jit = () => (R() - 0.5) * 0.55;
  const left = [], right = [], dip = (h / n) * 0.34;
  for (let i = 1; i <= n; i++) {
    const tl = i < n ? (i + jit()) / n : 1, tr = i < n ? (i + jit()) / n : 1, y = -h + h * tl, y2 = -h + h * tr;
    const a = w * wl * Math.pow(tl, 0.9) * lerp(0.72, 1.14, R()), b = w * wr * Math.pow(tr, 0.9) * lerp(0.72, 1.14, R());
    left.push([-a, y + dip], [-a * lerp(0.5, 0.62, R()), y - dip * 0.4]);
    right.push([b, y2 + dip], [b * lerp(0.5, 0.62, R()), y2 - dip * 0.4]);
  }
  const pts = [[0, -h - 3], ...left, [-1, 0], [1, 0], ...right.reverse()].map((p) => [r0(x + p[0]), r0(base + p[1])]);
  let [px, py] = pts[0], d = `M${px}${J(py)}l`;
  pts.slice(1).forEach(([a, b], i) => {
    d += (i && a - px >= 0 ? " " : "") + (a - px) + J(b - py);
    px = a;
    py = b;
  });
  return d + "z";
}

function snow(l, W, H) {
  const y = (x) => l.y + wave(x, W, l.on), n = 24, s = W / n;
  let d = `M0 ${r0(y(0))}`;
  for (let i = 0; i < n; i++) {
    const x0 = i * s, x1 = x0 + s, m = (x0 + x1) / 2;
    d += `Q${r0(m)} ${(2 * y(m) - (y(x0) + y(x1)) / 2).toFixed(1)} ${r0(x1)} ${y(x1).toFixed(1)}`;
  }
  return `<path d="${d}V${H}H0z" fill="${l.snow}"/>`;
}

// layers — od najdalszej: { snow, y, on } albo rząd drzew { c, c2, o2?, h, gap, y, wave, ph?, cl, tier, min?, on?, star? }.
// star — gdzie (0–1 szerokości) szukać najwyższego drzewa na złotą gwiazdkę.
export function forest({ W, H, seed, star, layers }) {
  const R = rng(seed);
  let out = "", defs = "", top = null;
  layers.forEach((l, li) => {
    if (l.snow) return void (out += snow(l, W, H));
    const ph = l.ph || 0, ts = [];
    for (let x = -l.gap * 0.3; x < W - l.gap * 0.35; ) {
      const sway = 0.82 + 0.18 * Math.sin((x / W) * TAU * l.wave + ph);
      const h = l.h * sway * lerp(l.min ?? 0.55, 1.14, Math.pow(R(), 0.8)), w = h * lerp(0.16, 0.26, R()), pr = ts.at(-1);
      if (pr) { // drzewa albo wyraźnie zachodzą na siebie, albo stoją osobno — styk na włos wygląda jak błąd
        const S = pr.w + w, gap = x - pr.x;
        if (gap > 0.5 * S && gap < 1.04 * S) x = pr.x + 1.04 * S;
      }
      ts.push({ x, h, w });
      const dense = 0.5 + 0.5 * Math.sin((x / W) * TAU * l.cl + ph * 2);
      x += l.gap * lerp(0.4, 1.5, R()) * lerp(0.62, 1.5, dense);
    }
    const z = ts.at(-1), q = ts[0];
    if (q.x + W - z.x < 1.04 * (z.w + q.w) && ts.length > 2) ts.pop(); // to samo na szwie
    let d = "";
    for (const { x, h, w } of ts) {
      const y = l.y + (l.on ? wave(x, W, l.on) + 6 : 0), sd = Math.floor(R() * 1e9), at = (X) => tree(X, y, h, w, l.tier, rng(sd));
      d += at(x);
      if (x < 40) d += at(x + W);
      if (x > W - 40) d += at(x - W);
      if (l.star && Math.abs(x - W * star) < W * 0.12 && (!top || y - h - 3 < top.y)) top = { x, y: y - h - 3 };
    }
    const id = "nyf" + li;
    defs += `<linearGradient id="${id}" x1="0" y1="${l.y - l.h * 1.05}" x2="0" y2="${l.y}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${l.c}"/><stop offset="1" stop-color="${l.c2}"${l.o2 != null ? ` stop-opacity="${l.o2}"` : ""}/></linearGradient>`;
    out += `<path d="${d}" fill="url(#${id})"/>`;
  });
  if (top) out += `<path transform="translate(${top.x.toFixed(1)} ${(top.y - 9).toFixed(1)})" d="${treeStar(15)}" fill="${G}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${out}</svg>`;
}
function treeStar(r) {
  let d = "";
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2, rr = i % 2 ? r * 0.085 : i % 4 === 0 ? r * (i === 8 ? 1.25 : 1) : r * 0.4;
    d += (i ? "L" : "M") + +(Math.cos(a) * rr).toFixed(1) + " " + +(Math.sin(a) * rr).toFixed(1);
  }
  return d + "Z";
}
