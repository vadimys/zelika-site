// Rysuje dekoracje noworoczne: /decor/*.svg i blok ART w /decor.js (między znacznikami). Uruchom: node tools/decor/build.mjs
import fs from "node:fs";
import { brotliCompressSync } from "node:zlib";
import { bez, K, PAL, rng, spray } from "./branch.mjs";
import { forest } from "./forest.mjs";
import { G, hang, star4, star8, yearBall } from "./ornaments.mjs";

const ROOT = new URL("../../", import.meta.url);
const YEAR = "{Y}"; // rok wstawia decor.js
// Igły: step — odstęp, len — długość, a0 → a1 — kąt od nasady do czubka; dark, front, glint — udział ciemnych, jasnych
// na wierzchu i złotych. Pędy boczne: twigs — ile, t0…t1 — na jakim odcinku, ta0 → ta1 — kąt, spread i min — długość,
// sub — od jakiej długości mają własne pędy, curl — skręt, droop — zwis; stem — grubość łodyżki.
const NEEDLES = { step: 5.4, len: 18.5, a0: 54, a1: 27, front: 0.34, dark: 0.46, spread: 0.34, stem: 1.45, droop: 0.42, ta0: 48, ta1: 30, curl: 0.3, t0: 0.2, t1: 0.93, sub: 82, twigs: 9, glint: 0.06 };

function save(name, svg) {
  fs.writeFileSync(new URL(`decor/${name}`, ROOT), svg);
  console.log(name.padEnd(12), (svg.length / 1024).toFixed(1), "KB →", (brotliCompressSync(svg).length / 1024).toFixed(1), "KB br");
}
// Gałązka W×H; (ox, oy) — róg zdjęcia w jej układzie, hide — co i tak zasłania rama.
function branch(name, W, H, [ox, oy], hide, sprays) {
  const body = sprays.map(([curve, o, color]) => spray(curve.map(([x, y]) => [x + ox, y + oy]), { ...o, hide }, color)).join("");
  save(name, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * K} ${H * K}" width="${W}" height="${H}">${body}</svg>`);
}
const yOnCurve = (c, x) => {
  let best = [1e9, 0];
  for (let i = 0; i <= 600; i++) {
    const p = bez(c, i / 600), d = Math.abs(p.x - x);
    if (d < best[0]) best = [d, p.y];
  }
  return best[1];
};

// Wymiary rysunków i róg zdjęcia powtarza CSS w decor.js — zmieniaj razem: komputer 520×440, róg (280, 86); telefon
// 340×210, róg (62, 62); podstrony 300×430 (gałązka ma 330, niżej wiszą ozdoby); zielony pas 2560 px; bombka
// w nagłówku 38×72; las 1800×320.
// 1. Komputer: gałązka zza lewego górnego rogu zdjęcia.
const W = 520, H = 440, OX = 280, OY = 86, IN = 9, O = NEEDLES;
const LOW = [[26, 36], [-46, 42], [-104, 78], [-140, 158]]; // na tym pędzie wisi bombka
branch("sprig-l.svg", W, H, [OX, OY], (x, y) => (x > OX + IN && y > OY + IN) || x < -4 || y < -4, [
  [[[34, 22], [-60, -42], [-160, -40], [-244, 4]], { ...O, seed: 171, step: 7.4, twigs: 8, spread: 0.22, front: 0.28 }, PAL.sage],
  [[[36, 28], [-66, -22], [-156, -12], [-236, 62]], { ...O, seed: 184, twigs: 11, spread: 0.3 }, PAL.green],
  [LOW, { ...O, seed: 175, twigs: 8, spread: 0.3 }, PAL.deep],
  [[[30, 44], [-6, 104], [-22, 190], [-27, 288]], { ...O, seed: 176, twigs: 10, spread: 0.13, len: 15, min: 8.5 }, PAL.green],
]);
const hero = hang(W, H, [
  { cls: "ny-o2", x: OX - 86, y: OY + yOnCurve(LOW, -86), len: 66, r: 25, year: YEAR },
  { cls: "ny-o3", x: OX - 27, y: OY + 287, len: 92, r: 20 }, // gwiazdka — z czubka zwisającego pędu
]);

// 2. Telefon i tablet: gałązka zza tego samego rogu leży wzdłuż ramy (nad zdjęciem jest tylko 46 px do tekstu).
const PX = 62, PY = 62, P = { ...O, len: 11.6, step: 4.4, stem: 1.15, sub: 44, droop: 0.25 };
branch("sprig-m.svg", 340, 210, [PX, PY], (x, y) => (x > PX + IN && y > PY + IN) || x < -3 || y < -3, [
  [[[20, 34], [70, -4], [150, -16], [256, -20]], { ...P, seed: 401, step: 5.6, twigs: 9, spread: 0.15, front: 0.28 }, PAL.sage],
  [[[30, 16], [-16, -18], [-42, -12], [-52, 18]], { ...P, seed: 402, step: 5.6, twigs: 5, spread: 0.3, front: 0.28 }, PAL.sage],
  [[[12, 36], [44, 0], [112, -13], [208, -6]], { ...P, seed: 403, twigs: 10, spread: 0.19 }, PAL.green],
  [[[20, 30], [24, 2], [44, -12], [80, -17]], { ...P, seed: 404, twigs: 6, spread: 0.24 }, PAL.deep],
  [[[26, 24], [0, -8], [-22, 4], [-30, 52]], { ...P, seed: 405, twigs: 7, spread: 0.34 }, PAL.green],
  [[[24, 16], [4, 10], [-12, 60], [-9, 128]], { ...P, seed: 406, twigs: 8, spread: 0.2, len: 11 }, PAL.deep],
]);

// 3. Podstrony na komputerze: gałązka z prawego brzegu okna, w pustym polu obok tekstu.
const SW = 300, SH = 330, SIDE_H = 430, Q = { ...O, len: 17.5, spread: 0.32, droop: 0.8, t0: 0.14 };
branch("sprig-r.svg", SW, SH, [0, 0], (x, y) => y < -6 || x > SW + 5, [
  [[[306, -8], [230, 10], [140, 18], [60, 78]], { ...Q, seed: 301, step: 7.4, twigs: 8, spread: 0.24, front: 0.28 }, PAL.sage],
  [[[306, 0], [270, 90], [236, 180], [250, 280]], { ...Q, seed: 302, step: 7.4, twigs: 7, spread: 0.22, front: 0.28 }, PAL.sage],
  [[[306, -14], [236, -6], [170, 20], [112, 96]], { ...Q, seed: 303 }, PAL.green],
  [[[308, -6], [262, 40], [220, 90], [196, 176]], { ...Q, seed: 304, twigs: 8 }, PAL.deep],
  [[[310, 10], [292, 70], [280, 140], [288, 236]], { ...Q, seed: 305, twigs: 8, spread: 0.26 }, PAL.green],
]);
const side = hang(SW, SIDE_H, [
  { cls: "ny-o2", x: 128, y: 76.5, len: 84, r: 23, year: YEAR },
  { cls: "ny-o3", x: 198, y: 166, len: 192, r: 22 },
]);

// 4. Zielony pas strony głównej: drobne kropki jedną ścieżką, gwiazdki osobno. Środek zostaje pusty — tam jest tekst.
const SKY_W = 2560, SKY_H = 420, R = rng(33), dots = [];
const path = ["", ""];
for (let g = 0; dots.length < 120 && g < 9000; g++) {
  const x = R() * SKY_W, y = 18 + (SKY_H - 18) * R() ** 1.4;
  if ((Math.abs(x - SKY_W / 2) < 330 && y > 40) || dots.some(([a, b]) => Math.hypot(a - x, b - y) < 26)) continue;
  path[dots.length % 4 ? 0 : 1] += `M${Math.round(x)} ${Math.round(y)}h0`;
  dots.push([x, y]);
}
const STARS = [[-586, 118, 12], [-440, 262, 9], [-704, 300, 11], [-330, 84, 8], [592, 96, 21], [440, 214, 10], [712, 262, 12], [340, 74, 8], [530, 320, 7], [-150, 34, 9], [118, 52, 6], [168, 24, 8]];
const sky =
  `<svg viewBox="0 0 ${SKY_W} ${SKY_H}" width="${SKY_W}" height="${SKY_H}"><g stroke="#e6d2a5" stroke-linecap="round"><path d="${path[0]}" stroke-width="1.6" opacity=".5"/><path d="${path[1]}" stroke-width="2.6" opacity=".7"/></g></svg>` +
  STARS.map(([x, y, r], i) => `<i${r > 18 ? ` class="s8"` : ""} style="--x:${x}px;--y:${y}px;--r:${r}px;--i:${i % 4}"></i>`).join("");

// 5. Nagłówek na telefonie: bombka z rokiem na nitce od górnego brzegu.
const ball = `<path d="M19 0V28.4" stroke="${G}" stroke-width=".8"/>${yearBall(19, 52, 17, YEAR, 0.84)}`;

// 6. Las pod stopką.
const near = { a: 5, k: 3, ph: 1 }, far = { a: 4, k: 2, ph: 2.6 };
save("forest.svg", forest({
  W: 1800, H: 320, seed: 9, star: 0.72,
  layers: [
    { c: "#cdd6c5", c2: "#e6e9dc", o2: 0, h: 132, gap: 32, y: 172, wave: 2, cl: 4, tier: 5 },
    { c: "#9fb8a0", c2: "#d5dece", o2: 0, h: 124, gap: 40, y: 186, wave: 3, ph: 1, cl: 5, tier: 6 },
    { snow: "#faf7ee", y: 176, on: far },
    { c: "#4f7f5b", c2: "#8fae93", o2: 0.85, h: 112, gap: 58, y: 192, wave: 2, ph: 2.2, cl: 4, tier: 7, on: near },
    { c: "#1f5e30", c2: "#1a5029", h: 106, gap: 104, y: 193, wave: 3, ph: 0.4, cl: 6, tier: 8, min: 0.62, star: true, on: near },
    { snow: "#fffdf7", y: 192, on: near },
  ],
}));

// Blok ART w decor.js
const file = new URL("decor.js", ROOT), art = { hero, side, sky, ball, star4: star4(20, 20, 20), star8: star8(20, 20, 20) };
const block = "// <art> — rysuje tools/decor/build.mjs, ręcznie nie zmieniać; {Y} — rok\nconst ART = {\n" + Object.entries(art).map(([k, v]) => `  ${k}: \`${v}\`,\n`).join("") + "};\n// </art>";
const src = fs.readFileSync(file, "utf8"), marked = /\/\/ <art>[\s\S]*?\/\/ <\/art>/;
if (!marked.test(src)) throw new Error("decor.js: brak znaczników <art>…</art>");
fs.writeFileSync(file, src.replace(marked, () => block));
console.log("decor.js".padEnd(12), "ART", (block.length / 1024).toFixed(1), "KB");
