// The logo lives here once. The header and the frames that form the logo at the bottom read it. The browser tab icon is img/icon.svg.
// To swap it: paste the new shape as SVG path data. `accent` is the part shown in the accent colour and can be ''.
// The colours live at the top of css/site.css (--paper, --ink, --red); the 3D frames read them from there too.
window.BRAND = {
  view: [40, 105, 920, 790],   // viewBox of the logo: x, y, width, height
  mark: 'M482 105L588 340L960 340L960 105ZM40 340L230 340L230 895L500 895L500 589L282 105L40 105Z',
  accent: 'M320 105L444 105L630 517L694 374L819 374L630 795Z'
};
{
  const { view: [x, y, w, h], mark, accent } = BRAND;
  const svg = (ink, red) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><path fill="${ink}" d="${mark}"/><path fill="${red}" d="${accent}"/></svg>`;
  document.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = svg('currentColor', 'var(--red)'); });
}

// Silent videos that play by themselves. iPhones only play a video that is part of the page, and may refuse the first
// try (low power mode, a call, a slow connection), so every wanted video is tried again each second and on every tap.
window.QUIET = (() => {
  const want = new Set(), go = v => { if (v.paused && !v.controls) { v.muted = true; const p = v.play(); p && p.catch(() => { }); } }, all = () => { if (!document.hidden) want.forEach(go); };
  // A download that hangs or fails (download managers grab videos, connections drop) never gets better by itself: after 6 seconds
  // without a single new byte the video is asked for again, the second time as a plain file. Two tries, then the still picture stays.
  const care = v => {
    if (v.readyState > 2 || !(v.error || !v.paused)) { v.dry = 0; return; }
    if ((v.dry = (v.dry || 0) + 1) < (v.error ? 2 : 6) || (v.tries || 0) > 1) return;
    v.dry = 0; v.tries = (v.tries || 0) + 1; const src = v.first || (v.first = v.getAttribute('src'));
    if (v.tries < 2) { v.src = src + (src.includes('?') ? '&' : '?') + 'again'; go(v); }
    else fetch(src + (src.includes('?') ? '&' : '?') + 'file').then(r => r.ok ? r.blob() : Promise.reject()).then(b => { v.src = URL.createObjectURL(b); if (want.has(v)) go(v); }).catch(() => { });
  };
  setInterval(() => { all(); if (!document.hidden) want.forEach(care); }, 1000); ['touchend', 'click', 'keydown'].forEach(n => addEventListener(n, all, { passive: true })); document.addEventListener('visibilitychange', all); addEventListener('pageshow', all);
  // Safari drops the poster before the first frame is there, which shows as a dark flash. So the still picture is a real picture under
  // (or over) the video, and `on` is told only once a frame is really on screen. `off` runs whenever the video loses its file.
  const frame = (v, on, off) => {
    let up = false; const show = () => { if (!up && v.readyState > 1) { up = true; on(); } };
    const ask = () => { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(show); };
    v.addEventListener('emptied', () => { up = false; off(); ask(); }); v.addEventListener('timeupdate', () => { if (v.currentTime > .12) show(); }); ask();
  };
  return {
    frame, play(v) { want.add(v); go(v); }, stop(v) { want.delete(v); v.pause(); }, drop(v) { want.delete(v); },
    make(src, host) { const v = document.createElement('video'); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.preload = 'none'; v.className = 'source'; v.src = src; v.addEventListener('progress', () => { v.dry = 0; }); host.append(v); return v; }
  };
})();
