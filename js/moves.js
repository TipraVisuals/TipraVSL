// The small animations. Everything here sits on top of the finished page: take out this file and css/moves.css and the site is as before.
// Only transform, plus opacity on the dark layer over the ads. Each automatic move plays once and gives way to a finger at once.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && Element.prototype.animate) {
  const $ = s => document.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const SETTLE = 'cubic-bezier(.22,1,.36,1)', MOVE = 'cubic-bezier(.32,.72,0,1)';
  document.documentElement.classList.add('moves');

  // the player comes in once, unless the visitor is already on the way down
  if (scrollY < 10 && !location.hash) $('#watch').animate([{ transform: 'scale(.97)' }, { transform: 'none' }], { duration: 600, easing: SETTLE });

  // raw and finished: the edge shows once that it can move. 38 to 68, a short hold, then to the middle
  const ease = t => { let a = 0, b = 1, u = t; for (let i = 0; i < 18; i++) { u = (a + b) / 2; const x = 3 * u * (1 - u) ** 2 * .32 + u ** 3; x < t ? a = u : b = u; } return 3 * u * (1 - u) ** 2 * .72 + 3 * u * u * (1 - u) + u ** 3; };
  all('.compare').forEach(box => {
    const cut = box.querySelector('input'); let raf = 0, over = false, seen = false; cut.step = 'any';
    const stop = () => { over = true; cancelAnimationFrame(raf); io.disconnect(); };
    const set = x => { cut.value = x; cut.oninput(); };
    const sweep = () => {
      over = true; const t0 = performance.now();
      const f = now => { const t = now - t0; set(t < 700 ? 38 + 30 * ease(Math.max(0, t) / 700) : t < 800 ? 68 : 68 - 18 * ease(Math.min(1, (t - 800) / 600))); if (t < 1400) raf = requestAnimationFrame(f); else io.disconnect(); };
      raf = requestAnimationFrame(f);
    };
    const wait = () => { if (over || !seen) return; if (box.classList.contains('live')) sweep(); else setTimeout(wait, 150); };
    const io = new IntersectionObserver(([e]) => { const was = seen; seen = e.intersectionRatio >= .6; if (seen && !was) wait(); }, { threshold: [0, .6] }); io.observe(box);
    ['pointerdown', 'keydown'].forEach(n => box.addEventListener(n, stop, { capture: true }));
  });

  // sorting the ads: what stays slides to its new place, what is new grows in, what goes is gone at once so nothing piles up
  const kinds = $('#kinds'), reel = $('#reel'), more = $('#more'), cards = [...more.children], pill = document.createElement('i'); pill.className = 'pill'; kinds.prepend(pill);
  const place = () => { const b = kinds.querySelector('[aria-pressed=true]'); pill.style.width = kinds.scrollWidth + 'px'; pill.style.height = kinds.offsetHeight + 'px'; pill.style.clipPath = `inset(${b.offsetTop}px ${kinds.scrollWidth - b.offsetLeft - b.offsetWidth}px ${kinds.offsetHeight - b.offsetTop - b.offsetHeight}px ${b.offsetLeft}px round 99px)`; };
  place(); document.fonts?.ready.then(place); addEventListener('resize', place);
  const near = r => r.width && r.bottom > -40 && r.top < innerHeight + 40 && r.right > -40 && r.left < innerWidth + 40;
  let before = null, runs = [];
  const boxes = () => { const m = new Map(); cards.forEach((c, i) => { const el = !c.hidden ? c : i < 4 && !reel.hidden ? reel.children[i] : null; if (el) { const r = el.getBoundingClientRect(); if (near(r)) m.set(i, { r, el }); } }); return m; };
  kinds.addEventListener('click', e => { before = e.target.closest('button') ? boxes() : null; }, true);
  kinds.addEventListener('click', () => {
    if (!before) return; const old = before; before = null; runs.forEach(a => a.cancel()); runs = []; place();
    const now = boxes(); let k = 0;
    now.forEach(({ r, el }, i) => {
      const o = old.get(i), delay = Math.min(k++, 6) * 25, opt = { duration: 320, easing: MOVE, delay, fill: 'backwards' };
      if (o) { const x = o.r.left - r.left, y = o.r.top - r.top, s = o.r.width / r.width; if (Math.abs(x) + Math.abs(y) < 1 && Math.abs(s - 1) < .01) return; runs.push(el.animate([{ transformOrigin: '0 0', transform: `translate(${x}px,${y}px) scale(${s})` }, { transformOrigin: '0 0', transform: 'none' }], opt)); }
      else runs.push(el.animate([{ transform: 'scale(.96)' }, { transform: 'none' }], opt));
    });
  });

  // an ad with sound steps forward, the others go darker, a red line shows how far it is
  let live = null, raf = 0, wait = 0;
  const quiet = () => { if (!live) return; cancelAnimationFrame(raf); live.box.classList.remove('loud'); live.line.remove(); live = null; document.documentElement.classList.remove('listening'); };
  document.addEventListener('play', e => {
    const v = e.target; if (!v.controls || !v.closest?.('.reel')) { if (v.controls || v.tagName === 'AUDIO') quiet(); return; }
    clearTimeout(wait); const box = v.parentNode; if (live?.box === box) return; quiet();
    const line = document.createElement('i'); line.className = 'line'; box.append(line); box.classList.add('loud'); document.documentElement.classList.add('listening'); live = { box, line, v };
    const f = () => { line.style.transform = `scaleX(${v.duration ? v.currentTime / v.duration : 0})`; raf = requestAnimationFrame(f); }; f();
  }, true);
  ['pause', 'ended'].forEach(n => document.addEventListener(n, e => { if (live && e.target === live.v) { clearTimeout(wait); wait = setTimeout(() => { if (live && live.v === e.target && live.v.paused) quiet(); }, 220); } }, true));

  // the play sign of a voice note turns into pause in one small step
  all('.note-v').forEach(n => { const s = n.querySelector('button svg'), a = n.querySelector('audio'); ['play', 'pause'].forEach(t => a.addEventListener(t, () => s.animate([{ transform: 'scale(.7)' }, { transform: 'none' }], { duration: 160, easing: SETTLE }))); });

  // five of the service icons do their job once: the scissors snip, the captions step in, the colour turns, the sound rises, the hook drops
  const jobs = {
    cuts: s => { const [a, b] = [s.children[2], s.children[3]], [c, d] = [s.children[0], s.children[1]]; const go = (e, r) => e.animate([{ transform: 'none' }, { transform: `rotate(${r}deg)`, offset: .45 }, { transform: 'none' }], { duration: 360, easing: SETTLE }); [a, c].forEach(e => { e.style.transformBox = 'view-box'; e.style.transformOrigin = '12px 12px'; }); [b, d].forEach(e => { e.style.transformBox = 'view-box'; e.style.transformOrigin = '12px 12px'; }); go(s.children[2], 16); go(s.children[1], 16); go(s.children[3], -16); go(s.children[0], -16); },
    cc: s => s.querySelector('.r').animate([{ transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 360, easing: SETTLE }),
    colour: s => { const r = s.querySelector('.r'); r.style.transformBox = 'view-box'; r.style.transformOrigin = '12px 13.8px'; r.animate([{ transform: 'rotate(110deg)' }, { transform: 'none' }], { duration: 360, easing: SETTLE }); },
    sound: s => [...s.children].forEach((e, i) => { e.style.transformBox = 'view-box'; e.style.transformOrigin = '12px 12px'; e.animate([{ transform: 'scaleY(.35)' }, { transform: 'none' }], { duration: 360, delay: i * 50, fill: 'backwards', easing: SETTLE }); }),
    hook: s => [...s.children].forEach(e => e.animate([{ transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 360, easing: SETTLE }))
  };
  const kits = new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.unobserve(e.target); let k = 0; all('li', e.target).forEach(l => { const j = jobs[l.dataset.i]; if (j) setTimeout(() => j(l.querySelector('svg')), k++ * 50); }); }), { threshold: 1, rootMargin: '0px 0px -90px' });
  all('.kit').forEach(k => kits.observe(k));

  // the red marker beside the YouTube list slides to the chosen row
  const films = $('#films'), rows = all('a', films), dot = document.createElement('i'); dot.className = 'dot'; films.parentNode.append(dot);
  const aim = () => { const a = rows.find(r => r.classList.contains('on')); if (!a) return; dot.style.height = a.offsetHeight - 36 + 'px'; dot.style.left = films.offsetLeft + 'px'; dot.style.transform = `translateY(${films.offsetTop + a.parentNode.offsetTop - (a.parentNode.offsetParent === films ? 0 : films.offsetTop) + 18}px)`; };
  const mo = new MutationObserver(aim); rows.forEach(r => mo.observe(r, { attributeFilter: ['class'] })); aim(); document.fonts?.ready.then(aim); addEventListener('resize', aim);
}
