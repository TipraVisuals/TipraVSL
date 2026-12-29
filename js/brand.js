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
