// node --test tools/decor/decor.test.mjs   (Node 22.7+)
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { decorFor, decorOf, decorParts, dress, previewYear, wishKey } from "../../decor.js";

const SEASON = { id: "ny", on: true, starts_on: "2026-12-01", ends_on: "2027-01-06" };
const at = (today, patch = {}) => decorOf({ decor: { ...SEASON, ...patch } }, today);

test("sezon: od pierwszego do ostatniego dnia włącznie, rok — z końca sezonu", () => {
  assert.equal(at("2026-11-30"), null);
  assert.deepEqual(at("2026-12-01"), { year: 2027 });
  assert.deepEqual(at("2026-12-31"), { year: 2027 });
  assert.deepEqual(at("2027-01-06"), { year: 2027 });
  assert.equal(at("2027-01-07"), null);
});

test("każda wada danych wyłącza dekoracje", () => {
  const broken = [
    { on: false }, { on: "true" }, { on: 1 }, { on: undefined }, { id: "xmas" }, { id: undefined },
    { starts_on: "2026-11-31" }, { starts_on: "" }, { starts_on: null }, { starts_on: 20261201 }, { starts_on: "2026-12-01T00:00" },
    { ends_on: "2027-13-01" }, { ends_on: "2027-1-6" }, { ends_on: undefined }, { ends_on: ["2027-01-06"] },
    { starts_on: "2027-01-06", ends_on: "2026-12-01" },
    { starts_on: "2026-11-21" }, // 46 dni
  ];
  for (const patch of broken) assert.equal(at("2026-12-23", patch), null, JSON.stringify(patch));
  assert.deepEqual(at("2026-12-23", { starts_on: "2026-11-22" }), { year: 2027 }); // 45 dni — jeszcze dobrze

  const throwing = { get decor() { throw new Error("bum"); } };
  for (const content of [undefined, null, {}, [], "ny", { decor: null }, { decor: "ny" }, { decor: [] }, { decor: true }, throwing]) {
    assert.equal(decorOf(content, "2026-12-23"), null);
  }
  for (const today of [undefined, "", "dziś", "2026-12-32"]) assert.equal(at(today), null);
});

test("życzenia zmieniają się 27 grudnia i 1 stycznia", () => {
  const keys = { "2026-12-01": "xmas", "2026-12-26": "xmas", "2026-12-27": "dec", "2026-12-31": "dec", "2027-01-01": "jan", "2027-01-06": "jan", "2027-01-10": "jan", "2026-07-10": "xmas" };
  for (const [day, key] of Object.entries(keys)) assert.equal(wishKey(day), key, day);
});

test("podgląd: rok najbliższego 6 stycznia", () => {
  assert.equal(previewYear("2026-12-23"), 2027);
  assert.equal(previewYear("2027-01-06"), 2027);
  assert.equal(previewYear("2027-01-07"), 2028);
});

const text = (html) => html.replace(/<[^>]+>/g, "|").replace(/&nbsp;/g, " ").replace(/[| ]*\|[| ]*/g, "|").replace(/^\||\|$/g, "");
test("teksty życzeń w trzech językach", () => {
  const want = {
    "2026-12-23": { pl: "Spokojnych Świąt|i dobrego Nowego Roku|życzy Anna", uk: "Світлого Різдва|й доброго Нового року|бажає Анна", en: "Wishing you a peaceful Christmas|and a happy New Year|Anna" },
    "2026-12-28": { pl: "Wszystkiego dobrego|w nowym roku|życzy Anna", uk: "Тепла й спокою|в новому році|бажає Анна", en: "Warm wishes|for the New Year|Anna" },
    "2027-01-02": { pl: "Dobrego Nowego Roku|życzy Anna", uk: "Доброго Нового року|бажає Анна", en: "Happy New Year|Anna" },
  };
  for (const [day, langs] of Object.entries(want)) {
    const { foot } = decorParts(2027, day, "v1");
    assert.deepEqual(Object.keys(foot), ["pl", "uk", "en"]);
    for (const [lang, t] of Object.entries(langs)) {
      assert.equal(text(foot[lang]), t);
      assert.match(foot[lang], /^<div class="ny-wish" data-nosnippet>/); // na <p> Google tego nie czyta
    }
  }
});

test("wstawki: rok z danych, adresy z wersją, znacznik dla bota, żadnych skryptów", () => {
  const p = decorParts(2031, "2030-12-10", "abc123"), all = [p.css, p.hero, p.sky, p.side, p.ball, ...Object.values(p.foot)].join("");
  assert.equal(all.match(/>2031</g).length, 3); // strona główna, podstrony, nagłówek telefonu
  assert.doesNotMatch(all, /2027|\{Y\}|undefined|NaN|<script|\son\w+=/);
  const urls = [...all.matchAll(/url\((\/decor\/[^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(urls.map((u) => u.replace("/decor/", "")).sort(), ["forest.svg?v=abc123", "sprig-l.svg?v=abc123", "sprig-m.svg?v=abc123", "sprig-r.svg?v=abc123"]);
  for (const u of urls) assert.ok(fs.existsSync(new URL("../.." + u.split("?")[0], import.meta.url)), u);
  assert.match(p.hero, /data-decor="ny"/);
  assert.match(p.side, /data-decor="ny"/);
  for (const part of [p.hero, p.sky, p.side, p.ball]) assert.match(part, /aria-hidden="true"/);
});

const HTML = { headers: { "Content-Type": "text/html; charset=utf-8" } };
const page = (status = 200, init = HTML) => new Response("<html></html>", { status, ...init });
const api = (content, today = "2026-12-23") => ({ today: () => today, calls: 0, async content(o) { this.calls++; this.opts = o; if (content instanceof Error) throw content; return { data: content }; } });
const ask = (path, res = page(), a = api({ decor: SEASON })) => decorFor(new Request("https://example.test" + path), res, a, "v1");

test("dress: każda wstawka raz, na swoim miejscu, życzenia w języku strony", () => {
  const p = decorParts(2027, "2026-12-23", "v1");
  for (const [attr, lang] of [["pl", "pl"], ["uk", "uk"], ["en", "en"], ["de", "pl"], [null, "pl"]]) {
    const handlers = [], put = [];
    dress({ on(selector, h) { handlers.push([selector, h]); return this; } }, p);
    for (const [selector, h] of handlers) {
      const spot = (how) => (html, opts) => { assert.deepEqual(opts, { html: true }); put.push([selector, how, html]); };
      const el = { getAttribute: () => attr, append: spot("append"), prepend: spot("prepend"), after: spot("after") };
      h.element(el);
      h.element(el); // drugi taki element na stronie zostaje bez wstawki
    }
    assert.deepEqual(put, [
      ["head", "append", p.css],
      [".hero-aside", "append", p.hero],
      [".quiz-band", "prepend", p.sky],
      ["header.nav", "append", p.ball],
      ["header.nav:not(.home)", "after", p.side],
      ["footer.site", "append", p.foot[lang]],
    ]);
  }
});

test("szablony strony mają miejsca, w które dress wstawia dekoracje", () => {
  const read = (name) => fs.readFileSync(new URL("../../" + name, import.meta.url), "utf8");
  const home = read("index.html"), worker = read("worker.js");
  for (const mark of ['<div class="hero-aside">', '<section class="quiz-band">']) assert.equal(home.split(mark).length, 2, mark);
  for (const mark of ['<header class="nav${home ? " home" : ""}"', '<footer class="site">']) assert.ok(worker.includes(mark), mark);
});

test("decorFor: tylko strony HTML poniżej 500, bez polityki prywatności", async () => {
  assert.equal((await ask("/")).preview, false);
  assert.ok(await ask("/nie-ma", page(404)));
  assert.equal(await ask("/prywatnosc"), null);
  assert.equal(await ask("/prywatnosc/?decor=ny"), null);
  assert.equal(await ask("/", page(503)), null);
  assert.equal(await ask("/sitemap.xml", page(200, { headers: { "Content-Type": "application/xml" } })), null);
  assert.equal(await ask("/", new Response(null, { status: 301, ...HTML })), null);
});

test("decorFor: dane czytamy bez czekania na bota, błąd albo brak danych → zwykła strona", async () => {
  const a = api({ decor: SEASON });
  await ask("/", page(), a);
  assert.deepEqual([a.calls, a.opts], [1, { soft: true }]);
  assert.equal(await ask("/", page(), api({ decor: null })), null);
  assert.equal(await ask("/", page(), api(null)), null);
  assert.equal(await ask("/", page(), api(new Error("bot leży"))), null);
  assert.equal(await ask("/", page(), api({ decor: SEASON }, "2027-01-07")), null);
});

test("podgląd ?decor=ny działa bez danych z bota i poza sezonem", async () => {
  const a = api(new Error("bot leży"), "2026-07-10"), p = await ask("/uk/?decor=ny", page(), a);
  assert.equal(p.preview, true);
  assert.equal(a.calls, 0);
  assert.match(p.hero, />2027</);
  assert.equal(await ask("/?decor=0", page(), api({ decor: null })), null);
});
