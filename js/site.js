{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The first thing on the page. Until Tipra's own VSL is recorded it is Sam's, with a label that says so.
  // For the own one: put the file in media/, its still in img/, fill in both names, empty the label, and give Sam's VSL back its place at the top of Selected work.
  // Outreach messages can link to tipravisuals.com/#watch
  const VSL = { src: 'media/founders-vsl.mp4?v=14', poster: 'img/founders-vsl.webp', label: 'Sales letter we made for Founders Ads', name: 'The Founders Ads video sales letter, 4 minutes 16 seconds' };
  $('#watch').innerHTML = VSL.src
    ? `<video controls playsinline preload="none" poster="${VSL.poster}" src="${VSL.src}" aria-label="${VSL.name}"></video>`
    : '<div class="soon"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2l14 8-14 8z"/></svg><p>Your VSL goes here</p></div>';
  if (VSL.src && VSL.label) $('#watch').insertAdjacentHTML('afterend', `<p class="whose">${VSL.label}</p>`);

  $('#watch video')?.addEventListener('play', () => $('.whose')?.remove(), { once: true });

  // story copy follows the 3D stage
  const parts = all('.screen>[data-from]').map(el => ({ el, a: +el.dataset.from, b: +el.dataset.to })), end = $('.end');
  const nav = $('#nav');
  const lines = all('.step [data-at]'); let P = 0, key = '';
  const story = $('#story'), darks = all('.dark');
  const paintNav = () => {
    const y = 40, over = r => r.top <= y && r.bottom > y;
    nav.classList.toggle('night', (over(story.getBoundingClientRect()) && P > .62) || darks.some(d => over(d.getBoundingClientRect())));
  };
  window.stageProgress = p => {
    P = p; const now = [...parts.map(x => p >= x.a && p < x.b), ...lines.map(l => p >= +l.dataset.at), p >= .785, p > .62].join(); if (now === key) return; key = now;
    for (const { el, a, b } of parts) { el.classList.toggle('on', p >= a && p < b); el.classList.toggle('past', p >= b); }
    lines.forEach(l => l.classList.toggle('in', p >= +l.dataset.at));
    end.classList.toggle('a', p < .785); end.classList.toggle('b', p >= .785); paintNav();
  };
  addEventListener('scroll', paintNav, { passive: true }); paintNav();

  // which section is on screen: marks the tab on phones
  const tabs = all('#nav nav a'), spots = tabs.map(t => $(t.hash));
  // The height is measured once per width, because Safari's address bar changes innerHeight in the middle of a scroll. A section
  // that is already marked gets 28px of slack, so a finger resting on the border can't make the marker hop to and fro.
  let was = -1, wide = 0, tallness = 0; const last = $('#contact'), bar = $('#nav nav');
  const mark = () => {
    if (innerWidth !== wide) { wide = innerWidth; tallness = innerHeight; }
    const y = tallness * .72, top = (s, i) => s.getBoundingClientRect().top - (i <= was ? 28 : 0); let at = -1;
    spots.forEach((s, i) => { if (top(s, i) <= (i ? y : tallness * .45)) at = i; }); if (last.getBoundingClientRect().top <= y) at = -1;
    if (at === was) return;
    if (at >= 0) { if (was < 0) { bar.classList.add('jump'); bar.style.setProperty('--at', at); bar.offsetWidth; bar.classList.remove('jump'); } bar.style.setProperty('--at', at); }
    bar.classList.toggle('lit', at >= 0); was = at; tabs.forEach((t, i) => i === at ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
  };
  let due = 0; addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; mark(); }); }, { passive: true }); mark();

  // Followings, read from each client's own public page on 29 Dec 2026
  $('#faces').innerHTML = [['alexcosta', 'Alex Costa', '4.16M', 'YouTube'], ['ruri', 'Ruri Ohama', '1.55M', 'YouTube'], ['benkelly', 'Ben Kelly', '865K', 'Instagram'], ['jackcole', 'Jack Cole', '486K', 'YouTube'], ['camilo2', 'Camilo Castaneda', '158K', 'YouTube'], ['joshlyons', 'Josh Lyons', '151K', 'Instagram']]
    .map(([i, n, f, on]) => `<li><img src="img/${i}.jpg" alt=""><b>${f}</b><span>${n}<small>${on}</small></span></li>`).join('');

  // moving work
  const F = 'Founders Ads', C = 'Create Scale', H = 'Harp OS', M = 'Harp Media', S = 'StreetConvos', D = 'Daylight Bucks', I = 'Street interviews';
  const ads = [
    ['ad-1000', '1,000 ads of my own face', F],
    ['ad-mntn', 'The halo effect', C],
    ['ad-141k', 'The $141K podcast clip', F],
    ['ad-harpos', 'Hire me for 50K', 'Harp OS'],
    ['ad-reps', 'Bad on camera is just not enough reps', F],
    ['ad-fatigue', 'Your ads are fatiguing', F],
    ['ad-harder', 'Make it harder to buy', C],
    ['ad-status', 'The future of health is status', C],
    ['hos-runs', 'What my agency runs on', H],
    ['ad-q1', 'Before you spend your Q1 budget', F],
    ['ad-comeback', 'Why customers never come back', F],
    ['ad-idea', 'How to get an idea', C],
    ['ad-same', 'Why does everyone look the same?', C],
    ['hos-courses', 'No more courses, just the system', H],
    ['ad-500k', 'Stuck at 500K', F],
    ['ad-burnout', 'Why your ads keep burning out', F],
    ['ad-three', 'Counting to three', C],
    ['ad-past', 'Selling you the past', C],
    ['hos-problems', 'Every agency has the same two problems', H],
    ['ad-hiding', 'Hiding behind my brand', F],
    ['ad-advice', 'The advice that burned my budget', F],
    ['ad-person', 'A brand is a person', C],
    ['ad-ai', 'The fight against AI content is over', C],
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
  const card = ([f, t, k]) => `<figure><div><video data-loop muted loop playsinline preload="none" poster="img/${f}.webp" src="media/${f}-loop.mp4" data-full="media/${f}.mp4?v=14"></video><button aria-label="Play ${t} with sound"></button></div><figcaption>${t}<small>${k}</small></figcaption></figure>`;
  $('#reel').innerHTML = ads.slice(0, 4).map(card).join(''); $('#more').innerHTML = ads.map(card).join('');
  // the buttons above the ads: everything, or one client. "All" starts with three rows, the button under them opens the rest
  const reel = $('#reel'), more = $('#more'), cards = [...more.children], rest = $('#rest'), kinds = ['All', F, C, H, I, S, M, D].filter(k => k === 'All' || ads.filter(a => a.includes(k)).length > 2); let kind = 'All', open = false;
  const sort = () => {
    let n = 0; const full = kind === 'All'; reel.hidden = !full; rest.hidden = !full || open;
    cards.forEach((f, i) => { const on = full ? i > 3 && (open || i < 22) : ads[i].includes(kind); f.hidden = !on; n += on; if (!on) QUIET.stop(f.querySelector('video')); });
    more.classList.toggle('few', n < 5); more.setAttribute('aria-label', `${n} vertical ads`);
    all('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.textContent === kind));
  };
  $('#kinds').innerHTML = kinds.map(k => `<button>${k}</button>`).join('');
  all('#kinds button').forEach(b => { b.onclick = () => { kind = b.textContent; sort(); more.scrollLeft = 0; }; });
  rest.textContent = `Show all ${ads.length} ads`; rest.onclick = () => { open = true; sort(); cards[22].querySelector('button')?.focus({ preventScroll: true }); }; sort();
  const see = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !calm) QUIET.play(v); else QUIET.stop(v); }), { threshold: .55 });
  all('video[data-loop]').forEach(v => { v.muted = true; see.observe(v); });
  // a tap starts the ad again from the top, with sound and controls
  all('.reel button').forEach(b => { b.onclick = () => { const v = b.previousElementSibling; see.unobserve(v); QUIET.drop(v); v.controls = true; v.loop = v.muted = false; v.src = v.dataset.full; v.play().catch(() => { }); v.focus(); b.remove(); }; });

  const Y = 'https://www.youtube.com/watch?v=';
  const films = [
    ['6TmFGLP-1bk.jpg', 'Buying a business with $0 down', 'Ben Kelly, 865K on Instagram', '12:04', '6TmFGLP-1bk'], ['6JBGxcRfDqE.jpg', 'Growing a pool company worth millions', 'Ben Kelly, 865K on Instagram', '17:46', '6JBGxcRfDqE'],
    ['TxRftl749TI.jpg', 'Running a business in five hours a week', 'Ben Kelly, 865K on Instagram', '15:26', 'TxRftl749TI'], ['LfRywVdgq2k.jpg', 'How the rich invest', 'Jerremy Newsome, 21K on Instagram', '12:08', 'LfRywVdgq2k'],
    ['Ahynilr_NMc.jpg', 'Authenticity closes deals', 'Josh Lyons, 151K on Instagram', '8:31', 'Ahynilr_NMc'], ['Bnoa6zEixnA.jpg', 'Starting over on Amazon', 'Kevin Pak, 34.6K subscribers', '14:09', 'Bnoa6zEixnA']];
  $('#films').innerHTML = films.map(([i, t, w, d, u]) => `<li><a href="${Y}${u}" target="_blank" rel="noopener" data-i="img/${i}"><img src="img/${i}" alt="" loading="lazy"><b>${t}</b><small>${w}</small><time>${d}</time></a></li>`).join('');
  // The big picture beside the list. All six pictures are loaded and stacked, so pointing at a row only brings one to the front.
  // A click plays the real video from YouTube right there, on phones inside the tapped row.
  const peek = $('#peek'), links = all('#films a'), home = peek.parentNode; let film = null;
  peek.insertAdjacentHTML('afterbegin', films.map(([i]) => `<img src="img/${i}" alt="" loading="lazy">`).join(''));
  const shots = [...peek.querySelectorAll('img')], pick = n => { links.forEach((l, i) => l.classList.toggle('on', i === n)); shots.forEach((m, i) => m.classList.toggle('on', i === n)); };
  pick(0);
  const tube = $('.tube'), untube = () => { tube.querySelector('iframe')?.remove(); };
  const halt = () => { untube(); if (!film) return; film.remove(); film = null; peek.classList.remove('playing'); if (peek.parentNode !== home) home.prepend(peek); };
  const play = n => {
    halt(); pick(n); all('audio,video[controls]').forEach(o => o.pause());
    if (innerWidth <= 860) links[n].parentNode.prepend(peek);
    film = document.createElement('iframe'); film.title = films[n][1]; film.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; film.allowFullscreen = true; film.referrerPolicy = 'strict-origin-when-cross-origin';
    film.src = `https://www.youtube-nocookie.com/embed/${films[n][4]}?autoplay=1&rel=0&playsinline=1`; peek.append(film); peek.classList.add('playing');
  };
  const inside = !/claudeusercontent\.com$/.test(location.hostname);   // the claude.ai preview blocks YouTube players, there a click opens YouTube
  links.forEach((a, n) => { a.onmouseenter = a.onfocus = () => film || pick(n); a.onclick = e => { if (!inside || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); play(n); }; });
  tube.onclick = e => { if (!inside || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); halt(); all('audio,video[controls]').forEach(o => o.pause()); const f = document.createElement('iframe'); f.title = 'Buying a business with $0 down'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = `https://www.youtube-nocookie.com/embed/${tube.dataset.yt}?autoplay=1&rel=0&playsinline=1`; tube.append(f); };
  peek.querySelector('button').onclick = () => links[shots.findIndex(m => m.classList.contains('on'))].click();
  document.addEventListener('play', e => { if (e.target.controls || e.target.tagName === 'AUDIO') halt(); }, true);

  // voice notes, real waveforms, silent until pressed
  const voices = [
    ['Jack Cole', 'jackcole-testimonial.mp3', '0:14', 'I have watched the videos you’ve created perhaps 1,100 times.', 'Coach for video editors', '486K', 'YouTube subscribers', 'jackcole', [0, 1, 1, 0, 0, 3, 19, 42, 44, 35, 23, 25, 39, 43, 42, 29, 16, 14, 43, 97, 99, 49, 32, 46, 54, 58, 60, 59, 66, 79, 71, 52, 57, 47, 25, 14, 13, 10, 19, 33, 33, 34, 47, 58, 50, 30, 23, 16, 6, 1, 0, 0, 0, 0, 0, 2, 11, 24, 27, 34, 42, 55, 82, 87, 62, 52, 54, 47, 44, 57, 85, 88, 62, 43, 22, 6, 1, 0, 0, 0, 0, 0, 0, 0, 1, 10, 30, 60, 87, 74, 38, 47, 94, 99, 75, 54, 43, 25, 26, 44, 45, 48, 43, 45, 67, 79, 63, 47, 41, 36, 23, 14, 17, 20, 30, 46, 52, 46, 40, 22, 11, 18, 41, 59, 46, 49, 67, 58, 50, 65, 75, 70, 45, 16, 3, 5, 34, 74, 73, 71, 84, 77, 66, 48, 41, 41, 44, 44, 43, 46, 39, 40, 54, 61, 70, 71, 76, 77, 66, 47, 21, 5, 1, 1, 1, 1, 1, 1, 2, 16, 42, 66, 94, 99, 89, 54, 44, 43, 32, 17, 8, 3, 1, 0, 1, 5, 8, 5, 1, 0, 1, 3, 14, 44, 79, 86, 74, 55, 55, 60, 62, 62, 58, 50, 39, 21, 10, 27, 51, 37, 18, 13, 10, 11, 15, 13, 8, 3, 1, 1]],
    ['Josh Lyons', 'josh.mp3', '0:12', 'It was just excellent, so thank you so much.', 'Sales coach', '151K', 'Instagram followers', 'joshlyons', [13, 23, 47, 67, 62, 70, 93, 87, 59, 43, 46, 43, 43, 55, 48, 52, 60, 71, 91, 99, 99, 87, 59, 47, 65, 64, 38, 32, 45, 46, 31, 25, 37, 55, 62, 70, 85, 79, 48, 19, 8, 5, 3, 3, 2, 3, 6, 10, 15, 34, 67, 71, 55, 42, 31, 33, 60, 68, 42, 23, 22, 27, 22, 12, 9, 13, 25, 33, 33, 30, 31, 41, 68, 89, 75, 65, 79, 80, 48, 31, 38, 41, 39, 27, 24, 34, 34, 48, 65, 70, 63, 40, 23, 21, 17, 9, 5, 5, 4, 3, 3, 9, 22, 33, 46, 75, 98, 97, 81, 61, 57, 80, 75, 45, 27, 41, 69, 86, 86, 84, 77, 55, 27, 11, 5, 4, 3, 2, 6, 13, 21, 45, 86, 99, 94, 82, 64, 57, 79, 88, 78, 69, 61, 50, 30, 24, 50, 83, 90, 73, 46, 32, 25, 13, 5, 3, 2, 1, 1, 1, 5, 27, 70, 96, 84, 58, 39, 33, 41, 50, 40, 48, 65, 50, 35, 31, 32, 25, 13, 7, 11, 28, 42, 41, 55, 57, 38, 26, 27, 42, 63, 63, 66, 55, 29, 18, 16, 10, 9, 17, 26, 25, 21, 26, 45, 57, 50, 38, 41, 40, 26, 22, 32, 35, 27, 16, 9, 6, 4, 3]]];
  $('#notes').innerHTML = voices.map(([n, f, d, q, w, num, on, i, b]) => `<figure class="note-v"><blockquote>“${q}”</blockquote><div class="tape"><button aria-label="Play ${n}’s voice note, ${d}"><svg viewBox="0 0 20 20"><path d="M4 2l14 8-14 8z"/></svg></button><div class="wave" aria-hidden="true"><canvas></canvas></div><time>${d}</time></div><div class="who"><img src="img/${i}.jpg" alt="" loading="lazy"><p><b>${n}</b>${w}</p><p class="num"><b>${num}</b>${on}</p></div><audio preload="none" src="media/${f}?v=14"></audio></figure>`).join('');
  all('.note-v').forEach((n, at) => {
    const a = n.querySelector('audio'), b = n.querySelector('button'), path = b.querySelector('path'), label = b.getAttribute('aria-label');
    b.onclick = () => a.paused ? (all('audio,video[controls]').forEach(o => o !== a && o.pause()), a.play().catch(() => { })) : a.pause();
    a.onplay = () => { path.setAttribute('d', 'M4 2h4v16H4zM12 2h4v16h-4z'); b.setAttribute('aria-label', label.replace('Play', 'Pause')); };
    a.onpause = () => { path.setAttribute('d', 'M4 2l14 8-14 8z'); b.setAttribute('aria-label', label); };
    // the waveform: hairlines from the real recording, the colour glides through them, a click or drag jumps
    const box = n.querySelector('.wave'), cv = box.firstChild, g = cv.getContext('2d'), data = voices[at][8];
    let w = 0, h = 0, pos = 0, swell = 0, fade = 1, last = 0, busy = false, drag = false;
    const mix = (k, al) => `rgba(${255},${Math.round(255 - 196 * k)},${Math.round(255 - 207 * k)},${(.3 + .7 * k) * al})`;
    const paint = () => {
      const pitch = 4, count = Math.floor(w / pitch), head = pos * count; g.clearRect(0, 0, w, h); g.lineWidth = 1.25; g.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1) * (data.length - 1), j = Math.floor(u), v = data[j] + ((data[j + 1] ?? data[j]) - data[j]) * (u - j), d = i - head;
        const k = pos > 0 ? Math.min(1, Math.max(0, .5 - d / 5)) * fade : 0, near = swell * Math.exp(-d * d / 26);
        const len = Math.max(1, (1.5 + v / 99 * (h * .78 - 3)) * (1 + near * .24)) / 2, x = i * pitch + 1.5;
        g.strokeStyle = mix(k, 1); g.beginPath(); g.moveTo(x, h / 2 - len); g.lineTo(x, h / 2 + len); g.stroke();
      }
    };
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0), live = !a.paused && !a.ended; last = now;
      if (a.ended) { fade = Math.max(0, fade - dt * 2.5); if (!fade) pos = 0; } else { fade = 1; pos = a.currentTime / (a.duration || 1e9); }
      swell += ((live && !calm ? 1 : 0) - swell) * (1 - Math.exp(-dt * 7)); paint();
      if (live || drag || swell > .01 || (a.ended && pos)) requestAnimationFrame(step); else { busy = false; swell = 0; paint(); }
    };
    const run = () => { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(step); } };
    new ResizeObserver(() => { const r = Math.min(3, devicePixelRatio || 1); w = box.clientWidth; h = box.clientHeight; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); paint(); }).observe(box);
    a.addEventListener('play', run); a.addEventListener('ended', run); a.addEventListener('seeked', run);
    const seek = e => { const r = box.getBoundingClientRect(), k = Math.min(.999, Math.max(0, (e.clientX - r.left) / r.width)); if (a.duration) a.currentTime = k * a.duration; else { a.preload = 'metadata'; a.addEventListener('loadedmetadata', () => { a.currentTime = k * a.duration; }, { once: true }); a.load(); } };
    box.onpointerdown = e => { drag = true; box.setPointerCapture(e.pointerId); seek(e); if (a.paused) b.click(); run(); };
    box.onpointermove = e => { if (drag) seek(e); }; box.onpointerup = box.onpointercancel = () => { drag = false; };
  });

  const quotes = [
    ['Looking super clean, awesome stuff.', 'Alex Costa', 'Men’s lifestyle creator', 'alexcosta', '4.16M', 'YouTube subscribers'],
    ['Looks perfect. Love it.', 'Ruri Ohama', 'YouTube creator', 'ruri', '1.55M', 'YouTube subscribers'],
    ['This is perfect, no revisions at all.', 'Ben Kelly', 'Business acquisitions creator', 'benkelly', '865K', 'Instagram followers'],
    ['HOTTT DANGGGG SO GOOOD', 'Nathan Udomsri', 'Founder, Lurn Lending', 'nathan', '10.8K', 'YouTube subscribers'],
    ['You’re like better than a full time US team member working with me in person.', 'Scott Millard', 'Business owner', 'scott-millard']];
  $('#quotes').innerHTML = quotes.map(([q, n, w, i, num, on]) => `<li><q>${q}</q><div class="who"><img src="img/${i}.jpg" alt="" loading="lazy"><p><b>${n}</b>${w}</p>${num ? `<p class="num"><b>${num}</b>${on}</p>` : ''}</div></li>`).join('');

  // one voice at a time
  document.addEventListener('play', e => { if (e.target.controls || e.target.tagName === 'AUDIO') all('audio,video[controls]').forEach(o => o !== e.target && o.pause()); }, true);

  // One file holds raw and finished together, so the two can never drift apart. Tall clips sit side by side, wide ones on top of each other.
  // Each half has its own layer that is painted once per video frame. Dragging only moves the edge between them, it paints nothing.
  all('.compare').forEach(box => {
    const [raw, fin] = box.querySelectorAll('canvas'), cut = box.querySelector('input'), w = fin.width, h = fin.height, wide = w > h, opt = { alpha: false, desynchronized: false }, gr = raw.getContext('2d', opt), gf = fin.getContext('2d', opt);
    const v = QUIET.make(box.dataset.src, box);
    let on = false, id = 0; const next = v.requestVideoFrameCallback ? f => v.requestVideoFrameCallback(f) : requestAnimationFrame, stop = n => v.cancelVideoFrameCallback ? v.cancelVideoFrameCallback(n) : cancelAnimationFrame(n);
    const paint = () => { if (v.readyState < 2) return; gf.drawImage(v, wide ? 0 : w, wide ? h : 0, w, h, 0, 0, w, h); gr.drawImage(v, 0, 0, w, h, 0, 0, w, h); box.classList.add('live'); };
    const loop = () => { paint(); stop(id); if (on) id = next(loop); };
    v.onloadeddata = loop;
    let at = 38, due = 0; const move = x => { at = Math.min(100, Math.max(0, x)); due ||= requestAnimationFrame(() => { due = 0; box.style.setProperty('--at', at + '%'); cut.value = at; }); };
    cut.oninput = () => move(+cut.value);
    // a finger can start anywhere on the clip: sideways drags the edge, up and down still scrolls the page
    let hold = null, x0 = 0, y0 = 0, going = false; const to = e => { const r = box.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 100); };
    box.onpointerdown = e => { if (e.button) return; hold = e.pointerId; x0 = e.clientX; y0 = e.clientY; going = e.pointerType === 'mouse'; box.setPointerCapture(hold); if (e.pointerType === 'mouse') { e.preventDefault(); cut.focus({ preventScroll: true }); to(e); } };
    box.onpointermove = e => { if (e.pointerId !== hold) return; const dx = Math.abs(e.clientX - x0); if (!going && dx > 5 && dx > Math.abs(e.clientY - y0)) going = true; if (going) to(e); };
    box.onpointerup = e => { if (e.pointerId === hold && (going || Math.hypot(e.clientX - x0, e.clientY - y0) < 8)) to(e); hold = null; }; box.onpointercancel = () => { hold = null; };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { if (calm) { v.preload = 'auto'; v.load(); } else QUIET.play(v); loop(); } else QUIET.stop(v); }).observe(box);
  });

  // Icons. In the service lists they are solid: w is white, d and l are red, n is a white line, k is cut out in the tile colour. In the three steps r is red.
  const art = {
    call: '<rect x="3.500" y="5" width="17" height="15.500" rx="3.500"/><path d="M3.500 10h17M8 2.800v4M16 2.800v4"/><path class="r" d="M9 15l2.200 2.200 4-4.200"/>',
    send: '<path d="M3.500 15v2.500a3 3 0 003 3h11a3 3 0 003-3V15"/><path class="r" d="M12 15.500v-12M7.500 7.800L12 3.300l4.500 4.500"/>',
    post: '<rect x="3" y="5" width="18" height="14" rx="4"/><path class="r f" d="M10.300 9.200l4.700 2.800-4.700 2.800z"/>',
    story: '<rect class="w" x="2.500" y="4" width="11" height="16" rx="2.600"/><rect class="d" x="15.500" y="4" width="6" height="7" rx="2"/><rect class="w" x="15.500" y="13" width="6" height="7" rx="2"/>',
    cuts: '<path class="w" d="M4.600 6.500h6.700L8.100 17.500H4.600A2.100 2.100 0 0 1 2.500 15.400V8.600A2.100 2.100 0 0 1 4.600 6.500Z"/><path class="w" d="M19.400 17.500h-6.700L15.900 6.500h3.500A2.100 2.100 0 0 1 21.500 8.600v6.800A2.100 2.100 0 0 1 19.400 17.500Z"/><path class="l" d="M14.700 3 9.300 21"/>',
    motion: '<rect class="w" x="3" y="13" width="4.800" height="8" rx="1.500"/><rect class="w" x="9.600" y="8.500" width="4.800" height="12.500" rx="1.500"/><rect class="d" x="16.200" y="3" width="4.800" height="18" rx="1.500"/>',
    cc: '<path class="w" fill-rule="evenodd" d="M5.500 4h13A3.500 3.500 0 0 1 22 7.500v9a3.500 3.500 0 0 1-3.500 3.500h-13A3.500 3.500 0 0 1 2 16.500v-9A3.500 3.500 0 0 1 5.500 4ZM6.500 8.200a1.200 1.200 0 0 0 0 2.400h11a1.200 1.200 0 0 0 0-2.400Z"/><rect class="d" x="5.300" y="13" width="7.800" height="3.400" rx="1.700"/><rect class="k" x="14.700" y="13.500" width="4" height="2.400" rx="1.200"/>',
    colour: '<circle class="w" cx="8.800" cy="12" r="6.800"/><circle class="d" cx="15.200" cy="12" r="6.800"/><path class="k" d="M12 6A6.800 6.800 0 0 1 12 18A6.800 6.800 0 0 1 12 6Z"/>',
    sound: '<rect class="w" x="2" y="9.500" width="2.800" height="5" rx="1.400"/><rect class="w" x="6.300" y="6.500" width="2.800" height="11" rx="1.400"/><rect class="d" x="10.600" y="3" width="2.800" height="18" rx="1.400"/><rect class="w" x="14.900" y="7.500" width="2.800" height="9" rx="1.400"/><rect class="w" x="19.200" y="10" width="2.800" height="4" rx="1.400"/>',
    hook: '<path class="w" d="M3.500 8.500h5.200v4.200a3.300 3.300 0 0 0 6.600 0V8.500h5.200v4.200a8.500 8.500 0 0 1-17 0Z"/><path class="d" d="M5 3h2.200a1.500 1.500 0 0 1 1.500 1.500v2.700H3.500V4.500A1.500 1.500 0 0 1 5 3ZM16.800 3H19a1.500 1.500 0 0 1 1.500 1.500v2.700h-5.200V4.500A1.500 1.500 0 0 1 16.800 3Z"/>',
    offer: '<path class="w" d="M4.800 2.800h6.400a2.600 2.600 0 0 1 1.840.760l7.400 7.400a2.600 2.600 0 0 1 0 3.680l-5.800 5.800a2.600 2.600 0 0 1-3.680 0l-7.400-7.400A2.600 2.600 0 0 1 2.800 11.200V4.800a2 2 0 0 1 2-2Z"/><circle class="d" cx="7.900" cy="7.900" r="2.100"/>',
    broll: '<rect class="w" x="1.800" y="5.500" width="14" height="13" rx="3.200"/><path class="w" d="M17.300 10.700 20.700 8.300a.95.95 0 0 1 1.500.780v5.840a.95.95 0 0 1-1.500.780l-3.400-2.400Z"/><circle class="d" cx="6.400" cy="9.900" r="1.900"/>',
    music: '<path class="w" d="M8 5.700a1.700 1.700 0 0 1 1.350-1.660l9-1.900A1.700 1.700 0 0 1 20.400 3.800V16.500h-2.600V8.300L10.600 9.800V18.500H8Z"/><ellipse class="w" cx="6.900" cy="18.400" rx="3.700" ry="3.200"/><ellipse class="d" cx="16.700" cy="16.400" rx="3.700" ry="3.200"/>',
    cta: '<path class="w" d="M9.300 8.100 20.900 12.300a.95.95 0 0 1-.040 1.800l-4.560 1.500a.95.95 0 0 0-.600.600l-1.500 4.560a.95.95 0 0 1-1.800.040L8.100 9.300A.95.95 0 0 1 9.300 8.100Z"/><path class="l" d="M9.200 2.400v2.300M2.400 9.200h2.300M4.300 4.300l1.700 1.700"/>',
    phone: '<path class="n" d="M3.200 8V6A2.800 2.800 0 0 1 6 3.200h2M16 3.200h2A2.800 2.800 0 0 1 20.800 6v2M20.800 16v2a2.800 2.800 0 0 1-2.800 2.800h-2M8 20.800H6A2.800 2.800 0 0 1 3.200 18v-2"/><circle class="d" cx="12" cy="9.700" r="2.700"/><path class="d" d="M6.900 17.400a5.100 4 0 0 1 10.200 0Z"/>'
  };
  all('.kit li,.how li').forEach(l => l.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true">${art[l.dataset.i]}</svg>`));

  // On phones the bar gathers into a small pill on the way down and relaxes open on the way up. The scroll moves a target q (0 open,
  // 1 closed) and two springs without bounce chase it: P is the bar, C is what sits on it. Closing, the content leads; opening, the
  // bar does. A change of direction only changes the target, place and speed carry on. Transform and opacity only.
  {
    const root = document.documentElement, bar = $('#nav .bar'), left = $('#nav .plate.a'), right = $('#nav .plate.b'), mid = $('#nav .plate.m'), logo = $('#nav .brand'), word = $('#nav .brand span'), mark = $('#nav .brand i'), button = $('#nav .btn');
    const phone = matchMedia('(max-width:860px)'), still = matchMedia('(prefers-reduced-motion:reduce)'), P = { x: 0, v: 0 }, C = { x: 0, v: 0 };
    let q = 0, dir = 1, rev = 0, raf = 0, last = 0, idle = 0, shift = 0, wide = 0;
    const sat = t => Math.min(1, Math.max(0, t));
    const step = (s, to, response, dt) => { const w = 2 * Math.PI / response, d = s.x - to, k = s.v + w * d, e = Math.exp(-w * dt); s.x = to + (d + k * dt) * e; s.v = (s.v - w * k * dt) * e; };
    const render = (p, c) => {
      const f = sat(c / .45);
      left.style.transform = `translate3d(${-shift * (1 - p)}px,0,0)`; right.style.transform = `translate3d(${shift * (1 - p)}px,0,0)`;
      bar.style.transform = `scale(${1 - p / 13})`; logo.style.transform = `translate3d(${shift * c}px,0,0)`; button.style.transform = `translate3d(${-shift * sat((c - .08) / .92)}px,0,0)`;
      word.style.opacity = 1 - f; word.style.transform = `translate3d(${-6 * f}px,0,0)`;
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
      const w = bar.offsetWidth, h = bar.offsetHeight, css = getComputedStyle(bar), closed = Math.max(w * .5 + h * .25, parseFloat(css.paddingLeft) + mark.offsetWidth + 14 + button.offsetWidth + parseFloat(css.paddingRight));
      shift = (w - closed) / 2; left.style.width = right.style.width = closed + 'px'; mid.style.width = closed - h + 'px'; left.style.left = right.style.left = shift + 'px'; mid.style.left = shift + h / 2 + 'px'; render(Math.min(P.x, C.x), C.x);
    };
    measure(); wide = innerWidth; document.fonts?.ready.then(measure); addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; measure(); } });
    const pos = () => Math.max(0, Math.min(root.scrollHeight - innerHeight, scrollY)); let lastY = pos();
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

  // The tab bar on phones scales away to nothing just before the calendar comes in, and grows back over the same 180px on the way up.
  // The scroll sets the target p (0 there, 1 gone), one spring without bounce follows it. Turning around never resets place or speed.
  {
    const tab = $('#nav nav'), words = all('#nav nav a'), book = $('#book'), phone = matchMedia('(max-width:860px)'), still = matchMedia('(prefers-reduced-motion:reduce)');
    const sat = t => Math.min(1, Math.max(0, t)), W = 17.9; let x = 0, v = 0, to = 0, raf = 0, last = 0, idle = 0;
    const paint = () => {
      const e = x * x * (3 - 2 * x), off = x > .995, word = x ? 1 - sat(x / .45) : '';
      tab.style.transform = x ? `translateY(${12 * e}px) scale(${1 - e})` : ''; tab.style.opacity = x > .7 ? 1 - sat((x - .7) / .3) : ''; words.forEach(a => { a.style.opacity = word; });
      tab.style.pointerEvents = x > .3 ? 'none' : ''; tab.style.visibility = off ? 'hidden' : ''; tab.inert = off;
    };
    const frame = now => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30)), d = x - to, k = v + W * d, e = Math.exp(-W * dt); last = now;
      x = sat(to + (d + k * dt) * e); v = (v - W * k * dt) * e;
      const rest = Math.abs(x - to) < .001 && Math.abs(v) < .01; if (rest) { x = to; v = 0; }
      paint(); raf = rest ? 0 : requestAnimationFrame(frame);
    };
    const aim = t => {
      if (t === to && t === x) return; to = t;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    const look = () => {
      clearTimeout(idle);
      if (!phone.matches) { if (x || to) { cancelAnimationFrame(raf); raf = x = v = to = 0; paint(); } return; }
      const p = sat((200 - book.getBoundingClientRect().top + innerHeight) / 180);
      if (still.matches) { const t = p > .5 ? 1 : 0; tab.style.transition = 'opacity .15s'; tab.style.opacity = t ? 0 : ''; tab.style.pointerEvents = t ? 'none' : ''; tab.inert = !!t; return; }
      aim(p); if (p > 0 && p < 1) idle = setTimeout(() => aim(p < .5 ? 0 : 1), 120);
    };
    // Calendly arrives late and Safari's address bar comes and goes, so it looks again whenever a size changes
    addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); new ResizeObserver(look).observe(document.body); look();
  }

  // The calendar loads when somebody comes near it. If the page around the site blocks it, a button takes its place.
  {
    const box = $('#book'), url = box.dataset.url; let ok = false;
    const fail = () => { if (!ok) box.classList.add('off'); };
    addEventListener('message', e => { if (e.origin === 'https://calendly.com' && e.data && String(e.data.event).startsWith('calendly.')) { ok = true; box.classList.remove('off'); box.classList.add('ready'); if (e.data.event === 'calendly.page_height') { const n = parseInt(e.data.payload.height); if (n > 300) box.style.height = Math.min(n, 1400) + 'px'; } } });
    addEventListener('securitypolicyviolation', e => { if (String(e.blockedURI).includes('calendly')) fail(); });
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const f = document.createElement('iframe'); f.title = 'Pick a time for your call'; f.src = `${url}?embed_type=Inline&embed_domain=${encodeURIComponent(location.hostname || 'tipravisuals.com')}&primary_color=ff3b30&text_color=0b0b0c`; box.append(f); setTimeout(fail, 9000);
    }, { rootMargin: '3200px 0px' }).observe(box);
  }
}
