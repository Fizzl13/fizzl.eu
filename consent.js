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
    en: ["This site counts visits with Google Analytics, which uses cookies. Is that OK?", "Yes", "No", "Privacy"],
    nl: ["Deze site telt bezoeken met Google Analytics, dat cookies gebruikt. Is dat goed?", "Ja", "Nee", "Privacy"],
  };
  const CSS = ".consent-bar{position:fixed;left:16px;right:16px;bottom:16px;z-index:9996;max-width:620px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;padding:14px 16px;border:1px solid rgba(97,245,195,.28);border-radius:14px;background:rgba(2,7,8,.97);color:#dfe8e6;font:14px/1.5 \"DM Sans\",system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.5)}.consent-bar p{margin:0;flex:1 1 260px}.consent-bar a{color:#61f5c3;font-size:13px}.consent-bar button{min-width:64px;padding:9px 18px;border:1px solid #61f5c3;border-radius:999px;background:transparent;color:#61f5c3;font:600 13px/1 \"DM Sans\",system-ui,sans-serif;cursor:pointer}.consent-bar button:hover,.consent-bar button:focus-visible{background:#61f5c3;color:#02100c}";
  const show = () => {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    const bar = document.createElement("div");
    bar.className = "consent-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Google Analytics");
    bar.innerHTML = '<p></p><a href="https://wallet.fizzl.eu/privacy#website" target="_blank" rel="noopener"></a><button type="button" data-v="yes"></button><button type="button" data-v="no"></button>';
    // Yes and No look the same: saying no is as easy as saying yes.
    const render = () => {
      const t = TEXT[document.documentElement.lang === "nl" ? "nl" : "en"];
      bar.querySelector("p").textContent = t[0];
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
