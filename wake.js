// The live demos run on Render's free plan and sleep when nobody uses them; waking one takes up to a minute.
// So each demo is woken as soon as its link (or an element with data-wake="<url>") comes into view or is
// pointed at, once per page view, and is usually awake by the time the visitor clicks.
(() => {
  const woken = new Set();
  const wake = (url) => {
    try {
      const origin = new URL(url).origin;
      if (woken.has(origin)) return;
      woken.add(origin);
      fetch(origin + "/", { mode: "no-cors", cache: "no-store" }).catch(() => {});
    } catch (e) {}
  };
  const targets = [...document.querySelectorAll('a[href*=".onrender.com"], [data-wake]')];
  const urlOf = (el) => el.dataset.wake || el.href;
  if (!targets.length) return;
  for (const el of targets) el.addEventListener("pointerenter", () => wake(urlOf(el)), { once: true });
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { wake(urlOf(e.target)); io.unobserve(e.target); }
  }, { rootMargin: "300px" });
  targets.forEach((el) => io.observe(el));
})();
