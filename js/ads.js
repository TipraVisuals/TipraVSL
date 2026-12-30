// Every vertical ad, newest and strongest first, with its client. The homepage shows the four named in js/site.js (PICKS), work.html shows all.
window.ADS = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = 'Founders Ads', H = 'Harp OS', M = 'Harp Media', S = 'StreetConvos', D = 'Daylight Bucks', I = 'Street interviews', R = 'Shorts';
  const ads = [
    ['ad-1000', '1,000 ads of my own face', F],
    ['ad-141k', 'The $141K podcast clip', F],
    ['ad-harpos', 'Hire me for 50K', 'Harp OS'],
    ['ad-reps', 'Bad on camera is just not enough reps', F],
    ['sf-price', 'Hormozi is wrong about one thing', 'The Price Group', R],
    ['sf-teen', 'Therapy doesn’t work for teens', R],
    ['sf-star', 'One automation for more 5 star reviews', R],
    ['ad-fatigue', 'Your ads are fatiguing', F],
    ['hos-runs', 'What my agency runs on', H],
    ['ad-q1', 'Before you spend your Q1 budget', F],
    ['ad-comeback', 'Why customers never come back', F],
    ['hos-courses', 'No more courses, just the system', H],
    ['hos-window', 'Your whole agency, in one window', H],
    ['ad-500k', 'Stuck at 500K', F],
    ['ad-burnout', 'Why your ads keep burning out', F],
    ['hos-problems', 'Every agency has the same two problems', H],
    ['ad-hiding', 'Hiding behind my brand', F],
    ['ad-advice', 'The advice that burned my budget', F],
    ['hos-yours', 'Built for us, now it’s yours', H],
    ['ad-face', 'Scared to be the face', F],
    ['ad-order', 'Order number 35,000', F],
    ['k2o-routine', 'Would you drink your skincare routine?', 'K2O', I],
    ['mf-takeout', '$4,000 a month on takeout', 'MegaFit Meals', I],
    ['db-season', '$4,000 a season on hunting land', D, I],
    ['sc-clarke1', 'An ad gets spotted in half a second', S],
    ['hm-expired', 'Your ads aren’t broken, they’re expired', M],
    ['db-another', 'Another season burned', D],
    ['k2o-drink', 'What if your skincare was a drink?', 'K2O', I],
    ['sc-ecom', 'Running out of ad creative?', S],
    ['hm-trust', 'The trust recession', M],
    ['db-leases', 'Hunting leases are a scam', D],
    ['sc-call', 'The format that converts', S],
    ['hm-skip', 'The ads you skip', M],
    ['db-numbers', 'I ran the numbers on my lease', D],
    ['sc-clarke2', 'The one lever left on Meta', S],
    ['hm-believe', 'Nobody believes your UGC anymore', M],
    ['db-amateur', 'Operator vs. amateur', D]
  ];
  const card = ([f, t, k]) => `<figure><div><img src="img/${f}.webp" alt=""><video data-loop="media/${f}-loop.mp4" muted loop playsinline preload="none" data-still="img/${f}.webp" data-full="media/${f}.mp4?v=14" aria-label="${t}"></video><button class="hear" aria-label="Play ${t} with sound"></button></div><figcaption>${t}<small>${k}</small></figcaption></figure>`;
  // A clip gets its file when it comes near the screen and gives it back when it is far away, so a phone never holds more than a few.
  const see = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !calm) QUIET.play(v); else QUIET.stop(v); }), { threshold: .55 });
  const near = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !v.src) { v.src = v.dataset.loop; see.unobserve(v); see.observe(v); } else if (!on && v.src) { QUIET.stop(v); v.removeAttribute('src'); v.load(); } }), { rootMargin: innerWidth < 861 ? '420px 200px' : '900px 200px' });
  // Three shorts side by side are too small for the player on a phone, so a tap opens the ad large, over the page. The X, Escape or a tap beside it closes it.
  const large = (v, from) => {
    const d = document.createElement('dialog'), box = document.createElement('div'), big = document.createElement('video'), x = document.createElement('button');
    d.className = 'large'; d.setAttribute('aria-label', v.getAttribute('aria-label')); x.className = 'shut'; x.setAttribute('aria-label', 'Close video');
    x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
    big.playsInline = true; big.poster = v.dataset.still; big.src = v.dataset.full; big.setAttribute('aria-label', v.getAttribute('aria-label'));
    box.append(big); d.append(box, x); document.body.append(d); document.querySelectorAll('audio,video.own').forEach(o => o.pause());
    x.onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); };
    d.onclose = () => { big.pause(); big.removeAttribute('src'); big.load(); d.remove(); from.focus({ preventScroll: true }); };
    d.showModal(); const ui = PLAYER(big, box); big.play().catch(() => { }); ui.play.focus({ preventScroll: true });
  };
  const fill = (box, list) => {
    box.innerHTML = list.map(card).join('');
    box.querySelectorAll('video').forEach(v => { v.muted = true; QUIET.frame(v, () => v.classList.add('up'), () => v.classList.remove('up')); near.observe(v); see.observe(v); });
    // a tap starts the ad again from the top, with sound and the player
    box.querySelectorAll('.hear').forEach(b => { b.onclick = () => { const v = b.previousElementSibling; if (b.offsetWidth < 150) return large(v, b); see.unobserve(v); near.unobserve(v); QUIET.drop(v); v.loop = v.muted = false; v.src = v.dataset.full; const ui = PLAYER(v, v.parentNode); v.play().catch(() => { }); ui.play.focus({ preventScroll: true }); b.remove(); }; });
  };
  return { ads, fill, kinds: [F, H, R, I, S, M, D] };
})();
