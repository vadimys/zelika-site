// node --test tools/consent/consent.test.mjs   (Node 22.7+)
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const SRC = fs.readFileSync(new URL("../../consent.js", import.meta.url), "utf8");
const GOOGLE = ["_ga", "_ga_F30NJ62P2X", "_gcl_au", "_gcl_aw", "_gac_gb_X"];
const OTHER = ["_gaz", "x_ga", "sesja"];
const SIGNALS = ["ad_storage", "analytics_storage", "ad_user_data", "ad_personalization"];

// Atrapa przeglądarki. Plik cookie znika tylko wtedy, gdy zgadza się nazwa, domena i ścieżka — jak w prawdziwej.
function page({ host = "zelika.pl", domain = "." + host, saved = {}, blocked = false, dataLayer } = {}) {
  let jar = [...GOOGLE, ...OTHER].map((name) => ({ name, domain })), bar = null;
  const store = new Map(Object.entries(saved)), clicks = {}, on = {};
  const button = (key) => ({ addEventListener: (_, fn) => { clicks[key] = fn; } });
  const element = () => ({ setAttribute() {}, querySelector: button, remove() { bar = null; }, getBoundingClientRect: () => ({ height: 60 }) });
  const localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const w = {
    dataLayer, location: { hostname: host },
    get localStorage() { if (blocked) throw new Error("SecurityError"); return localStorage; },
    addEventListener: (type, fn) => (on[type] ||= []).push(fn), removeEventListener() {}, dispatchEvent() {},
    document: {
      readyState: "complete", head: { appendChild() {} }, body: { appendChild: (el) => { bar = el; } },
      documentElement: { lang: "pl", style: { setProperty() {}, removeProperty() {} } },
      createElement: element, getElementById: () => bar, querySelectorAll: () => [button("cookies")],
      get cookie() { return jar.map((c) => c.name + "=1").join("; "); },
      set cookie(text) {
        const [pair, ...attrs] = text.split(/;\s*/), at = Object.fromEntries(attrs.map((a) => a.split("=")));
        if (at.path !== "/" || at["max-age"] !== "0") return;
        jar = jar.filter((c) => c.name !== pair.split("=")[0] || c.domain !== (at.domain ? "." + at.domain : ""));
      },
    },
  };
  w.window = w;
  vm.runInNewContext(SRC, w);
  return {
    click: (key) => clicks[key]({ preventDefault() {} }),
    fire: (type, event = {}) => (on[type] || []).forEach((fn) => fn(event)),
    save: (k, v) => store.set(k, v),
    cookies: () => jar.map((c) => c.name),
    storage: () => Object.fromEntries(store),
    bar: () => !!bar,
    // polecenia zgody w kolejce, po kolei: "default denied", "update granted"… (dwie wartości naraz = sygnały się różnią)
    consent: () => Array.from(w.dataLayer).filter((a) => a && a[0] === "consent")
      .map((a) => [a[1], ...new Set(SIGNALS.map((k) => a[2][k]))].join(" ")),
  };
}

test("odmowa po zgodzie: pliki cookie Google znikają, inne zostają", () => {
  const p = page({ saved: { zconsent: "granted", _gcl_ls: "{}", inne: "1" } });
  assert.deepEqual(p.cookies(), [...GOOGLE, ...OTHER]);
  p.click("cookies"); p.click(".zc-rej");
  assert.deepEqual(p.cookies(), OTHER);
  assert.deepEqual(p.storage(), { inne: "1", zconsent: "denied" });
  assert.equal(p.consent().at(-1), "update denied");
});

test("znikają też pliki bez domeny i na domenie nadrzędnej (adres podglądu)", () => {
  for (const [host, domain] of [["zelika.pl", ""], ["fix-x.vadimzelinshy.workers.dev", ".vadimzelinshy.workers.dev"]]) {
    const p = page({ host, domain, saved: { zconsent: "granted" } });
    p.click("cookies"); p.click(".zc-rej");
    assert.deepEqual(p.cookies(), OTHER, host);
  }
});

test("zapisana odmowa: stare pliki znikają przy otwarciu strony", () => {
  const p = page({ saved: { zconsent: "denied", _gcl_ls: "{}" } });
  assert.deepEqual(p.cookies(), OTHER);
  assert.deepEqual(p.storage(), { zconsent: "denied" });
  // i nic poza tym: bez banera i bez dodatkowych poleceń dla tagu
  p.fire("pageshow", { persisted: false }); p.fire("storage", { key: "inne" });
  assert.equal(p.bar(), false);
  assert.deepEqual(p.consent(), ["default denied"]);
});

test("zgoda i brak wyboru niczego nie kasują", () => {
  for (const saved of [{ zconsent: "granted", _gcl_ls: "{}" }, { _gcl_ls: "{}" }]) {
    const p = page({ saved });
    p.fire("pageshow", { persisted: true }); p.fire("storage", { key: "inne" });
    assert.deepEqual(p.cookies(), [...GOOGLE, ...OTHER]);
    p.click("cookies"); p.click(".zc-acc");
    assert.deepEqual(p.cookies(), [...GOOGLE, ...OTHER]);
    assert.equal(p.storage()._gcl_ls, "{}");
    assert.equal(p.consent().at(-1), "update granted");
  }
});

test("odmowa, zanim tag się załaduje: w kolejce nie ma już zgody", () => {
  const p = page({ dataLayer: [null, { event: "obcy" }] });
  p.click(".zc-acc"); p.click("cookies"); p.click(".zc-rej");
  assert.deepEqual(p.consent(), ["default denied", "update denied", "update denied"]);
  p.click("cookies"); p.click(".zc-acc");
  assert.equal(p.consent().at(-1), "update granted");
});

test("odmowa w innej karcie i „Wstecz” do strony otwartej przed odmową", () => {
  for (const event of ["storage", "pageshow"]) {
    const p = page({ saved: { zconsent: "granted" } });
    p.save("zconsent", "denied");
    p.fire(event, { persisted: true, key: "zconsent", newValue: "denied" });
    assert.equal(p.consent().at(-1), "update denied", event);
    assert.deepEqual(p.cookies(), OTHER, event);
  }
});

test("spóźniona wiadomość o odmowie z innej karty nie cofa nowszej zgody", () => {
  const p = page({ saved: { zconsent: "granted" } });
  p.fire("storage", { key: "zconsent", newValue: "denied" });
  assert.deepEqual(p.cookies(), [...GOOGLE, ...OTHER]);
  assert.equal(p.consent().at(-1), "update granted");
});

test("zablokowany localStorage nie psuje odmowy", () => {
  const p = page({ blocked: true });
  p.click(".zc-acc"); p.click("cookies"); p.click(".zc-rej");
  assert.equal(p.bar(), false);
  assert.deepEqual(p.cookies(), OTHER);
});
