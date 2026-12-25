// The six stories of fizzl.eu/lost-answer/ as one stage: pick a story, and its steps fly as bubbles between the agent, the
// service and the chain. A step is a list item in the page: data-go (from, to), data-b (what flies), data-lost (it pops halfway),
// data-put (what lies in which bowl from then on, "chain:pay agent:answer"; with a - what is gone, from the start of the step). Without this script the page says it all as text.
(() => {
  const box = document.querySelector(".stories");
  if (!box || !Element.prototype.animate) return document.documentElement.classList.remove("js");
  const stories = [...box.querySelectorAll(".story")], still = matchMedia("(prefers-reduced-motion:reduce)");
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const drop = (kind, cls = "drop") => { const e = el("i", cls); e.dataset.b = kind; return e; };

  const picks = el("div", "picks"), stage = el("div", "stage"), replay = el("button", "replay");
  picks.setAttribute("role", "group"); picks.setAttribute("aria-label", "Pick what goes wrong");
  replay.type = "button";
  const icons = {
    agent: '<path d="M12 3v3M6 7h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9 11.5v1.5M15 11.5v1.5M9.5 15.5h5"/>',
    shop: '<path d="M12 3l7.5 2.8v5.4c0 4.4-3 8-7.5 9.8-4.5-1.8-7.5-5.4-7.5-9.8V5.8zM8.5 12l2.5 2.5 4.5-5"/>',
    chain: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  };
  const spots = {};
  for (const [name, x, label] of [["agent", 16, "Your agent"], ["shop", 50, "Fizzl"], ["chain", 84, "The chain"]]) {
    const spot = el("div", "spot"), bowl = el("div", "bowl");
    spot.style.setProperty("--x", `${x}%`);
    bowl.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
    spot.append(bowl, el("b", "", label));
    stage.append(spot);
    spots[name] = bowl;
  }
  for (const s of stories) {
    const b = el("button", "", s.querySelector("h3").textContent);
    b.type = "button";
    b.addEventListener("click", () => { show(s); play(s); });
    s.pick = b;
    picks.append(b);
  }
  stage.append(replay);
  box.prepend(picks, stage);
  box.classList.add("live");

  let run = 0, now = stories[0], playing = false;
  const label = (on) => { playing = on; replay.textContent = on ? "Skip to the end" : "Play it again"; replay.hidden = still.matches; };
  replay.addEventListener("click", () => (playing ? finish(now) : play(now)));

  function show(story) {
    now = story;
    for (const s of stories) { s.hidden = s !== story; s.pick.setAttribute("aria-pressed", s === story); }
  }
  const words = (li) => (li.dataset.put || "").split(" ").filter(Boolean).map((w) => ({ gone: w[0] === "-", where: w.replace("-", "").split(":")[0], what: w.split(":")[1] }));
  const put = (li) => { for (const w of words(li)) if (!w.gone) spots[w.where].append(drop(w.what)); };
  const take = (li) => { for (const w of words(li)) if (w.gone) spots[w.where].querySelector(`[data-b=${w.what}]`)?.remove(); };
  function clear(story) {
    for (const e of stage.querySelectorAll(".fly,.bit")) e.remove();
    for (const bowl of Object.values(spots)) { for (const d of bowl.querySelectorAll(".drop")) d.remove(); bowl.classList.remove("on"); }
    for (const li of story.querySelectorAll(".steps li")) li.className = "";
  }
  function finish(story) {
    run++;
    clear(story);
    for (const li of story.querySelectorAll(".steps li")) { li.className = "past"; take(li); put(li); }
    label(false);
  }

  const middle = (bowl) => { const a = bowl.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: a.left - s.left - stage.clientLeft + a.width / 2, y: a.top - s.top - stage.clientTop + a.height / 2 }; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function fly(li, mine) {
    const [from, to] = li.dataset.go.split(" "), a = middle(spots[from]), b = middle(spots[to]), lost = "lost" in li.dataset;
    const f = drop(li.dataset.b, "drop fly"), at = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * 46 });
    const end = lost ? 0.5 : 1, frames = [];
    for (let i = 0; i <= 12; i++) { const p = at((end * i) / 12); frames.push({ transform: `translate(${p.x}px,${p.y}px) scale(${i === 0 || (i === 12 && !lost) ? 0.7 : 1})` }); }
    stage.append(f);
    spots[from].classList.add("on");
    await f.animate(frames, { duration: lost ? 700 : 1000, easing: "cubic-bezier(.45,.05,.4,1)", fill: "forwards" }).finished.catch(() => {});
    if (mine !== run) return f.remove(); // skipped, or another story was picked
    spots[from].classList.remove("on");
    if (lost) {
      const p = at(end);
      for (let i = 0; i < 9; i++) {
        const bit = drop(li.dataset.b, "bit"), w = (i / 9) * 2 * Math.PI;
        stage.append(bit);
        bit.animate([{ transform: `translate(${p.x}px,${p.y}px)`, opacity: 1 }, { transform: `translate(${p.x + Math.cos(w) * 46}px,${p.y + Math.sin(w) * 46 + 14}px) scale(.3)`, opacity: 0 }], { duration: 650, easing: "ease-out", fill: "forwards" }).finished.then(() => bit.remove(), () => {});
      }
    } else spots[to].classList.add("on");
    f.remove();
  }
  async function play(story) {
    if (still.matches) return finish(story);
    const mine = ++run, steps = [...story.querySelectorAll(".steps li")];
    clear(story);
    label(true);
    await wait(250);
    for (const [i, li] of steps.entries()) {
      if (mine !== run) return;
      if (i) steps[i - 1].className = "past";
      li.className = "now";
      take(li);
      await fly(li, mine);
      if (mine !== run) return;
      put(li);
      await wait(1150);
      if (mine !== run) return;
      for (const bowl of Object.values(spots)) bowl.classList.remove("on");
    }
    steps.at(-1).className = "past";
    label(false);
  }

  // A link such as /lost-answer/#sent-twice opens that story.
  const linked = () => stories.find((s) => `#${s.id}` === location.hash);
  const upTo = () => box.scrollIntoView(); // the browser goes to the text of the story, below the stage
  show(linked() || stories[0]);
  if (linked()) {
    let moved = false; // a visitor who is scrolling already stays where they are
    for (const what of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(what, () => { moved = true; }, { once: true, passive: true });
    upTo();
    addEventListener("load", () => requestAnimationFrame(() => { if (!moved) upTo(); }));
  }
  addEventListener("hashchange", () => { const s = linked(); if (s) { show(s); play(s); upTo(); } });
  finish(now);
  if (!still.matches) new IntersectionObserver((seen, watch) => { if (seen.some((s) => s.isIntersecting)) { watch.disconnect(); play(now); } }, { threshold: 0.6 }).observe(stage);
})();
