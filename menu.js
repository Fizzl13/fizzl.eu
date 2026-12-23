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
