{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The first thing on the page: Tipra's own VSL (clients film, final of 1 Jan 2027). Phones get the light files ending in -s. Without src the box shows the logo and one line.
  // To put it in: the file in media/, its still in img/, then src, poster and name here. Sam's VSL is on the work page.
  // Outreach messages can link to tipravisuals.com/#watch
  const small = matchMedia('(max-width:860px)').matches;
  const VSL = { src: small ? 'media/tipra-vsl-s.mp4?v=2' : 'media/tipra-vsl.mp4?v=2', poster: small ? 'img/tipra-vsl-s.webp' : 'img/tipra-vsl.webp', label: '', name: 'Tipra’s video for new clients, 1 minute 5 seconds' };
  $('#watch').innerHTML = VSL.src
    ? `<video controls playsinline preload="none" poster="${VSL.poster}" src="${VSL.src}" aria-label="${VSL.name}"></video>`
    : `<div class="soon">${$('.brand [data-logo]').innerHTML}<p>Our video is coming soon</p></div>`;
  if (VSL.src && VSL.label) $('#watch').insertAdjacentHTML('afterend', `<p class="whose">${VSL.label}</p>`);

  $('#watch video')?.addEventListener('play', () => { const w = $('.whose'); if (w) w.style.visibility = 'hidden'; }, { once: true });
  all('video[controls]').forEach(v => PLAYER(v));
  // when the VSL is over, its still comes back, so no button sits on Tipra's face
  $('#watch video')?.addEventListener('ended', e => { const v = e.target; v.closest('.vp').classList.remove('began', 'runs', 'up'); v.load(); });
  // reviews on phones: a tapped one opens to full width, one at a time, the button in its corner makes it small again
  const light = matchMedia('(max-width:860px)'), phone = matchMedia('(max-width:599px)'), says = all('.say');
  const resize = (say, open) => {
    const box = say.querySelector('.vp'), top = say.getBoundingClientRect().top, was = says.map(x => x.offsetHeight);
    says.forEach(x => { const b = x.querySelector('.vp'), v = b.querySelector('video'); if (x === say ? !open : b.classList.contains('began')) { v.pause(); b.classList.remove('began', 'runs', 'up'); } });
    if (open) box.classList.add('began');
    scrollBy({ top: say.getBoundingClientRect().top - top, behavior: 'instant' });   // the tapped card stays under the finger when one above it closes
    const now = say.getBoundingClientRect().top, end = say.offsetHeight, from = was[says.indexOf(say)];
    if (!calm && say.animate) say.animate([{ height: from + 'px' }, { height: end + 'px' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (now < 74 || (open && now + box.offsetHeight > innerHeight - 84)) scrollTo({ top: scrollY + now - 84, behavior: calm ? 'instant' : 'smooth' });
  };
  says.forEach(say => {
    say.insertAdjacentHTML('beforeend', `<button class="small" type="button" aria-label="Make ${say.querySelector('.who b').textContent}’s video small again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4v6H4M14 20v-6h6M10 10L3.500 3.500M14 14l6.500 6.500"/></svg></button>`);
    say.querySelector('.small').onclick = () => resize(say, false);
  });
  document.addEventListener('play', e => { const say = e.target.closest('.say'); if (say && phone.matches && !say.querySelector('.began')) resize(say, true); }, true);

  // Coming from work.html to a section: be there at once, and once more when everything has its height. Not after the visitor has moved.
  if (location.hash.length > 1 && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    const root = document.documentElement, go = () => { const to = document.getElementById(location.hash.slice(1)); if (to && !moved) to.scrollIntoView({ behavior: 'instant' }); }; let moved = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { moved = true; }, { once: true, passive: true }));
    root.style.scrollBehavior = 'auto'; setTimeout(go); addEventListener('load', () => setTimeout(() => { go(); root.style.scrollBehavior = ''; }, 60));
  }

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

  // The small boxes floating in the first screen (laptops: all six beside the video, phones: the first four).
  // Followings, read from each client's own public page on 29 Dec 2026
  $('#faces').innerHTML = [['alexcosta', 'Alex Costa', '4.16M', 'YouTube', '@alexcosta'], ['ruri', 'Ruri Ohama', '1.55M', 'YouTube', '@RuriOhama'], ['benkelly', 'Ben Kelly', '865K', 'Instagram', 'benkellyone'], ['jackcole', 'Jack Cole', '486K', 'YouTube', '@itsjackcole'], ['camilo2', 'Camilo Castaneda', '158K', 'YouTube', '@camicees'], ['joshlyons', 'Josh Lyons', '151K', 'Instagram', 'joshlyons.sales']]
    .map(([i, n, f, on, at]) => `<li><a href="https://www.${on.toLowerCase()}.com/${at}" target="_blank" rel="noopener" aria-label="${n}, ${f} on ${on}"><img src="img/${i}.jpg" alt=""><span>${n}<small>${f}<i> on ${on}</i></small></span></a></li>`).join('');
  new IntersectionObserver(([e]) => $('#faces').classList.toggle('still', !e.isIntersecting)).observe($('#open'));

  // The homepage row: one long video, then three shorts. To swap a short: take another name from the list in js/ads.js. All the work is on work.html.
  const PICKS = ['ad-1000', 'sf-teen', 'sf-price'];
  ADS.fill($('#reel'), PICKS.map(n => ADS.ads.find(a => a[0] === n)));
  $('#reel').insertAdjacentHTML('afterbegin', `<figure class="long"><a class="tube" data-yt="TxRftl749TI" data-clip="ben2-clip" href="https://www.youtube.com/watch?v=TxRftl749TI" target="_blank" rel="noopener" aria-label="Play Ben Kelly’s video, Running a business in five hours a week"><img src="img/ben2-clip.webp" alt="" loading="lazy"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2l14 8-14 8z"/></svg></a><figcaption>Running a business in five hours a week<small>Ben Kelly, YouTube</small></figcaption></figure>`);

  // clips for the .tube cards (make-live.py only ships files named somewhere in the code): ben-clip ben-clip-s ben2-clip ben2-clip-s
  const tubes = all('.tube'), untube = () => tubes.forEach(t => t.querySelector('iframe')?.remove());
  const inside = !/claudeusercontent\.com$/.test(location.hostname);   // the claude.ai preview blocks YouTube players, there a click opens YouTube
  tubes.forEach(tube => {
  tube.onclick = e => { if (!inside || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); untube(); all('audio,video.own').forEach(o => o.pause()); const f = document.createElement('iframe'); f.title = tube.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = `https://www.youtube-nocookie.com/embed/${tube.dataset.yt}?autoplay=1&rel=0&playsinline=1`; tube.append(f); };
  // Ben's video plays by itself like the clips below it: its first 25 seconds, silent. A tap plays the full video from YouTube with sound.
  if (!calm) {
    const clip = QUIET.make(`media/${tube.dataset.clip || 'ben-clip'}${light.matches ? '-s' : ''}.mp4`, tube); QUIET.frame(clip, () => tube.classList.add('runs'), () => tube.classList.remove('runs')); tube.prepend(clip);
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !tube.querySelector('iframe')) QUIET.play(clip); else QUIET.stop(clip); }, light.matches ? { rootMargin: '600px 0px' } : { threshold: .2 }).observe(tube);   // iPhones load nothing before play, so phones start it one screen early
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { clip.preload = 'auto'; clip.load(); o.disconnect(); } }), { rootMargin: light.matches ? '2600px 0px' : '700px 0px' }).observe(tube);
    tube.addEventListener('click', () => { if (inside) QUIET.stop(clip); });
  }
  });
  document.addEventListener('play', e => { if (e.target.matches('audio,video.own')) untube(); }, true);

  // voice notes, real waveforms, silent until pressed
  const voices = [
    ['Jack Cole', 'jackcole-testimonial.mp3', '0:14', 'I have watched the videos you’ve created perhaps 1,100 times.', 'Coach for video editors', '486K', 'YouTube subscribers', 'jackcole', [0, 1, 1, 0, 0, 3, 19, 42, 44, 35, 23, 25, 39, 43, 42, 29, 16, 14, 43, 97, 99, 49, 32, 46, 54, 58, 60, 59, 66, 79, 71, 52, 57, 47, 25, 14, 13, 10, 19, 33, 33, 34, 47, 58, 50, 30, 23, 16, 6, 1, 0, 0, 0, 0, 0, 2, 11, 24, 27, 34, 42, 55, 82, 87, 62, 52, 54, 47, 44, 57, 85, 88, 62, 43, 22, 6, 1, 0, 0, 0, 0, 0, 0, 0, 1, 10, 30, 60, 87, 74, 38, 47, 94, 99, 75, 54, 43, 25, 26, 44, 45, 48, 43, 45, 67, 79, 63, 47, 41, 36, 23, 14, 17, 20, 30, 46, 52, 46, 40, 22, 11, 18, 41, 59, 46, 49, 67, 58, 50, 65, 75, 70, 45, 16, 3, 5, 34, 74, 73, 71, 84, 77, 66, 48, 41, 41, 44, 44, 43, 46, 39, 40, 54, 61, 70, 71, 76, 77, 66, 47, 21, 5, 1, 1, 1, 1, 1, 1, 2, 16, 42, 66, 94, 99, 89, 54, 44, 43, 32, 17, 8, 3, 1, 0, 1, 5, 8, 5, 1, 0, 1, 3, 14, 44, 79, 86, 74, 55, 55, 60, 62, 62, 58, 50, 39, 21, 10, 27, 51, 37, 18, 13, 10, 11, 15, 13, 8, 3, 1, 1]],
    ['Josh Lyons', 'josh.mp3', '0:12', 'It was just excellent, so thank you so much.', 'Sales coach', '151K', 'Instagram followers', 'joshlyons', [13, 23, 47, 67, 62, 70, 93, 87, 59, 43, 46, 43, 43, 55, 48, 52, 60, 71, 91, 99, 99, 87, 59, 47, 65, 64, 38, 32, 45, 46, 31, 25, 37, 55, 62, 70, 85, 79, 48, 19, 8, 5, 3, 3, 2, 3, 6, 10, 15, 34, 67, 71, 55, 42, 31, 33, 60, 68, 42, 23, 22, 27, 22, 12, 9, 13, 25, 33, 33, 30, 31, 41, 68, 89, 75, 65, 79, 80, 48, 31, 38, 41, 39, 27, 24, 34, 34, 48, 65, 70, 63, 40, 23, 21, 17, 9, 5, 5, 4, 3, 3, 9, 22, 33, 46, 75, 98, 97, 81, 61, 57, 80, 75, 45, 27, 41, 69, 86, 86, 84, 77, 55, 27, 11, 5, 4, 3, 2, 6, 13, 21, 45, 86, 99, 94, 82, 64, 57, 79, 88, 78, 69, 61, 50, 30, 24, 50, 83, 90, 73, 46, 32, 25, 13, 5, 3, 2, 1, 1, 1, 5, 27, 70, 96, 84, 58, 39, 33, 41, 50, 40, 48, 65, 50, 35, 31, 32, 25, 13, 7, 11, 28, 42, 41, 55, 57, 38, 26, 27, 42, 63, 63, 66, 55, 29, 18, 16, 10, 9, 17, 26, 25, 21, 26, 45, 57, 50, 38, 41, 40, 26, 22, 32, 35, 27, 16, 9, 6, 4, 3]]];
  $('#notes').innerHTML = voices.map(([n, f, d, q, w, num, on, i, b]) => `<figure class="note-v"><blockquote>“${q}”</blockquote><div class="tape"><button aria-label="Play ${n}’s voice note, ${d}"><svg viewBox="0 0 20 20"><path d="M4 2l14 8-14 8z"/></svg></button><div class="wave" aria-hidden="true"><canvas></canvas></div><time>${d}</time></div><div class="who"><img src="img/${i}.jpg" alt="" loading="lazy"><p><b>${n}</b>${w}</p><p class="num"><b>${num}</b><i> on </i>${on.split(' ')[0]}</p></div><audio preload="none" src="media/${f}?v=14"></audio></figure>`).join('');
  all('.note-v').forEach((n, at) => {
    const a = n.querySelector('audio'), b = n.querySelector('button'), path = b.querySelector('path'), label = b.getAttribute('aria-label');
    b.onclick = () => a.paused ? (a.play().catch(() => { })) : a.pause();
    a.onplay = () => { path.setAttribute('d', 'M4 2h4v16H4zM12 2h4v16h-4z'); b.setAttribute('aria-label', label.replace('Play', 'Pause')); };
    a.onpause = () => { path.setAttribute('d', 'M4 2l14 8-14 8z'); b.setAttribute('aria-label', label); };
    // the waveform: hairlines from the real recording, the colour glides through them, a click or drag jumps
    const box = n.querySelector('.wave'), cv = box.firstChild, g = cv.getContext('2d'), data = voices[at][8];
    let w = 0, h = 0, pos = 0, swell = 0, fade = 1, last = 0, busy = false, drag = false;
    const mix = (k, al) => `rgba(255,${Math.round(255 - 196 * k)},${Math.round(255 - 207 * k)},${(.3 + .7 * k) * al})`;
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
  $('#quotes').innerHTML = quotes.map(([q, n, w, i, num, on]) => `<li><q>${q}</q><div class="who"><img src="img/${i}.jpg" alt="" loading="lazy"><p><b>${n}</b>${num ? `${num} on ${on.split(' ')[0]}` : w}</p></div></li>`).join('');

  // One file holds raw and finished together, so the two can never drift apart. Tall clips sit side by side, wide ones on top of each other.
  // Each half has its own layer that is painted once per video frame. Dragging only moves the edge between them, it paints nothing.
  all('.compare').forEach(box => {
    const [raw, fin] = box.querySelectorAll('canvas'), cut = box.querySelector('input'), w = fin.width, h = fin.height, wide = w > h, opt = { alpha: false, desynchronized: false }, gr = raw.getContext('2d', opt), gf = fin.getContext('2d', opt);
    const v = QUIET.make(box.dataset.src, box);
    let on = false, id = 0; const next = v.requestVideoFrameCallback ? f => v.requestVideoFrameCallback(f) : requestAnimationFrame, stop = n => v.cancelVideoFrameCallback ? v.cancelVideoFrameCallback(n) : cancelAnimationFrame(n);
    const paint = () => { if (v.readyState < 2) return; gf.drawImage(v, wide ? 0 : w, wide ? h : 0, w, h, 0, 0, w, h); gr.drawImage(v, 0, 0, w, h, 0, 0, w, h); box.classList.add('live'); };
    const loop = () => { paint(); stop(id); if (on) id = next(loop); };
    v.onloadeddata = loop;
    // the picture can be opened all the way, the handle stops 34px before the edge and stays whole, the line fades out there
    let at = 38, due = 0, size = 0; const show = () => { const x = at / 100 * size, k = Math.min(size - 34, Math.max(34, x)); box.style.setProperty('--at', at + '%'); box.style.setProperty('--knob', k + 'px'); box.style.setProperty('--line', Math.max(0, 1 - Math.abs(x - k) / 14)); box.classList.toggle('only-fin', at < 24); box.classList.toggle('only-raw', at > 76); };
    new ResizeObserver(() => { size = box.clientWidth; show(); }).observe(box);
    const move = x => { at = Math.min(100, Math.max(0, x)); due ||= requestAnimationFrame(() => { due = 0; show(); cut.value = at; }); };
    cut.oninput = () => move(+cut.value); cut.onkeydown = () => box.classList.add('keys'); cut.onkeyup = e => { if (e.key === 'Tab') box.classList.add('keys'); }; cut.onblur = () => box.classList.remove('keys');
    // a finger can start anywhere on the clip: sideways drags the edge, up and down still scrolls the page
    let hold = null, x0 = 0, y0 = 0, going = false; const to = e => { const r = box.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 100); };
    box.onpointerdown = e => { if (e.button) return; box.classList.remove('keys'); hold = e.pointerId; x0 = e.clientX; y0 = e.clientY; going = e.pointerType === 'mouse'; box.setPointerCapture(hold); if (e.pointerType === 'mouse') { e.preventDefault(); cut.focus({ preventScroll: true }); to(e); } };
    box.onpointermove = e => { if (e.pointerId !== hold) return; const dx = Math.abs(e.clientX - x0); if (!going && dx > 5 && dx > Math.abs(e.clientY - y0)) going = true; if (going) to(e); };
    box.onpointerup = e => { if (e.pointerId === hold && (going || Math.hypot(e.clientX - x0, e.clientY - y0) < 8)) to(e); hold = null; }; box.onpointercancel = () => { hold = null; };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { if (calm) { v.preload = 'auto'; v.load(); } else QUIET.play(v); loop(); } else QUIET.stop(v); }).observe(box);
  });

  // Icons for the three steps, the part marked r is red.
  const art = {
    call: '<rect x="3.500" y="5" width="17" height="15.500" rx="3.500"/><path d="M3.500 10h17M8 2.800v4M16 2.800v4"/><path class="r" d="M9 15l2.200 2.200 4-4.200"/>',
    send: '<path d="M3.500 15v2.500a3 3 0 003 3h11a3 3 0 003-3V15"/><path class="r" d="M12 15.500v-12M7.500 7.800L12 3.300l4.500 4.500"/>',
    post: '<rect x="3" y="5" width="18" height="14" rx="4"/><path class="r f" d="M10.300 9.200l4.700 2.800-4.700 2.800z"/>'
  };
  all('.how li').forEach(l => l.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true">${art[l.dataset.i]}</svg>`));

  // The services lists look like the edit itself: every task is a track, and every clip shows what it is. Frames are real ones from that
  // video, always at their own proportions (a clip is filled with whole frames and cut off, like in an editing program). The words are said
  // or shown in the video. A clip is [from, to, kind, content] in percent; to = 0 means as wide as its words.
  {
    const strips = ['img/strip-yt.webp', 'img/strip-vsl.webp', 'img/strip-ad.webp'].map(u => `url("${new URL(u, document.baseURI)}")`);
    const cuts = [21, 7, 5, 16, 6, 11, 4, 17, 13], full = [[0, 100]];
    const hook = t => [[0, 0, 'line', `<svg viewBox="0 0 16 16"><path d="M9 1L3 9h4l-1 6 6-8H8z"/></svg>${t}`]], cc = w => w.map(t => [0, 0, 'cc', t]);
    const pace = () => { let x = 0; return cuts.map((w, i) => [x, x += w, 't', i % 8]); }, reel = l => l.map(([a, b, n]) => [a, b, 'film', n]);
    const speech = (() => { let q = 99, d = ''; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 100; i++) { const word = Math.sin(i / 3.1) + Math.sin(i / 7.3 + 1) > -.55, h = word ? 2.5 + rnd() * 8 : .7; d += `M${i * 3 + 1.5} ${12 - h}v${2 * h}`; } return `<svg class="speech" viewBox="0 0 300 24" preserveAspectRatio="none"><path d="${d}"/></svg>`; })();
    const song = (() => { const up = []; for (let i = 0; i <= 150; i++) { const beat = i % 10 / 10, build = .38 + .62 * Math.min(1, i / 95); up.push([i * 2, (1.4 + 9.2 * Math.exp(-beat * 3.2) * build * (i % 40 < 10 ? 1 : .74)).toFixed(1)]); } return `<b class="tune"><svg viewBox="0 0 16 16"><path d="M6 2.600l7-1.400v9.300a2.200 2.200 0 11-1.500-2.100V4.700L7.500 5.500v6.900A2.200 2.200 0 116 10.300z"/></svg></b><svg class="song" viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M${up.map(([x, h]) => `${x} ${12 - h}`).join('L')}L${up.reverse().map(([x, h]) => `${x} ${12 + +h}`).join('L')}z"/></svg>`; })();
    const lanes = [
      { story: [[0, 19, 'part', 'Hook'], [19, 47, 'part', 'Problem'], [47, 77, 'part', 'Numbers'], [77, 100, 'part', 'Payoff']], cuts: pace(),
        motion: [[3, 0, 'card', '0% <em>→</em> <strong>5%</strong>'], [39, 0, 'card', '<u style="height:35%"></u><u style="height:55%"></u><u style="height:75%"></u><u class="hot" style="height:100%"></u>'], [60, 0, 'card', '<svg viewBox="0 0 16 16"><path d="M3 8.500l3.200 3.200L13 4.800"/></svg>To qualify']],
        cc: cc(['This is', 'what it', 'used to', 'take']), colour: [[0, 38, 'flat', 0], [38, 100, 't', 0]], sound: [[0, 100, 'w', speech]] },
      { hook: hook('If you’re doing 7 figures'), cuts: pace(), offer: [[24, 0, 'line soft', '<svg viewBox="0 0 16 16"><path d="M8 1.500h6.500V8L8 14.500 1.500 8z"/></svg>Save you a lot of money']], broll: reel([[8, 36, 1], [41, 62, 2], [67, 95, 5]]), music: [[0, 100, 'w', song]],
        cta: [[56, 0, 'press', 'Book a call<svg viewBox="0 0 16 16"><path d="M3 1.500l10 6-4.500 1.200L6.200 13z"/></svg>']] },
      { hook: hook('Over a thousand ads of myself'), phone: [[0, 24, 'crop', 0], [25, 49, 'crop', 3], [50, 74, 'crop', 4], [75, 99, 'crop', 7]], cc: cc(['If you', 'own a', 'business', 'that does']), cuts: pace(), broll: reel([[5, 30, 4], [36, 61, 6], [69, 94, 5]]), sound: [[0, 100, 'w', speech]] }
    ];
    const frames = (n, count, step) => Array.from({ length: count }, (_, i) => `<b style="--f:${(n + i * step) % 8}"></b>`).join('');
    all('.kit').forEach((kit, k) => {
      kit.style.setProperty('--strip', strips[k]); kit.style.setProperty('--wide', strips[1]);
      kit.querySelectorAll('li').forEach(li => {
        const id = li.dataset.i, clips = lanes[k][id];
        li.insertAdjacentHTML('beforeend', `<span class="lane ${id}" aria-hidden="true">${clips.map(([a, b, t, c]) => `<i class="${t}" style="${t === 'cc' ? '' : `left:${a}%;`}${b ? `width:${b - a}%` : ''}">${t === 't' || t === 'flat' ? frames(c, id === 'colour' ? 9 : 4, 0) : t === 'film' ? frames(c, 8, 0) : t === 'crop' ? frames(c, 1, 0) : c}</i>`).join('')}</span>`);
      });
      kit.insertAdjacentHTML('beforeend', '<li class="now" aria-hidden="true"><i></i></li>');
    });
    // the playheads only run while their panel is on screen, a running animation costs work on every frame wherever it is
    const go = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('plays', e.isIntersecting))); all('.kit').forEach(k => go.observe(k));
  }

  // The calendar loads when somebody comes near it. If the page around the site blocks it, a button takes its place.
  {
    const box = $('#book'), url = box.dataset.url; let ok = false;
    const fail = () => { if (!ok) box.classList.add('off'); };
    addEventListener('message', e => { if (e.origin === 'https://calendly.com' && e.data && String(e.data.event).startsWith('calendly.')) { ok = true; box.classList.remove('off'); box.classList.add('ready'); if (e.data.event === 'calendly.page_height') { const n = parseInt(e.data.payload.height); if (n > 300) box.style.height = Math.min(n, 1400) + 'px'; } } });
    addEventListener('securitypolicyviolation', e => { if (String(e.blockedURI).includes('calendly')) fail(); });
    // Browsers hold back a frame that is still far below the screen, so Calendly only answers once the box can be seen. The clock runs from there,
    // and a late answer still brings the calendar back (31 Dec 2026: it used to give up while the visitor was still reading further up).
    let clock = 0; new IntersectionObserver(([e]) => { clearTimeout(clock); if (e.isIntersecting && !ok) clock = setTimeout(fail, 8000); }).observe(box);
    const load = () => { if (box.querySelector('iframe')) return;
      const f = document.createElement('iframe'); f.title = 'Pick a time for your call'; f.src = `${url}?embed_type=Inline&embed_domain=${encodeURIComponent(location.hostname || 'tipravisuals.com')}&primary_color=ff3b30&text_color=0b0b0c`; box.append(f);
    };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '3200px 0px' }).observe(box);
    document.querySelectorAll('a[href="#book"]').forEach(a => ['pointerenter', 'pointerdown', 'focus', 'click'].forEach(n => a.addEventListener(n, load, { passive: true })));
  }
}

// Chrome prepares each drawing effect the first time it paints it, which cost up to 400 ms in the middle of a scroll at "What we edit".
// So a copy nobody can see is painted once right after loading, while the page still stands still.
if (window.chrome) addEventListener('load', () => setTimeout(() => {
  const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.inert = true;
  box.style.cssText = 'position:fixed;inset:0;overflow:hidden;opacity:.004;pointer-events:none;will-change:transform;z-index:0';
  document.querySelectorAll('.svc').forEach(a => { const c = a.cloneNode(true); c.querySelectorAll('video,iframe').forEach(v => v.remove()); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); c.style.cssText = 'position:absolute;top:0;left:0;width:100%;margin:0;padding:20px'; box.append(c); });
  document.body.append(box); setTimeout(() => box.remove(), 900);
}, 500), { once: true });
