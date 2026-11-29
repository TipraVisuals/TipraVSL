"use strict";
// Opening reel. Nine films sit on a curved reel and glide one place at a time.
// Each film plays a long passage straight through (it never cuts back); the first time a film
// reaches the centre it arrives on its best moment. Movement is a CSS transition, and the stacking order swaps halfway, where neighbours cross.
(() => {
  const reel = document.getElementById("loop-reel");
  if (!reel) return;
  const cards = [...reel.querySelectorAll(".loop-card")];
  const N = cards.length;
  const titleEl = document.getElementById("loop-title");
  const creditEl = document.getElementById("loop-credit");
  const fullEl = document.getElementById("loop-full");
  const caption = document.querySelector(".loop-caption");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PLAY = 1.6; // the centre video and its two neighbours play, so a video never jumps as it arrives
  const MOVE = 1200, HOLD = 4600, IDLE = 6000;
  const STEP = MOVE + HOLD;
  const EASE = "cubic-bezier(.65,0,.35,1)";
  // The curve of the reel, by distance from the centre (in card widths). Gaps between cards stay even
  // however wide the screen is: further cards turn away and shrink, and sit closer together.
  const X  = [0, .80, 1.33, 1.645, 1.83, 1.95, 2.04];
  const SC = [1, .79, .63, .49, .38, .30, .26];
  const RY = [0, 30, 44, 56, 66, 72, 76];
  const RZ = [0, 9, 12, 13.5, 14.5, 15, 15];
  const Y  = [0, 2, 4, 5.5, 6.5, 7, 7.5];
  const BR = [1, .88, .74, .62, .55, .5, .5];
  let t = 0, holdTimer = 0, idleUntil = 0, arriveTimer = 0, hovering = false;
  const last = new Array(N).fill(null);
  const zTimers = new Array(N).fill(0);
  const started = new Set();
  const wrap = p => ((p % N) + N + N / 2) % N - N / 2;
  const centreIndex = () => ((Math.round(t) % N) + N) % N;
  const spread = () => (parseFloat(getComputedStyle(reel).getPropertyValue("--spread")) || .8) / .8;
  const lerp = (arr, a) => { const i = Math.min(Math.floor(a), arr.length - 2), f = Math.min(1, a - i); return arr[i] + (arr[i + 1] - arr[i]) * f; };
  function transform(pos, w, k) {
    const a = Math.min(Math.abs(pos), 6), s = Math.sign(pos);
    const x = lerp(X, a) * w * s * k, y = lerp(Y, a) * w / 100;
    return `perspective(1100px) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(s * lerp(RZ, a)).toFixed(2)}deg) rotateY(${(-s * lerp(RY, a)).toFixed(2)}deg) scale(${lerp(SC, a).toFixed(3)})`;
  }
  // A film starts so that its best moment (data-peak) plays when it first reaches the centre.
  function begin(card, pos) {
    const v = card.querySelector("video");
    if (!v || still) return;
    if (!started.has(card)) {
      started.add(card);
      // time until this film reaches the centre; films loop, so an early best moment comes round again
      const eta = pos > 0 ? pos * STEP / 1000 + MOVE * .5 / 1000 : 0;
      const peak = Math.max(0, (parseFloat(card.dataset.peak) || 0) - .6);
      const seek = () => {
        const d = v.duration || 60;
        const at = pos >= 0 ? (((peak - eta) % d) + d) % d : Math.random() * d * .5;
        try { v.currentTime = Math.min(at, d - .5); } catch (e) {}
      };
      if (v.readyState >= 1) seek(); else v.addEventListener("loadedmetadata", seek, { once: true });
    }
    if (v.paused) v.play().catch(() => {});
  }
  function layout(animate) {
    const w = cards[0].offsetWidth, k = spread();
    cards.forEach((card, i) => {
      const pos = wrap(i - t);
      const was = last[i];
      const jump = was !== null && Math.abs(pos - was) > 1.5;
      const a = Math.abs(pos);
      card.style.transition = animate && !jump && !still ? `transform ${MOVE}ms ${EASE}` : "none";
      card.style.transform = transform(pos, w, k);
      card.style.setProperty("--dim", a < .5 ? "0" : (1 - lerp(BR, Math.min(a, 6))).toFixed(3));
      // swap the stacking order halfway through the move, where the two cards cross
      const z = String(100 - Math.round(a * 10));
      clearTimeout(zTimers[i]);
      if (animate && !jump && !still) zTimers[i] = setTimeout(() => { card.style.zIndex = z; }, MOVE / 2);
      else card.style.zIndex = z;
      card.tabIndex = a < .5 ? 0 : -1;
      card.setAttribute("aria-hidden", a < .5 ? "false" : "true");
      const v = card.querySelector("video");
      if (v) {
        if (a >= PLAY) { if (!v.paused) setTimeout(() => { if (Math.abs(wrap(i - t)) >= PLAY) v.pause(); }, animate ? MOVE : 0); }
        else begin(card, pos);
      }
      if (jump) void card.offsetWidth;
      last[i] = pos;
    });
    if (animate && !still) { reel.classList.remove("moving"); void reel.offsetWidth; reel.classList.add("moving"); }
  }
  const quote = document.getElementById("reel-quote");
  const qText = document.getElementById("reel-quote-text");
  const qBy = document.getElementById("reel-quote-by");
  const qFace = document.getElementById("reel-quote-face");
  const qHear = document.getElementById("reel-quote-hear");
  function label(card) {
    if (caption) caption.classList.add("swap");
    if (quote && card.dataset.quote) quote.classList.add("swap");
    setTimeout(() => {
      if (caption) {
        titleEl.textContent = card.dataset.title;
        creditEl.textContent = card.dataset.credit;
        fullEl.href = card.href;
        caption.classList.remove("swap");
      }
    }, 200);
    if (quote && card.dataset.quote) setTimeout(() => {
      qText.textContent = card.dataset.plain ? card.dataset.quote : "“" + card.dataset.quote + "”";
      qBy.textContent = card.dataset.by;
      qFace.src = card.dataset.face;
      qHear.hidden = !card.dataset.voiceIndex;
      if (card.dataset.voiceIndex) qHear.dataset.voice = card.dataset.voiceIndex;
      quote.classList.remove("swap");
    }, 360);
  }
  function go(delta) {
    t += delta;
    label(cards[centreIndex()]);
    layout(true);
    clearTimeout(arriveTimer); clearTimeout(holdTimer);
    arriveTimer = setTimeout(schedule, MOVE);
  }
  function schedule() {
    clearTimeout(holdTimer);
    if (still || hovering) return;
    const wait = Math.max(HOLD, idleUntil - Date.now());
    holdTimer = setTimeout(() => { if (Date.now() < idleUntil || hovering) return schedule(); go(1); }, wait);
  }
  function user() { idleUntil = Date.now() + IDLE; clearTimeout(holdTimer); }
  // hovering over the reel stops it moving on; the films keep playing
  reel.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hovering = true; clearTimeout(holdTimer); } });
  reel.addEventListener("pointerleave", e => {
    if (e.pointerType !== "mouse") return;
    hovering = false; clearTimeout(holdTimer);
    holdTimer = setTimeout(() => { if (!hovering) go(1); }, 1600);
  });
  // the page fades content out under the top bar; it needs the bar's height
  const mast = document.querySelector(".mast");
  const fitMast = () => mast && document.documentElement.style.setProperty("--mast", mast.getBoundingClientRect().height + "px");
  fitMast(); addEventListener("resize", fitMast);
  // at the very top nothing sits under the bar, so the fade stays off and the green panel keeps its crisp curved edge
  const atTop = () => document.documentElement.classList.toggle("scrolled", scrollY > 6);
  atTop(); addEventListener("scroll", atTop, { passive: true });
  let swiped = false;
  cards.forEach((c, i) => c.addEventListener("click", e => {
    if (swiped) { e.preventDefault(); swiped = false; return; }
    const pos = wrap(i - t);
    if (Math.abs(pos) > .5) { e.preventDefault(); user(); go(Math.round(pos)); }
  }));
  reel.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); user(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); user(); go(-1); }
  });
  let downX = null;
  reel.addEventListener("pointerdown", e => { downX = e.clientX; swiped = false; });
  reel.addEventListener("pointerup", e => {
    if (downX === null) return;
    const dx = e.clientX - downX; downX = null;
    if (Math.abs(dx) > 40) { swiped = true; user(); go(dx < 0 ? 1 : -1); }
  });
  addEventListener("resize", () => layout(false));
  // the reel only plays while it is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => es.forEach(e => {
      cards.forEach((c, i) => { const v = c.querySelector("video"); if (!v) return; if (!e.isIntersecting) v.pause(); else if (Math.abs(wrap(i - t)) < PLAY) v.play().catch(() => {}); });
    })).observe(reel);
  }
  layout(false);
  requestAnimationFrame(() => reel.classList.add("ready"));
  label(cards[centreIndex()]); schedule();
  // the panel backgrounds only move while their panel is on screen
  const glows = document.querySelectorAll(".panel-glow");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("still", !e.isIntersecting)));
    glows.forEach(g => io.observe(g));
  }
  window.tipraReel = { go, cards, state: () => t };
})();
