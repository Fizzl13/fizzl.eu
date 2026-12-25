// Phone menu: on small screens the site links (the element marked data-menu) fold into a ☰ button
// in the bar that holds them, and open as a full-width list. Same file on fizzl.eu and its subsites.
(() => {
  const links = document.querySelector("[data-menu]");
  if (!links) return;
  const bar = links.closest("header, nav.fizzl-global-nav, body > nav") || links.parentElement;
  const nl = () => document.documentElement.lang === "nl";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "menu-toggle";
  if (!links.id) links.id = "site-menu";
  btn.setAttribute("aria-controls", links.id);
  btn.innerHTML = "<span></span><span></span><span></span>";
  const set = (open) => {
    document.documentElement.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? (nl() ? "Menu sluiten" : "Close menu") : "Menu");
  };
  set(false);
  bar.appendChild(btn);
  // Opened from the keyboard (detail 0): on to the first link, which stands before the button in the page.
  btn.addEventListener("click", (e) => { const open = btn.getAttribute("aria-expanded") !== "true"; set(open); if (open && e.detail === 0) links.querySelector("a")?.focus(); });
  links.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; const back = document.documentElement.classList.contains("menu-open") && links.contains(document.activeElement); set(false); if (back) btn.focus(); });
  // More (wide screens): opens under the mouse, on a click or tap and from the keyboard. A click keeps it open when the
  // mouse leaves. Closes on Escape, on a link in it and on a click elsewhere.
  const more = links.querySelector(".nav-more > button");
  if (more) {
    const box = more.parentElement;
    const wide = () => getComputedStyle(btn).display === "none";
    let kept = false;
    const isOpen = () => more.getAttribute("aria-expanded") === "true";
    const show = (on) => { more.setAttribute("aria-expanded", String(on)); if (!on) kept = false; };
    more.addEventListener("click", () => { if (isOpen() && kept) show(false); else { show(true); kept = true; } });
    box.addEventListener("mouseenter", () => { if (wide() && matchMedia("(hover:hover)").matches) show(true); });
    box.addEventListener("mouseleave", () => { if (!kept && !(document.activeElement !== more && box.contains(document.activeElement))) show(false); });
    box.addEventListener("click", (e) => { if (e.target.closest("a")) show(false); });
    box.addEventListener("focusout", (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) show(false); });
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) show(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !isOpen()) return;
      const inside = box.contains(document.activeElement);
      show(false);
      if (inside) more.focus();
    });
  }
  addEventListener("resize", () => { if (getComputedStyle(btn).display === "none") set(false); });
})();

// A box that scrolls (code, a wide table) can be reached with the Tab key, so the arrow keys move it: not every browser
// does that by itself. Only while it really scrolls, and not when something in it can be reached already.
(() => {
  const nl = () => document.documentElement.lang === "nl";
  const fix = () => {
    for (const box of document.querySelectorAll("pre,code,div,table")) {
      const over = box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1;
      if (!over && !box.dataset.scrolls) continue;
      const style = getComputedStyle(box);
      const on = over && [style.overflowX, style.overflowY].some((o) => o === "auto" || o === "scroll") && box.clientWidth > 0;
      if (on && !box.dataset.scrolls && !box.hasAttribute("tabindex") && !box.querySelector("a[href],button,input,select,textarea,summary,[tabindex]")) {
        box.dataset.scrolls = "1";
        box.tabIndex = 0;
        if (box.tagName !== "TABLE" && !box.hasAttribute("role") && !box.hasAttribute("aria-label")) {
          box.dataset.scrolls = "2";
          box.setAttribute("role", "group");
          const table = box.querySelector("table");
          box.setAttribute("aria-label", nl() ? (table ? "Tabel, schuift" : "Tekst, schuift") : (table ? "Table, scrolls" : "Text, scrolls"));
        }
      } else if (!on && box.dataset.scrolls && box !== document.activeElement) {
        box.removeAttribute("tabindex");
        if (box.dataset.scrolls === "2") { box.removeAttribute("role"); box.removeAttribute("aria-label"); }
        delete box.dataset.scrolls;
      }
    }
  };
  let wait;
  const soon = () => { clearTimeout(wait); wait = setTimeout(fix, 300); };
  if (document.readyState === "complete") soon(); else addEventListener("load", soon);
  addEventListener("resize", soon);
  document.addEventListener("click", soon);
})();
