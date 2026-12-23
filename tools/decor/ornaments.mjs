// Ozdoby liniowe: bombka z rokiem i gwiazdka na nitce. Każda to osobny element, więc ruch nie przerysowuje gałązki.
export const f = (v) => (+(+v).toFixed(1)).toString().replace(/^(-?)0\./, "$1.");
export const G = "#a9863c"; // złoto strony
const GD = "#7c5e22", PAPER = "#fffdf6", GREEN = "#1f5e30";

const polygon = (x, y, n, radius) => {
  let p = "";
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2, r = radius(i);
    p += (i ? "L" : "M") + f(x + Math.cos(a) * r) + " " + f(y + Math.sin(a) * r);
  }
  return p + "Z";
};
// Gwiazdki mają 8 albo 4 promienie (dolny dłuższy) — pięcioramienne na tej stronie to ocena z Google.
export const star8 = (x, y, r) => polygon(x, y, 16, (i) => r * (i % 2 ? 0.085 : i === 0 ? 1 : i === 8 ? 1.3 : i % 8 === 4 ? 0.82 : 0.4));
export const star4 = (x, y, r) => polygon(x, y, 8, (i) => r * (i % 2 ? 0.12 : i === 0 ? 1 : i === 4 ? 1.3 : 0.66));

// Bombka z rokiem: dwa cienkie łuki, między nimi cyfry; cień — wąski półksiężyc z prawej u dołu. textLength trzyma
// szerokość napisu, więc każdy czterocyfrowy rok mieści się tak samo.
export function yearBall(cx, cy, r, year, k = 0.82) {
  const o = r * 0.05, inner = r - o * 1.414 - 0.2, cap = r * 0.17;
  const circ = (x, y, q) => `M${f(x - q)} ${f(y)}a${f(q)} ${f(q)} 0 1 0 ${f(2 * q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2 * q)} 0z`;
  const arc = (y, m) => {
    const x = Math.sqrt(1 - y * y) * r * 0.985;
    return `M${f(cx - x)} ${f(cy + y * r)}Q${f(cx)} ${f(cy + m * r)} ${f(cx + x)} ${f(cy + y * r)}`;
  };
  return (
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${PAPER}"/>` +
    `<path d="${arc(-0.56, -0.34)}${arc(0.36, 0.74)}" fill="none" stroke="${G}" stroke-width=".7"/>` +
    `<path fill-rule="evenodd" d="${circ(cx, cy, r)}${circ(cx - o, cy - o, inner)}" fill="${GD}"/>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r - 0.3)}" fill="none" stroke="${G}" stroke-width=".7"/>` +
    `<path d="M${f(cx - cap)} ${f(cy - r + 0.4)}v${f(-r * 0.16)}q${f(cap)} ${f(-r * 0.08)} ${f(cap * 2)} 0v${f(r * 0.16)}z" fill="${G}"/>` +
    `<circle cx="${f(cx)}" cy="${f(cy - r * 1.29)}" r="${f(r * 0.1)}" fill="none" stroke="${G}" stroke-width=".8"/>` +
    `<text x="${f(cx)}" y="${f(cy + r * k * 0.315)}" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-weight="600" font-size="${f(r * k)}" textLength="${f(r * k * 1.82)}" lengthAdjust="spacingAndGlyphs" fill="${GREEN}" style="font-variant-numeric:lining-nums">${year}</text>`
  );
}

// Ozdoby na nitkach: { cls, x, y — punkt zawieszenia w px gałązki, len — nitka, r, year? }; bez year — gwiazdka.
// Pozycja i szerokość w % pola gałązki W×H, więc skalują się razem z nią.
export const hang = (W, H, list) =>
  list
    .map(({ cls, x, y, len, r, year }) => {
      const w = r * 2 + (year ? 4 : 0), h = year ? len + r * 2 + 3 : len + r * 1.35, cx = w / 2;
      const thread = (to) => `<path d="M${f(cx)} 0V${f(to)}" stroke="${G}" stroke-width=".7"/>`;
      const art = year ? thread(len + r - r * 1.39) + yearBall(cx, len + r, r, year) : thread(len - r * 0.2) + `<path d="${star8(cx, len, r)}" fill="${G}"/>`;
      return `<svg class="ny-o ${cls}" viewBox="0 0 ${f(w)} ${f(h)}" style="--x:${f((x / W) * 100)}%;top:${f((y / H) * 100)}%;--w:${f((w / W) * 100)}%">${art}</svg>`;
    })
    .join("");
