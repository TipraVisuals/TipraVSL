"use strict";
(() => {
  const header = document.querySelector(".mast");
  if (!header) return;
  const prefersStillness = window.matchMedia("(prefers-reduced-motion: reduce)");
  let animation = 0;
  let crossPage = null;
  try {
    crossPage = JSON.parse(sessionStorage.getItem("tipra-section") || "null");
    sessionStorage.removeItem("tipra-section");
  } catch {}

  function stop() {
    cancelAnimationFrame(animation);
    if (animation) { document.documentElement.classList.remove("travelling"); window.dispatchEvent(new Event("travel-end")); }
    animation = 0;
  }
  function destination(element) {
    const root = document.documentElement;
    const height = Math.max(root.scrollHeight - window.innerHeight, 0);
    const top = element.getBoundingClientRect().top + window.scrollY;
    const inside = parseFloat(getComputedStyle(element).paddingTop) || 0;
    const offset = Math.max(0, header.offsetHeight + 9 - inside);
    return Math.max(0, Math.min(height, top - offset));
  }
  function travel(element) {
    stop();
    const from = window.scrollY;
    const to = destination(element);
    const distance = to - from;
    const root = document.documentElement;
    const done = () => {
      if (!element.hasAttribute("tabindex")) element.tabIndex = -1;
      element.focus({preventScroll: true});
      animation = 0;
      root.classList.remove("travelling");
      window.dispatchEvent(new Event("travel-end"));
    };
    // other parts of the page hold heavy work (starting films) until the glide lands
    root.classList.add("travelling");
    if (Math.abs(distance) < 3 || prefersStillness.matches) {
      window.scrollTo(0, to);
      done();
      return;
    }
    const begin = performance.now();
    // Long trips take longer, so the page visibly travels: a slow start, a glide, and a soft landing.
    const duration = Math.min(1700, 700 + 330 * Math.log1p(Math.abs(distance) / window.innerHeight));
    function frame(now) {
      const t = Math.min(1, (now - begin) / duration);
      const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, from + distance * eased);
      if (t < 1) animation = requestAnimationFrame(frame);
      else done();
    }
    animation = requestAnimationFrame(frame);
  }
  const sectionIds = new Set(["hero", "compare", "work", "clients", "testimonials", "services", "contact"]);
  function sameDocument(a, b) {
    const home = path => path.replace(/\/index\.html$/, "/");
    return a.origin === b.origin && home(a.pathname) === home(b.pathname) && a.search === b.search;
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    const url = new URL(link.href, location.href);
    const id = url.hash.slice(1);
    if (!sectionIds.has(id) || url.origin !== location.origin) return;
    if (!sameDocument(url, location)) {
      if (location.protocol === "file:") return;
      try {
        sessionStorage.setItem("tipra-section", JSON.stringify({id, pathname: url.pathname, at: Date.now()}));
      } catch {return;}
      event.preventDefault();
      url.hash = "";
      location.assign(url.href);
      return;
    }
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);
    travel(section);
  });
  for (const type of ["wheel", "touchstart", "pointerdown", "popstate", "pagehide"]) {
    window.addEventListener(type, stop, {passive:true});
  }
  window.addEventListener("keydown", event => {
    if (["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"," "].includes(event.key)) stop();
  });
  if (crossPage && Date.now() - crossPage.at < 10000 && sameDocument(new URL(crossPage.pathname, location.href), location) && sectionIds.has(crossPage.id)) {
    const section = document.getElementById(crossPage.id);
    if (section) {
      history.replaceState(history.state, "", "#" + section.id);
      document.fonts.ready.then(() => requestAnimationFrame(() => travel(section)));
    }
  }
})();
