// Dekoracje noworoczne strony: gałązka świerku z bombką „2027”, gwiazdki, las na śniegu i życzenia w stopce.
// Włącza i wyłącza je bot („✍️ Блог сайту → 🎄 Новорічний декор”) polem `decor` w /api/content: null albo
//   { "id": "ny", "on": true, "starts_on": "2026-12-23", "ends_on": "2027-01-06" }.
// Zasada: każda wada danych → zwykła strona. Koniec sezonu strona sprawdza sama, po dacie w Warszawie.
// Podgląd bez włączania: ?decor=ny przy dowolnym adresie poza /prywatnosc (no-store, noindex).
// Ten plik nie jest serwowany (.assetsignore); rysunki — decor/*.svg, ich generator i testy — tools/decor/.

const ID = "ny";
const MAX_DAYS = 45; // sezon ma 37 dni — dłuższy przedział to błąd danych
const LAST_DAY = "01-06"; // Trzech Króli
const PLAIN_PAGES = new Set(["/prywatnosc"]); // dokument prawny zostaje bez ozdób

// Numer dnia albo NaN: zły format, data, której nie ma (2026-02-30), nie tekst.
function dayNo(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return NaN;
  const t = Date.parse(s + "T00:00:00Z");
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s ? t / 864e5 : NaN;
}

// Czy dziś (YYYY-MM-DD, Warszawa) strona ma być udekorowana: { year } — rok na bombce — albo null.
export function decorOf(content, today) {
  try {
    const d = content.decor;
    if (d.on !== true || d.id !== ID) return null;
    const from = dayNo(d.starts_on), now = dayNo(today), to = dayNo(d.ends_on);
    // porównanie z NaN jest fałszywe, więc zła data też wyłącza dekoracje
    return from <= now && now <= to && to - from <= MAX_DAYS ? { year: Number(d.ends_on.slice(0, 4)) } : null;
  } catch (_) {
    return null; // brak danych albo pola
  }
}

// Podgląd: rok najbliższego 6 stycznia.
export function previewYear(today) {
  const year = Number(today.slice(0, 4));
  return today.slice(5) <= LAST_DAY ? year : year + 1;
}

// ── Życzenia ────────────────────────────────────────────────────────────────────
// Dłuższe — w dwóch połówkach: na telefonie każda stoi w swoim wierszu w całości.
const halves = (a, b) => `<span>${a}</span> <span>${b}</span>`;
const WISH = {
  xmas: { // do 26 grudnia
    pl: halves("Spokojnych Świąt", "i&nbsp;dobrego Nowego&nbsp;Roku"),
    uk: halves("Світлого Різдва", "й&nbsp;доброго Нового&nbsp;року"),
    en: halves("Wishing you a&nbsp;peaceful&nbsp;Christmas", "and a&nbsp;happy New&nbsp;Year"),
  },
  dec: { // 27–31 grudnia
    pl: halves("Wszystkiego dobrego", "w&nbsp;nowym&nbsp;roku"),
    uk: halves("Тепла й&nbsp;спокою", "в&nbsp;новому&nbsp;році"),
    en: halves("Warm wishes", "for&nbsp;the&nbsp;New&nbsp;Year"),
  },
  jan: { // od 1 stycznia
    pl: "Dobrego Nowego&nbsp;Roku",
    uk: "Доброго Нового&nbsp;року",
    en: "Happy&nbsp;New&nbsp;Year",
  },
};
const SIGN = { pl: "życzy Anna", uk: "бажає Анна", en: "Anna" };
export function wishKey(today) {
  const day = today.slice(5);
  return day < "02-01" ? "jan" : day >= "12-27" ? "dec" : "xmas";
}
// data-nosnippet działa tylko na div, span i section: życzenia nie trafią do opisu strony w Google
const footHtml = (lang, key) =>
  `<div class="ny-wish" data-nosnippet><p>${WISH[key][lang]}</p><small>${SIGN[lang]}</small></div><div class="ny-forest" aria-hidden="true"></div>`;

// ── Rysunki ─────────────────────────────────────────────────────────────────────
// <art> — rysuje tools/decor/build.mjs, ręcznie nie zmieniać; {Y} — rok
const ART = {
  hero: `<svg class="ny-o ny-o2" viewBox="0 0 54 119" style="--x:37.3%;top:38.1%;--w:10.4%"><path d="M27 0V56.3" stroke="#a9863c" stroke-width=".7"/><circle cx="27" cy="91" r="25" fill="#fffdf6"/><path d="M6.6 77Q27 82.5 47.4 77M4 100Q27 109.5 50 100" fill="none" stroke="#a9863c" stroke-width=".7"/><path fill-rule="evenodd" d="M2 91a25 25 0 1 0 50 0a25 25 0 1 0 -50 0zM2.7 89.8a23 23 0 1 0 46.1 0a23 23 0 1 0 -46.1 0z" fill="#7c5e22"/><circle cx="27" cy="91" r="24.7" fill="none" stroke="#a9863c" stroke-width=".7"/><path d="M22.8 66.4v-4q4.3 -2 8.5 0v4z" fill="#a9863c"/><circle cx="27" cy="58.8" r="2.5" fill="none" stroke="#a9863c" stroke-width=".8"/><text x="27" y="97.5" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-weight="600" font-size="20.5" textLength="37.3" lengthAdjust="spacingAndGlyphs" fill="#1f5e30" style="font-variant-numeric:lining-nums">{Y}</text></svg><svg class="ny-o ny-o3" viewBox="0 0 40 119" style="--x:48.7%;top:84.8%;--w:7.7%"><path d="M20 0V88" stroke="#a9863c" stroke-width=".7"/><path d="M20 72L20.7 90.4L25.7 86.3L21.6 91.3L36.4 92L21.6 92.7L25.7 97.7L20.7 93.6L20 118L19.3 93.6L14.3 97.7L18.4 92.7L3.6 92L18.4 91.3L14.3 86.3L19.3 90.4Z" fill="#a9863c"/></svg>`,
  side: `<svg class="ny-o ny-o2" viewBox="0 0 50 133" style="--x:42.7%;top:17.8%;--w:16.7%"><path d="M25 0V75" stroke="#a9863c" stroke-width=".7"/><circle cx="25" cy="107" r="23" fill="#fffdf6"/><path d="M6.2 94.1Q25 99.2 43.8 94.1M3.9 115.3Q25 124 46.1 115.3" fill="none" stroke="#a9863c" stroke-width=".7"/><path fill-rule="evenodd" d="M2 107a23 23 0 1 0 46 0a23 23 0 1 0 -46 0zM2.7 105.8a21.2 21.2 0 1 0 42.3 0a21.2 21.2 0 1 0 -42.3 0z" fill="#7c5e22"/><circle cx="25" cy="107" r="22.7" fill="none" stroke="#a9863c" stroke-width=".7"/><path d="M21.1 84.4v-3.7q3.9 -1.8 7.8 0v3.7z" fill="#a9863c"/><circle cx="25" cy="77.3" r="2.3" fill="none" stroke="#a9863c" stroke-width=".8"/><text x="25" y="112.9" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-weight="600" font-size="18.9" textLength="34.3" lengthAdjust="spacingAndGlyphs" fill="#1f5e30" style="font-variant-numeric:lining-nums">{Y}</text></svg><svg class="ny-o ny-o3" viewBox="0 0 44 221.7" style="--x:66%;top:38.6%;--w:14.7%"><path d="M22 0V187.6" stroke="#a9863c" stroke-width=".7"/><path d="M22 170L22.7 190.3L28.2 185.8L23.7 191.3L40 192L23.7 192.7L28.2 198.2L22.7 193.7L22 220.6L21.3 193.7L15.8 198.2L20.3 192.7L4 192L20.3 191.3L15.8 185.8L21.3 190.3Z" fill="#a9863c"/></svg>`,
  sky: `<svg viewBox="0 0 2560 420" width="2560" height="420"><g stroke="#e6d2a5" stroke-linecap="round"><path d="M681 211h0M2023 399h0M825 316h0M2190 228h0M206 84h0M2146 70h0M2131 249h0M2246 261h0M914 363h0M396 372h0M2273 371h0M220 119h0M1910 351h0M1920 300h0M2129 418h0M1874 413h0M2250 29h0M125 20h0M1777 283h0M928 397h0M541 161h0M120 211h0M1964 394h0M2441 78h0M2447 250h0M164 54h0M1544 20h0M2560 46h0M375 106h0M2087 114h0M806 255h0M1613 125h0M664 63h0M2362 98h0M194 202h0M2168 121h0M482 31h0M2200 55h0M2523 18h0M321 49h0M1753 420h0M57 35h0M2056 19h0M2070 168h0M362 250h0M1983 69h0M1787 351h0M1778 34h0M913 140h0M1849 181h0M1848 382h0M495 221h0M626 116h0M1894 79h0M1672 32h0M1666 293h0M1699 238h0M320 23h0M2393 44h0M1336 19h0M2341 50h0M2297 293h0M1488 30h0M2247 332h0M142 346h0M2447 300h0M751 144h0M702 50h0M2527 202h0M44 401h0M440 51h0M911 290h0M1941 359h0M2037 69h0M229 20h0M885 350h0M2202 105h0M974 19h0M233 385h0M2546 157h0M268 69h0M2558 360h0M2505 259h0M1767 195h0M1935 152h0M1816 281h0M838 96h0M509 111h0M2179 273h0M2064 267h0" stroke-width="1.6" opacity=".5"/><path d="M1587 19h0M581 322h0M1869 198h0M2170 191h0M183 231h0M151 197h0M2024 334h0M2221 19h0M646 339h0M485 391h0M359 150h0M631 25h0M78 410h0M768 399h0M2315 77h0M380 174h0M413 76h0M844 215h0M298 177h0M2085 402h0M1633 251h0M1517 18h0M2435 115h0M1404 22h0M2064 67h0M648 165h0M488 167h0M2474 256h0M2535 261h0M1878 286h0" stroke-width="2.6" opacity=".7"/></g></svg><i style="--x:-586px;--y:118px;--r:12px;--i:0"></i><i style="--x:-440px;--y:262px;--r:9px;--i:1"></i><i style="--x:-704px;--y:300px;--r:11px;--i:2"></i><i style="--x:-330px;--y:84px;--r:8px;--i:3"></i><i class="s8" style="--x:592px;--y:96px;--r:21px;--i:0"></i><i style="--x:440px;--y:214px;--r:10px;--i:1"></i><i style="--x:712px;--y:262px;--r:12px;--i:2"></i><i style="--x:340px;--y:74px;--r:8px;--i:3"></i><i style="--x:530px;--y:320px;--r:7px;--i:0"></i><i style="--x:-150px;--y:34px;--r:9px;--i:1"></i><i style="--x:118px;--y:52px;--r:6px;--i:2"></i><i style="--x:168px;--y:24px;--r:8px;--i:3"></i>`,
  ball: `<path d="M19 0V28.4" stroke="#a9863c" stroke-width=".8"/><circle cx="19" cy="52" r="17" fill="#fffdf6"/><path d="M5.1 42.5Q19 46.2 32.9 42.5M3.4 58.1Q19 64.6 34.6 58.1" fill="none" stroke="#a9863c" stroke-width=".7"/><path fill-rule="evenodd" d="M2 52a17 17 0 1 0 34 0a17 17 0 1 0 -34 0zM2.6 51.1a15.6 15.6 0 1 0 31.2 0a15.6 15.6 0 1 0 -31.2 0z" fill="#7c5e22"/><circle cx="19" cy="52" r="16.7" fill="none" stroke="#a9863c" stroke-width=".7"/><path d="M16.1 35.4v-2.7q2.9 -1.4 5.8 0v2.7z" fill="#a9863c"/><circle cx="19" cy="30.1" r="1.7" fill="none" stroke="#a9863c" stroke-width=".8"/><text x="19" y="56.5" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-weight="600" font-size="14.3" textLength="26" lengthAdjust="spacingAndGlyphs" fill="#1f5e30" style="font-variant-numeric:lining-nums">{Y}</text>`,
  star4: `M20 0L21.7 18.3L33.2 20L21.7 21.7L20 46L18.3 21.7L6.8 20L18.3 18.3Z`,
  star8: `M20 0L20.7 18.4L25.7 14.3L21.6 19.3L36.4 20L21.6 20.7L25.7 25.7L20.7 21.6L20 46L19.3 21.6L14.3 25.7L18.4 20.7L3.6 20L18.4 19.3L14.3 14.3L19.3 18.4Z`,
};
// </art>

const starUri = (d) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 46'%3E%3Cpath fill='%23e6d2a5' d='${d}'/%3E%3C/svg%3E")`;

// Gałązka to ::before z content:url(), a nie <img> ani tło: nie zostaje największym elementem ekranu (LCP), a gdy
// plik się nie wczyta, znika (w Safari zostaje mały „?”, jak przy zdjęciach). Wszystko jest position:absolute —
// treść strony nie przesuwa się ani o piksel.
// .ny-hero: róg zdjęcia leży w rysunku w punkcie (280, 86) z 520×440 → przesunięcie −53.85%, −19.55%; --k — skala.
// W oknach węższych niż 1110 px albo wyższych niż 900 px po lewej jest logo i tekst — gałązka przechodzi na prawy róg
// (lustro); 72px — o tyle index.html zwęża tam .hero-visual (921–1279 px).
// Telefon i tablet: w czasie akcji nad zdjęciem jest 28 px zamiast 46 (.has-ev) — gałązka schodzi niżej, żeby nie wejść
// na podkreślenie telefonu. .ny-hball: 33.57vw + 21.6px to środek przerwy między logo a językami, 22.25em (356 px) —
// węziej nie ma tam miejsca; z-index:-1 — kto powiększy sam tekst, ma przyciski języków na bombce, a nie pod nią, a dzięki
// −3px (do 374 px) przy tekście 130% widać cały rok.
const css = (v) => `.hero{overflow-x:clip}
@supports not (overflow-x:clip){.hero{overflow:hidden}}
.hero-visual,.hero-grid>:first-child{position:relative;z-index:1}
.ny-hero{--k:.96;--dy:0px;position:absolute;z-index:0;left:0;top:0;width:calc(520px*var(--k));height:calc(440px*var(--k));transform:translate(-53.85%,calc(-19.55% + var(--dy)));pointer-events:none}
.ny-hero::before,.ny-side::before{content:url(/decor/sprig-l.svg?v=${v});position:absolute;left:0;top:0;transform:scale(var(--k));transform-origin:0 0}
.ny-o{position:absolute;left:var(--x);width:calc(var(--w)*var(--b,1));margin-left:calc(var(--w)*var(--b,1)/-2);height:auto;overflow:visible;transform-origin:50% 0}
@media(max-height:800px){.ny-hero{--k:.74;--dy:3px}}
@media(max-height:760px){.ny-hero{--k:.7;--dy:9px}}
@media(max-height:680px){.ny-hero{--k:.6;--dy:20px}.ny-hero .ny-o2{--b:1.28}}
@media(max-width:1109px),(min-height:901px){.ny-hero{--k:.7;left:auto;right:calc(72px - 280px*var(--k));transform:translateY(calc(-19.55% + var(--dy)))}.ny-hero::before{transform:translateX(calc(520px*var(--k))) scale(calc(-1*var(--k)),var(--k))}.ny-hero .ny-o{left:calc(100% - var(--x))}}
@media(min-width:1110px) and (min-height:901px){.ny-hero{--k:.8}}
@media(min-width:1280px) and (min-height:901px){.ny-hero{right:calc(-280px*var(--k))}}
@media(min-width:1440px) and (min-height:901px){.ny-hero{--k:1}}
@media(min-width:1680px) and (min-height:901px){.ny-hero{--k:1.1}}
@media(max-width:920px){.ny-hero::before{content:url(/decor/sprig-m.svg?v=${v});transform:none}.ny-hero{--k:1;--dy:0px;left:0;right:auto;width:340px;height:210px;transform:translate(-18.24%,-29.52%)}.ny-hero .ny-o{display:none}.ev-stub~.ny-hero{margin-top:12px}}
@media(max-width:560px){.ev-stub~.ny-hero{display:none}}
.quiz-band{position:relative}
.ny-sky{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ny-sky svg{position:absolute;left:50%;top:0;margin-left:-1280px}
.ny-sky i{position:absolute;left:calc(50% + var(--x));top:var(--y);width:calc(var(--r)*2);height:calc(var(--r)*2.3);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);background:${starUri(ART.star4)} 0 0/100% 100% no-repeat}
.ny-sky .s8{background-image:${starUri(ART.star8)}}
.ny-side::before{content:url(/decor/sprig-r.svg?v=${v})}
.ny-side{--k:1;position:absolute;right:0;width:300px;height:430px;overflow:hidden;pointer-events:none;z-index:0}
@media(max-width:1239px){.ny-side{display:none}}
.ny-hball{display:none}
@media(min-width:22.25em) and (max-width:920px){.ny-hball{display:block;position:absolute;top:0;left:calc(33.57vw + 21.6px);width:38px;height:72px;z-index:-1;pointer-events:none;transform-origin:50% 0}}
@media(max-width:374px){.ny-hball{transform:translate(-3px,3px) scale(.9)}}
footer.site,.nav.home~footer.site{padding-bottom:0}
footer.site{overflow:hidden}
.ny-wish{margin:34px 0 0;padding:0 20px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:1.7rem;line-height:1.25;color:#7c5e22}
.ny-wish p{margin:0;font:inherit;color:inherit;letter-spacing:inherit}
.ny-wish span{display:inline-block}
.ny-wish small{display:block;margin-top:6px;font-size:.72em}
.ny-forest{height:220px;margin-top:-6px;content-visibility:auto}
.ny-forest::before{content:"";display:block;height:100%;background:url(/decor/forest.svg?v=${v}) 50% 0/1800px 320px repeat-x}
@media(max-width:560px){.ny-wish{font-size:1.45rem}.ny-forest{height:176px}.ny-forest::before{background-size:1440px 256px;background-position:78% 0}}
@media(max-width:920px){.nav.home~footer .ny-forest{height:298px}}
@media(max-width:560px){.nav.home~footer .ny-forest{height:254px}}
@media(prefers-reduced-motion:no-preference){
@keyframes ny-sw{18%{rotate:2.4deg}42%{rotate:-1.6deg}66%{rotate:.8deg}84%{rotate:-.35deg}}
@keyframes ny-tw{50%{opacity:.25}}
@keyframes ny-in{from{opacity:0}}
.ny-hero,.ny-side{animation:ny-in 1s ease-out .15s both}
.ny-o,.ny-hball{animation:ny-sw 3.8s ease-in-out .3s}.ny-o3{animation-duration:4.4s}
.quiz-band:has(.reveal.in) .ny-sky i{animation:ny-tw 1.4s ease-in-out calc(var(--i)*.2s) 2}
}
@media print,(forced-colors:active){.ny-hero,.ny-side,.ny-sky,.ny-hball,.ny-forest{display:none}}
`;

// Gotowe wstawki; v — wersja wdrożenia dla adresów rysunków. data-decor="ny" — po tym bot poznaje, że strona jest udekorowana.
export function decorParts(year, today, v) {
  const art = (s) => s.replaceAll("{Y}", String(year)), key = wishKey(today);
  return {
    css: `<style>${css(v)}</style>`,
    hero: `<div class="ny-hero" data-decor="${ID}" aria-hidden="true">${art(ART.hero)}</div>`,
    sky: `<div class="ny-sky" aria-hidden="true">${ART.sky}</div>`,
    side: `<div class="ny-side" data-decor="${ID}" aria-hidden="true">${art(ART.side)}</div>`,
    ball: `<svg class="ny-hball" viewBox="0 0 38 72" aria-hidden="true">${art(ART.ball)}</svg>`,
    foot: { pl: footHtml("pl", key), uk: footHtml("uk", key), en: footHtml("en", key) },
  };
}

// Wstawki dla tej odpowiedzi albo null. Wołać PO site.route(): odczyt soft przed nim zostałby zapamiętany w żądaniu
// i przy pustym cache strona główna pokazałaby ceny zapasowe. Wszystko powstaje tu, zanim ruszy HTMLRewriter —
// błąd w trakcie przepisywania ucinałby stronę w połowie.
export async function decorFor(request, res, api, v) {
  try {
    if (!res.body || res.status >= 500 || !/^text\/html/i.test(res.headers.get("Content-Type") || "")) return null;
    const url = new URL(request.url);
    if (PLAIN_PAGES.has(url.pathname.replace(/\/+$/, ""))) return null;
    const today = api.today(), preview = url.searchParams.get("decor") === ID;
    if (preview) return { ...decorParts(previewYear(today), today, v), preview };
    const content = await api.content({ soft: true });
    const d = decorOf(content && content.data, today);
    return d && { ...decorParts(d.year, today, v), preview };
  } catch (e) {
    console.warn(`decor: ${e && e.message}`);
    return null;
  }
}

// Dokłada wstawki do ostatniego przejścia HTMLRewritera. Gałązka idzie po zdjęciu (koniec .hero-aside): wcześniej —
// strona skakałaby na wolnym łączu, a na telefonie nie dałoby się ustąpić miejsca paskowi akcji (.ev-stub~.ny-hero).
export function dress(rewriter, parts) {
  let lang = "pl";
  const once = (fn) => {
    let done = false;
    return { element(e) { if (!done) { done = true; fn(e); } } };
  };
  const html = { html: true };
  return rewriter
    .on("html", once((e) => { lang = e.getAttribute("lang"); }))
    .on("head", once((e) => e.append(parts.css, html)))
    .on(".hero-aside", once((e) => e.append(parts.hero, html)))
    .on(".quiz-band", once((e) => e.prepend(parts.sky, html)))
    .on("header.nav", once((e) => e.append(parts.ball, html)))
    .on("header.nav:not(.home)", once((e) => e.after(parts.side, html)))
    .on("footer.site", once((e) => e.append(parts.foot[lang] || parts.foot.pl, html)));
}
