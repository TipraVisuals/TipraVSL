{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  all('video[controls]').forEach(v => PLAYER(v));

  // the categories, one on screen at a time. work.html#youtube opens one directly
  const tabs = all('#cats button'), parts = all('.cat');
  const turn = id => {
    if (!parts.some(p => p.dataset.cat === id)) id = parts[0].dataset.cat;
    parts.forEach(p => { if (p.dataset.cat !== id && !p.hidden) { p.querySelectorAll('video').forEach(v => QUIET.stop(v)); } p.hidden = p.dataset.cat !== id; }); halt();
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.to === id)); $('#one').hidden = id !== 'ads';
  };
  tabs.forEach(b => { b.onclick = () => { turn(b.dataset.to); try { history.replaceState(null, '', '#' + b.dataset.to); } catch { } if (scrollY > 200) scrollTo({ top: 0, behavior: 'instant' }); }; });

  // ads: everything, or one client. "All" starts with a few rows, the button under them opens the rest
  const more = $('#more'), rest = $('#rest'), { ads } = ADS, first = innerWidth <= 860 ? 12 : 20; let kind = 'All', open = false;
  const one = $('#one select'); ADS.fill(more, ads); const cards = [...more.children], kinds = ['All', ...ADS.kinds.filter(k => ads.filter(a => a.includes(k)).length > 2)];
  const sort = () => {
    let n = 0; const full = kind === 'All'; rest.hidden = !full || open;
    cards.forEach((f, i) => { const on = full ? open || i < first : ads[i].includes(kind); f.hidden = !on; n += on; if (!on) QUIET.stop(f.querySelector('video')); });
    more.setAttribute('aria-label', `${n} vertical ads`); all('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.textContent === kind)); one.value = kind;
  };
  $('#kinds').innerHTML = kinds.map(k => `<button>${k}</button>`).join('');
  all('#kinds button').forEach(b => { b.onclick = () => { kind = b.textContent; sort(); }; });
  one.innerHTML = kinds.map(k => `<option value="${k}">${k === 'All' ? 'All clients' : k}</option>`).join(''); one.onchange = () => { kind = one.value; sort(); };
  rest.textContent = `Show all ${ads.length} ads`; rest.onclick = () => { open = true; sort(); cards[first].querySelector('button')?.focus({ preventScroll: true }); }; sort();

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
  const halt = () => { if (!film) return; film.remove(); film = null; peek.classList.remove('playing'); if (peek.parentNode !== home) home.prepend(peek); };
  const play = n => {
    halt(); pick(n); all('audio,video.own').forEach(o => o.pause());
    if (innerWidth <= 860) links[n].parentNode.prepend(peek);
    film = document.createElement('iframe'); film.title = films[n][1]; film.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; film.allowFullscreen = true; film.referrerPolicy = 'strict-origin-when-cross-origin';
    film.src = `https://www.youtube-nocookie.com/embed/${films[n][4]}?autoplay=1&rel=0&playsinline=1`; peek.append(film); peek.classList.add('playing');
  };
  const inside = !/claudeusercontent\.com$/.test(location.hostname);   // the claude.ai preview blocks YouTube players, there a click opens YouTube
  links.forEach((a, n) => { a.onmouseenter = a.onfocus = () => film || pick(n); a.onclick = e => { if (!inside || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); play(n); }; });
  peek.querySelector('button').onclick = () => links[shots.findIndex(m => m.classList.contains('on'))].click();
  document.addEventListener('play', e => { if (e.target.matches('audio,video.own')) halt(); }, true);

  turn(location.hash.slice(1)); addEventListener('hashchange', () => turn(location.hash.slice(1)));
}
