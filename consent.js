// Google Analytics only with the visitor's consent. Until someone says yes, nothing is loaded from or sent to
// Google; gtag() calls made before that (events) wait in dataLayer and only go out after a yes. The choice is
// kept for a year in a cookie on .fizzl.eu, so it holds on every fizzl.eu site (localStorage as a fallback).
// Same file on fizzl.eu and its subsites.
(() => {
  const ID = "G-VR5FFHGPF9", NAME = "fizzl_analytics", YEAR = 31536000;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  const read = () => {
    const m = document.cookie.match(/(?:^|;\s*)fizzl_analytics=(yes|no)/);
    if (m) return m[1];
    try { return localStorage.getItem(NAME); } catch (e) { return null; }
  };
  const save = (v) => {
    const domain = /(^|\.)fizzl\.eu$/.test(location.hostname) ? "; domain=.fizzl.eu" : "";
    document.cookie = `${NAME}=${v}; max-age=${YEAR}; path=/; SameSite=Lax; Secure${domain}`;
    try { localStorage.setItem(NAME, v); } catch (e) {}
  };
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    window.gtag("js", new Date());
    window.gtag("config", ID);
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  };
  const choice = read();
  if (choice === "yes") return load();
  if (choice === "no") return;

  const TEXT = {
    en: ["Count your visit with Google Analytics (cookies)?", "Yes", "No", "Privacy"],
    nl: ["Je bezoek tellen met Google Analytics (cookies)?", "Ja", "Nee", "Privacy"],
  };
  // A slim bar: one or two lines of text with Yes and No beside it, so it never covers the page (3 Nov 2026).
  const CSS = ".consent-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:9996;max-width:560px;margin:0 auto;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;border:1px solid rgba(97,245,195,.28);border-radius:12px;background:rgba(2,7,8,.96);color:#dfe8e6;font:13px/1.35 \"IBM Plex Sans\",system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45)}.consent-bar p{margin:0;flex:1 1 auto;min-width:0}.consent-bar a{color:#61f5c3;font-size:12px;margin-left:6px;white-space:nowrap}.consent-bar button{flex:none;min-width:52px;padding:8px 14px;border:1px solid #61f5c3;border-radius:999px;background:transparent;color:#61f5c3;font:600 12px/1 \"IBM Plex Sans\",system-ui,sans-serif;cursor:pointer}.consent-bar button:hover,.consent-bar button:focus-visible{background:#61f5c3;color:#02100c}body:has(.consent-bar) .fx-dock{bottom:76px}";
  const show = () => {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    const bar = document.createElement("div");
    bar.className = "consent-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Google Analytics");
    bar.innerHTML = '<p><span></span><a href="https://wallet.fizzl.eu/privacy#website" target="_blank" rel="noopener"></a></p><button type="button" data-v="yes"></button><button type="button" data-v="no"></button>';
    // Yes and No look the same: saying no is as easy as saying yes.
    const render = () => {
      const t = TEXT[document.documentElement.lang === "nl" ? "nl" : "en"];
      bar.querySelector("p span").textContent = t[0];
      bar.querySelector('[data-v="yes"]').textContent = t[1];
      bar.querySelector('[data-v="no"]').textContent = t[2];
      bar.querySelector("a").textContent = t[3];
    };
    render();
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    bar.addEventListener("click", (e) => {
      const v = e.target.closest("button") && e.target.closest("button").dataset.v;
      if (!v) return;
      save(v);
      bar.remove();
      if (v === "yes") load();
    });
    document.body.appendChild(bar);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
  else show();
})();
