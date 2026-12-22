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
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  // More (wide screens): opens on a click or tap as well as under the mouse, closes on Escape or a click elsewhere.
  const more = links.querySelector(".nav-more > button");
  if (more) {
    const show = (on) => more.setAttribute("aria-expanded", String(on));
    more.addEventListener("click", () => show(more.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("click", (e) => { if (!more.parentElement.contains(e.target)) show(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || more.getAttribute("aria-expanded") !== "true") return;
      show(false); more.focus();
    });
    more.parentElement.addEventListener("focusout", (e) => { if (e.relatedTarget && !more.parentElement.contains(e.relatedTarget)) show(false); });
  }
  addEventListener("resize", () => { if (getComputedStyle(btn).display === "none") set(false); });
})();
