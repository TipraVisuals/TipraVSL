"use strict";
// Tipra's booking calendar (Calendly) loads only when the visitor gets near it, so the page stays fast.
(() => {
  const box = document.getElementById("calendar");
  if (!box) return;
  let loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    const s = document.createElement("script");
    s.src = "https://assets.calendly.com/assets/external/widget.js"; s.async = true;
    s.onload = () => {
      box.innerHTML = "";
      if (window.Calendly) window.Calendly.initInlineWidget({ url: box.dataset.url.replace(/&amp;/g, "&"), parentElement: box });
    };
    document.head.appendChild(s);
  }
  if ("IntersectionObserver" in window) new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "900px 0px" }).observe(box);
  else load();
})();
