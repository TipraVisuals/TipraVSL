"use strict";
// Before and after: in each comparison the raw take and the finished edit play in step. Drag to compare.
// With sound on, what you hear follows the slider: more of the raw take, more of its sound.
(() => {
  document.querySelectorAll(".ba").forEach(box => {
    const stage = box.querySelector(".ba-stage");
    const fin = stage.querySelector(".ba-fin"), raw = stage.querySelector(".ba-raw");
    const range = stage.querySelector("input");
    const play = box.querySelector(".ba-play"), sound = box.querySelector(".ba-sound");
    let cut = Number(range.value) || 30, userPaused = false;
    function set(v) {
      cut = Math.max(0, Math.min(100, v));
      stage.style.setProperty("--cut", cut + "%");
      range.value = cut;
      if (!fin.muted) { raw.volume = 1 - cut / 100; fin.volume = cut / 100; }
    }
    // Keep the two films in step by nudging the raw take's speed. Jump only when they are far apart, only to a point
    // the browser can actually reach, and never more than once every few seconds, so a slow jump can't turn into a loop.
    // If one film is still loading, the one that has run ahead waits for it. The film that is behind is never paused,
    // so the two can't both stall.
    let lastJump = -1e9, heldFin = false, heldRaw = false, watch = 0;
    const reachable = (v, t) => { for (let i = 0; i < v.seekable.length; i++) if (t >= v.seekable.start(i) && t <= v.seekable.end(i)) return true; return false; };
    function sync() {
      if (heldFin || heldRaw || raw.seeking || fin.seeking || raw.paused || fin.paused) return;
      const d = fin.currentTime - raw.currentTime;
      if (Math.abs(d) > 1) {
        const now = performance.now();
        if (now - lastJump > 3000 && reachable(raw, fin.currentTime)) { lastJump = now; raw.currentTime = fin.currentTime; raw.playbackRate = 1; }
        return;
      }
      raw.playbackRate = 1 + Math.max(-.1, Math.min(.1, d * .6));
    }
    function tick() {
      if (userPaused) return;
      const d = fin.currentTime - raw.currentTime;
      if (!heldFin && !heldRaw && Math.abs(d) < 5) {
        if (d > .25 && raw.readyState < 3) { heldFin = true; fin.pause(); }
        else if (d < -.25 && fin.readyState < 3) { heldRaw = true; raw.pause(); }
      }
      if (heldFin && (d <= .05 || Math.abs(d) >= 5)) { heldFin = false; }
      if (heldRaw && (d >= -.05 || Math.abs(d) >= 5)) { heldRaw = false; }
      if (!heldFin && fin.paused) fin.play().catch(() => {});
      if (!heldRaw && raw.paused) raw.play().catch(() => {});
      sync();
    }
    function label() { if (play) play.querySelector("span").textContent = userPaused || !watch ? "Play" : "Pause"; }
    // Start only once both films can play through, so a slow connection gives one short wait instead of repeated stalls.
    let waiting = 0;
    function begin() { raw.currentTime = fin.currentTime; raw.playbackRate = 1; heldFin = heldRaw = false; Promise.all([fin.play(), raw.play()]).catch(() => {}); clearInterval(watch); watch = setInterval(tick, 250); label(); }
    function start() {
      if (fin.readyState >= 4 && raw.readyState >= 4) { begin(); return; }
      if (waiting) return;
      box.classList.add("ba-loading");
      const done = () => { if (!waiting) return; clearTimeout(waiting); waiting = 0; box.classList.remove("ba-loading"); fin.removeEventListener("canplaythrough", check); raw.removeEventListener("canplaythrough", check); if (!userPaused) begin(); };
      const check = () => { if (fin.readyState >= 4 && raw.readyState >= 4) done(); };
      fin.addEventListener("canplaythrough", check); raw.addEventListener("canplaythrough", check);
      waiting = setTimeout(done, 7000);
      [fin, raw].forEach(v => { if (v.readyState < 3) v.load(); });
    }
    function stop() { if (waiting) { clearTimeout(waiting); waiting = 0; box.classList.remove("ba-loading"); } clearInterval(watch); watch = 0; heldFin = heldRaw = false; fin.pause(); raw.pause(); label(); }
    box.baStart = () => { if (!userPaused) { fin.preload = raw.preload = "auto"; start(); } };
    box.baStop = stop;
    range.addEventListener("input", () => set(Number(range.value)));
    stage.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse" && e.buttons !== 1) return;
      const r = stage.getBoundingClientRect();
      set((e.clientX - r.left) / r.width * 100);
    });
    if (play) play.addEventListener("click", () => { if (watch && !userPaused) { userPaused = true; stop(); } else { userPaused = false; start(); } });
    if (sound) sound.addEventListener("click", () => {
      const on = fin.muted;
      fin.muted = raw.muted = !on;
      sound.setAttribute("aria-pressed", String(on));
      sound.querySelector("span").textContent = on ? "Turn sound off" : "Turn sound on";
      set(cut);
      if (on && !watch) { userPaused = false; start(); }
    });
    fin.addEventListener("timeupdate", sync);
    fin.addEventListener("ended", () => { fin.currentTime = 0; raw.currentTime = 0; start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !box.closest("[hidden]")) {
          if (document.documentElement.classList.contains("travelling")) addEventListener("travel-end", box.baStart, { once: true }); else box.baStart();
        }
        if (!e.isIntersecting) stop();
      }), { threshold: .35 }).observe(stage);
    }
    set(cut);
  });
})();
