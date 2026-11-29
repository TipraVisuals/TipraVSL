"use strict";
// What I offer: pick a service to see real work for it and what the edit includes.
(() => {
  const root = document.querySelector(".offers");
  if (!root) return;
  const tabs = [...root.querySelectorAll("[role=tab]")];
  const panels = [...root.querySelectorAll(".offer")];
  function show(key, focus) {
    tabs.forEach(t => { const on = t.dataset.offer === key; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panels.forEach(p => {
      const on = p.dataset.offer === key;
      p.hidden = !on;
      p.classList.remove("built");
      p.querySelectorAll("video").forEach(v => { if (!on) v.pause(); });
      p.querySelectorAll(".ba").forEach(b => { on ? b.baStart && b.baStart() : b.baStop && b.baStop(); });
      if (on) {
        const v = p.querySelector(".offer-film video");
        if (v) { v.preload = "auto"; v.play().catch(() => {}); }
        requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add("built")));
        p.dispatchEvent(new Event("offer-shown"));
      }
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t.dataset.offer));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length].dataset.offer, true); }
    });
  });
  // short-form: the raw clip and the edit play in step
  function pairPlay(p) {
    const r = p.querySelector(".pair-raw"), f = p.querySelector(".pair-fin");
    if (!r || !f) return;
    r.preload = f.preload = "auto"; r.currentTime = f.currentTime;
    Promise.all([r.play(), f.play()]).catch(() => {});
    f.ontimeupdate = () => { const d = f.currentTime - r.currentTime; if (Math.abs(d) > .6) r.currentTime = f.currentTime; else r.playbackRate = 1 + Math.max(-.08, Math.min(.08, d * .6)); };
  }
  panels.forEach(p => p.addEventListener("offer-shown", () => pairPlay(p)));
  // the included list builds itself the first time the section comes into view
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es, io) => es.forEach(e => {
      if (!e.isIntersecting) { root.querySelectorAll(".offer-film video").forEach(v => v.pause()); return; }
      const p = panels.find(x => !x.hidden);
      if (p) { p.classList.add("built"); const v = p.querySelector(".offer-film video"); if (v) v.play().catch(() => {}); p.dispatchEvent(new Event("offer-shown")); }
    }), { threshold: .3 }).observe(root);
  }
})();
