// The site's own video player, in place of the browser's. Every <video controls> on a page gets it by itself.
// PLAYER(video, box) puts it on any other video (the ads use that). Without this file the browser's player stays, so nothing breaks.
// iPhones have no full screen for a page element, there the button opens Apple's full screen player.
window.PLAYER = (() => {
  const I = { play: 'M6 3.500l14 8.500-14 8.500z', stop: 'M6 4h4.500v16H6zM13.500 4H18v16h-4.500z' };
  const line = d => `<svg viewBox="0 0 24 24" class="l" aria-hidden="true"><path d="${d}"/></svg>`, fill = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const loud = 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a7.500 7.500 0 010 11', mute = 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5', wide = 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5';
  const clock = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const make = (v, box) => {
    const name = v.getAttribute('aria-label') || 'the video';
    if (!box) { box = document.createElement('span'); v.replaceWith(box); box.append(v); }
    box.classList.add('vp'); v.classList.add('own'); v.controls = false;
    box.insertAdjacentHTML('beforeend', `<button class="vp-go" type="button" aria-label="Play ${name}">${fill(I.play)}</button><span class="vp-bar"><button type="button" class="vp-p"></button><input class="vp-s" type="range" min="0" max="1000" value="0" step="1" aria-label="Position in the video"><span class="vp-t"><b>0:00</b><i></i></span><button type="button" class="vp-m"></button><button type="button" class="vp-f" aria-label="Full screen">${line(wide)}</button></span>`);
    const q = s => box.querySelector(s), go = q('.vp-go'), p = q('.vp-p'), s = q('.vp-s'), t = q('.vp-t b'), all = q('.vp-t i'), m = q('.vp-m'), f = q('.vp-f');
    let hide = 0, drag = false, raf = 0, touch = false;
    const start = () => { v.play().catch(() => { }); }, toggle = () => v.paused ? start() : v.pause();
    const show = (ms = 2400) => { box.classList.add('up'); clearTimeout(hide); hide = setTimeout(() => { if (!v.paused && !drag) box.classList.remove('up'); }, ms); };
    const paint = () => { const d = v.duration; if (d && !drag) { s.value = v.currentTime / d * 1000; } s.style.setProperty('--v', s.value / 10 + '%'); s.setAttribute('aria-valuetext', `${clock(v.currentTime)} of ${clock(d)}`); t.textContent = clock(v.currentTime); if (isFinite(d)) all.textContent = ` / ${clock(d)}`; };
    const run = () => { paint(); raf = v.paused || !box.classList.contains('up') ? 0 : requestAnimationFrame(run); };
    const state = () => { const on = !v.paused; box.classList.toggle('runs', on); if (on) box.classList.add('began'); p.innerHTML = fill(on ? I.stop : I.play); p.setAttribute('aria-label', on ? 'Pause' : 'Play'); show(); if (!raf) run(); };
    const sound = () => { m.innerHTML = line(v.muted || !v.volume ? mute : loud); m.setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off'); };
    go.onclick = p.onclick = toggle; m.onclick = () => { v.muted = !v.muted; if (!v.muted && !v.volume) v.volume = 1; show(); };
    v.addEventListener('play', state); v.addEventListener('pause', state); v.addEventListener('volumechange', sound); v.addEventListener('timeupdate', paint); v.addEventListener('loadedmetadata', paint);
    v.addEventListener('waiting', () => box.classList.add('waits')); ['playing', 'pause', 'canplay', 'error'].forEach(n => v.addEventListener(n, () => box.classList.remove('waits')));
    s.oninput = () => { drag = true; if (isFinite(v.duration)) v.currentTime = s.value / 1000 * v.duration; paint(); show(); }; s.onchange = () => { drag = false; show(); };
    const full = () => {
      const at = document.fullscreenElement || document.webkitFullscreenElement, open = box.requestFullscreen || box.webkitRequestFullscreen, free = document.fullscreenEnabled || document.webkitFullscreenEnabled;
      if (at) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (open && free) { const r = open.call(box); r && r.catch && r.catch(() => { }); }
      else if (v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); } catch { } }
    };
    if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled || v.webkitEnterFullscreen)) f.hidden = true;
    f.onclick = full;
    // mouse: a click plays and pauses. Finger: the first tap brings the controls, the next one puts them away
    box.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }); box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { show(); if (!raf) run(); } }); box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(500); });
    v.onclick = () => { if (!touch || v.paused) toggle(); else if (box.classList.contains('up')) box.classList.remove('up'); else { show(); if (!raf) run(); } };
    v.ondblclick = () => { if (!touch) full(); };
    box.addEventListener('keydown', e => {
      const k = e.key; if (e.ctrlKey || e.metaKey || e.altKey) return; show(); if (!raf) run();
      const jump = n => { if (isFinite(v.duration)) v.currentTime = Math.min(v.duration, Math.max(0, v.currentTime + n)); };
      if (k === 'ArrowRight') jump(5); else if (k === 'ArrowLeft') jump(-5); else if (k === 'f') full(); else if (k === 'm') m.click(); else if (k === 'k' || (k === ' ' && e.target === s)) toggle(); else return; e.preventDefault();
    });
    sound(); paint(); p.innerHTML = fill(I.play); p.setAttribute('aria-label', 'Play');
    return { go, play: p };
  };
  document.addEventListener('play', e => { if (e.target.matches('audio,video.own')) document.querySelectorAll('audio,video.own').forEach(o => o !== e.target && o.pause()); }, true);   // one voice at a time
  return make;
})();
