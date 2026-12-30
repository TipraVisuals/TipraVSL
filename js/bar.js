// The top bar on phones, the same on every page.
{
  const $ = s => document.querySelector(s), nav = $('#nav');
  // On phones the bar gathers into a small pill on the way down and relaxes open on the way up. The scroll moves a target q (0 open,
  // 1 closed) and two springs without bounce chase it: P is the bar, C is what sits on it. Closing, the content leads; opening, the
  // bar does. A change of direction only changes the target, place and speed carry on. Transform and opacity only.
  {
    const root = document.documentElement, bar = $('#nav .bar'), left = $('#nav .plate.a'), right = $('#nav .plate.b'), mid = $('#nav .plate.m'), logo = $('#nav .brand'), word = $('#nav nav'), mark = $('#nav .brand i'), button = $('#nav .btn');
    const phone = matchMedia('(max-width:860px)'), still = matchMedia('(prefers-reduced-motion:reduce)'), P = { x: 0, v: 0 }, C = { x: 0, v: 0 };
    let q = 0, dir = 1, rev = 0, raf = 0, last = 0, idle = 0, shift = 0, wide = 0, seam = 0;
    const sat = t => Math.min(1, Math.max(0, t));
    const step = (s, to, response, dt) => { const w = 2 * Math.PI / response, d = s.x - to, k = s.v + w * d, e = Math.exp(-w * dt); s.x = to + (d + k * dt) * e; s.v = (s.v - w * k * dt) * e; };
    const render = (p, c) => {
      const f = sat(c / .45);
      left.style.transform = `translate3d(${-shift * (1 - p)}px,0,0)`; right.style.transform = `translate3d(${shift * (1 - p)}px,0,0)`;
      mid.style.transform = `translate3d(0,0,0) scaleX(${1 + seam * (1 - p)})`;   // always reaches from one round end to the other
      bar.style.transform = `scale(${1 - p / 13})`; logo.style.transform = `translate3d(${shift * c}px,0,0)`; button.style.transform = `translate3d(${-shift * sat((c - .08) / .92)}px,0,0)`;
      word.style.opacity = 1 - f; word.style.transform = `scale(${1 - .06 * f})`; word.style.visibility = f > .98 ? 'hidden' : ''; word.style.pointerEvents = f > .4 ? 'none' : '';
    };
    const frame = now => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30)), closing = dir > 0; last = now;
      step(P, q, closing ? .34 : .26, dt); step(C, q, closing ? .26 : .34, dt);
      const rest = [P, C].every(s => Math.abs(s.x - q) < .0005 && Math.abs(s.v) < .005);
      if (rest) { P.x = C.x = q; P.v = C.v = 0; }
      render(Math.min(P.x, C.x), C.x); raf = rest ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && phone.matches && !still.matches) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const settle = () => { q = dir > 0 ? (q > .35 ? 1 : 0) : (q < .65 ? 0 : 1); rev = 0; wake(); };
    // measured once per width and when the font is in, never while it moves
    const measure = () => {
      if (!phone.matches) { cancelAnimationFrame(raf); raf = q = P.x = P.v = C.x = C.v = 0; [bar, left, right, mid, logo, word, button].forEach(m => m.removeAttribute('style')); return; }
      const w = bar.offsetWidth, h = bar.offsetHeight, css = getComputedStyle(bar), edge = parseFloat(css.paddingLeft), closed = edge + mark.offsetWidth + edge + button.offsetWidth + parseFloat(css.paddingRight);   // closed: the same room left and right of the logo
      shift = (w - closed) / 2; seam = 2 * shift / (closed - h); left.style.width = right.style.width = closed + 'px'; mid.style.width = closed - h + 'px'; left.style.left = right.style.left = shift + 'px'; mid.style.left = shift + h / 2 + 'px'; render(Math.min(P.x, C.x), C.x);
    };
    measure(); wide = innerWidth; document.fonts?.ready.then(measure); addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; measure(); } });
    let floor = root.scrollHeight; new ResizeObserver(() => { floor = root.scrollHeight; }).observe(document.body);   // measured when it changes, not on every scroll
    const pos = () => Math.max(0, Math.min(floor - innerHeight, scrollY)); let lastY = pos();
    addEventListener('scroll', () => {
      if (!phone.matches) return;
      const y = pos(), d = y - lastY; lastY = y; clearTimeout(idle);
      if (y < 24) { q = 0; dir = -1; rev = 0; wake(); return; }
      idle = setTimeout(settle, 120); if (!d) return;
      const s = Math.sign(d); let go = Math.abs(d);
      if (s !== dir) { rev += go; go = rev - 8; if (go > 0) { dir = s; rev = 0; } } else { const u = Math.min(go, rev); rev -= u; go -= u; }
      if (go > 0) q = sat(q + s * go / (dir > 0 ? 90 : 60));
      wake();
    }, { passive: true });
    nav.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { q = 0; dir = -1; wake(); } });
  }
}
