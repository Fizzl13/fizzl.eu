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
  addEventListener("resize", () => { if (getComputedStyle(btn).display === "none") set(false); });
})();
