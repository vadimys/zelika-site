/* Google tag (Google Ads AW-18246998055) + Consent Mode v2 + baner zgody.
   Domyślnie WSZYSTKO denied (RODO/ePrivacy) — tag ładuje się, ale bez cookies,
   dopóki użytkownik nie kliknie „Akceptuję". Wybór trzymamy w localStorage.
   Wszystko zewnętrznym plikiem, żeby nie ruszać hashy CSP dla skryptów inline. */
(function () {
  "use strict";
  var ID = "AW-18246998055";       // Google Ads
  var GA4 = "G-F30NJ62P2X";        // Google Analytics 4 — та сама бібліотека gtag.js
  var GRANT = {
    ad_storage: "granted",
    analytics_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  };
  var DENY = {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  var choice = null;
  try { choice = localStorage.getItem("zconsent"); } catch (e) {}

  gtag("consent", "default", Object.assign({ wait_for_update: 500 }, DENY));
  if (choice === "granted") gtag("consent", "update", GRANT);
  gtag("js", new Date());
  gtag("config", ID);
  gtag("config", GA4);  // GA4 — Consent Mode (analytics_storage) керує cookies так само
  // Uwaga: samo gtag.js ładujemy STATYCZNYM tagiem w <head> (zaraz po tym pliku),
  // żeby detektor Google widział go w źródle strony. Ten plik (synchroniczny)
  // ustawia zgodę „denied" ZANIM async gtag.js się wykona.

  // Styl banera (style-src 'unsafe-inline' pokrywa wstrzyknięty <style>).
  // Telefon (≤600px): niski pasek — 2 linijki tekstu + przyciski obok siebie, żeby
  // nie zasłaniał przycisku rezerwacji na pierwszym ekranie.
  var css =
    "#zconsent-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#fffdf6;border-top:1px solid rgba(169,134,60,.3);box-shadow:0 -6px 24px rgba(31,94,48,.12);padding:14px 20px calc(14px + env(safe-area-inset-bottom));display:flex;gap:18px;align-items:center;justify-content:center;flex-wrap:wrap;font-family:'Jost',system-ui,sans-serif;font-weight:300;color:#272b22;font-size:.9rem}" +
    "#zconsent-bar .zc-txt{max-width:700px;line-height:1.5}" +
    "#zconsent-bar .zc-btns{display:flex;gap:10px;flex-shrink:0}" +
    "#zconsent-bar button{cursor:pointer;font-family:inherit;font-size:.85rem;letter-spacing:.02em;padding:10px 24px;border-radius:999px;border:1px solid #1f5e30;transition:.25s}" +
    "#zconsent-bar .zc-acc{background:#1f5e30;color:#fff}" +
    "#zconsent-bar .zc-acc:hover{background:#2f7d44}" +
    "#zconsent-bar .zc-rej{background:transparent;color:#1f5e30}" +
    "#zconsent-bar .zc-rej:hover{background:rgba(31,94,48,.08)}" +
    "@media(max-width:600px){#zconsent-bar{gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));font-size:.8rem}#zconsent-bar .zc-txt{line-height:1.4;text-align:center}#zconsent-bar .zc-btns{width:100%}#zconsent-bar button{flex:1;padding:8px 12px;font-size:.82rem}}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // Wysokość banera → zmienna CSS --zc-h na <html> (przycisk czatu i pasek „Umów wizytę"
  // stają NAD banerem, zamiast go zasłaniać) + zdarzenie „zconsent:bar" dla /nav.js.
  var ro = null;
  function publishHeight(bar) {
    var h = bar && bar.isConnected ? Math.ceil(bar.getBoundingClientRect().height) : 0;
    var root = document.documentElement;
    if (h) root.style.setProperty("--zc-h", h + "px");
    else root.style.removeProperty("--zc-h");
    try { window.dispatchEvent(new CustomEvent("zconsent:bar", { detail: { h: h } })); } catch (e) {}
  }
  function onResize() { publishHeight(document.getElementById("zconsent-bar")); }

  // Po odmowie tag przestaje używać swoich plików cookie, ale ich nie usuwa — robi to strona.
  // Tag zapisuje je na najwyższej możliwej domenie, stąd kasowanie na bieżącej i na nadrzędnych.
  function clearGoogleCookies() {
    try {
      var host = location.hostname.split("."), domains = [""];
      for (var i = 0; i < host.length - 1; i++) domains.push("; domain=" + host.slice(i).join("."));
      document.cookie.split("; ").forEach(function (pair) {
        var name = pair.split("=")[0];
        if (!/^_(ga|gac|gcl)(_|$)/.test(name)) return;
        domains.forEach(function (d) { document.cookie = name + "=; path=/; max-age=0" + d; });
      });
      localStorage.removeItem("_gcl_ls");
    } catch (e) {}
  }

  // Odmowa też idzie do tagu — inaczej po wycofaniu zgody („Cookies" w stopce)
  // na otwartej stronie tag działałby dalej ze zgodą, aż do przeładowania.
  function deny() {
    gtag("consent", "update", DENY);
    // Tag, który dopiero się ładuje, odtworzyłby z kolejki wcześniejszą zgodę.
    try { dataLayer.forEach(function (cmd) { if (cmd && cmd[2] === GRANT) cmd[2] = DENY; }); } catch (e) {}
    clearGoogleCookies();
  }

  // Zapisana odmowa działa też przy otwarciu strony, po „Wstecz" do strony otwartej
  // przed odmową i w innych kartach — stamtąd tag zapisałby pliki od nowa.
  function denied() {
    try { return localStorage.getItem("zconsent") === "denied"; } catch (e) { return false; }
  }
  if (denied()) clearGoogleCookies();
  window.addEventListener("pageshow", function (e) { if (e.persisted && denied()) deny(); });
  window.addEventListener("storage", function (e) { if (e.key === "zconsent" && denied()) deny(); });

  function setConsent(v) {
    try { localStorage.setItem("zconsent", v); } catch (e) {}
    if (v === "granted") gtag("consent", "update", GRANT);
    else deny();
    var bar = document.getElementById("zconsent-bar");
    if (bar) bar.remove();
    if (ro) { ro.disconnect(); ro = null; }
    window.removeEventListener("resize", onResize);
    publishHeight(null);
  }

  // Baner w języku strony (html[lang] ustawia worker) — ta sama treść w trzech wersjach.
  var TEXT = {
    pl: {
      label: "Zgoda na pliki cookie",
      info: "Używamy plików cookie do analityki i reklam — tylko za Twoją zgodą. Szczegóły w",
      policy: "Polityce prywatności",
      accept: "Akceptuję",
      reject: "Odrzucam",
    },
    uk: {
      label: "Згода на файли cookie",
      info: "Використовуємо cookie для аналітики й реклами — лише з вашої згоди. Деталі в",
      policy: "Політиці конфіденційності",
      accept: "Приймаю",
      reject: "Відхиляю",
    },
    en: {
      label: "Cookie consent",
      info: "We use cookies for analytics and advertising — only with your consent. Details in the",
      policy: "Privacy Policy",
      accept: "Accept",
      reject: "Reject",
    },
  };

  function showBanner() {
    if (document.getElementById("zconsent-bar")) return;
    var t = TEXT[document.documentElement.lang] || TEXT.pl;
    var bar = document.createElement("div");
    bar.id = "zconsent-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", t.label);
    bar.innerHTML =
      '<div class="zc-txt">' + t.info + ' <a href="/prywatnosc" style="color:#1f5e30;text-decoration:underline">' + t.policy + "</a>.</div>" +
      '<div class="zc-btns"><button type="button" class="zc-acc">' + t.accept + '</button><button type="button" class="zc-rej">' + t.reject + "</button></div>";
    document.body.appendChild(bar);
    bar.querySelector(".zc-acc").addEventListener("click", function () { setConsent("granted"); });
    bar.querySelector(".zc-rej").addEventListener("click", function () { setConsent("denied"); });
    publishHeight(bar);
    if (typeof window.ResizeObserver === "function") {
      ro = new ResizeObserver(onResize);
      ro.observe(bar);
    } else {
      window.addEventListener("resize", onResize);
    }
  }

  function init() {
    // Link „Cookies" w stopce → pozwala zmienić wybór.
    var links = document.querySelectorAll("[data-cookies]");
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function (e) {
        e.preventDefault();
        try { localStorage.removeItem("zconsent"); } catch (_) {}
        showBanner();
      });
    }
    if (!choice) showBanner();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
