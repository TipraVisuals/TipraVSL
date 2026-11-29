"use strict";
const readData = id => {
  const node = document.getElementById(id);
  return node ? JSON.parse(node.textContent) : [];
};
const films = new Map(readData("film-data").map(item => [item.key,item]));
const voices = readData("voice-data");
const viewer = document.getElementById("viewer");
const viewerBody = document.getElementById("viewer-body");
function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}
function link(label, url) {
  const item = node("a", label, "text-link");
  item.href = url;
  return item;
}
function present(title, parts) {
  document.getElementById("viewer-title").textContent = title;
  viewerBody.replaceChildren(...parts);
  if (!viewer.open) viewer.showModal();
  document.documentElement.style.overflow = "hidden";
  window.dispatchEvent(new Event("studio-viewer"));
  viewer.querySelector(".close-dialog").focus({preventScroll:true});
}
if (viewer) {
  viewer.querySelector(".close-dialog").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => {
    viewerBody.replaceChildren();
    document.documentElement.style.overflow = "";
    window.dispatchEvent(new Event("studio-viewer"));
  });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
}
function embedFrame(url, title, className) {
  const frame = node("iframe", "", className);
  frame.title = title;
  frame.src = url;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  return frame;
}
function postURL(id) {
  return "https://platform.twitter.com/embed/Tweet.html?id=" + id + "&theme=light&dnt=true";
}
function playFilm(item) {
  const onYouTube = item.kind === "youtube";
  const time = item.start || 0;
  if (location.protocol === "file:" && onYouTube) {
    window.open(item.url, "_blank", "noopener");
    return;
  }
  const url = onYouTube ? "https://www.youtube.com/embed/" + item.video + "?autoplay=1&rel=0&start=" + time : postURL(item.url.split("/").pop());
  const frame = embedFrame(url, item.title, onYouTube ? "youtube-player" : "x-player");
  const links = node("div", "", "dialog-links");
  links.append(link(onYouTube ? "Watch on YouTube" : "Open Tipra’s original post", item.url));
  if (item.slug) links.append(link("Project notes", "work/" + item.slug + "/index.html"));
  present(item.title, [frame, links]);
}
function plainClick(e) {
  return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && (e.button === 0 || e.button === undefined);
}
document.addEventListener("click",e => {
  const trigger=e.target.closest("[data-feature]");
  if (!trigger || !plainClick(e) || e.defaultPrevented) return;
  const film=films.get(trigger.dataset.feature);
  if (!film) return;
  e.preventDefault();
  playFilm(film);
});
document.querySelectorAll("[data-voice]").forEach(trigger => trigger.addEventListener("click", e => {
  if (!plainClick(e)) return;
  e.preventDefault();
  const info = voices[Number(trigger.dataset.voice)];
  const player = node(info.kind);
  player.controls = true;
  player.preload = "none";
  player.setAttribute("playsinline", "");
  player.setAttribute("aria-label", info.name + " testimonial");
  player.src = info.link;
  const panel = node("div", "", "dialog-links");
  panel.append(link("Open the original recording", info.link));
  present(info.name, [player, node("p", info.summary), panel]);
  player.play().catch(() => {});
}));
document.querySelectorAll("[data-case-post]").forEach(button => button.addEventListener("click", e => {
  if (!plainClick(e)) return;
  e.preventDefault();
  const frame = embedFrame(postURL(button.dataset.casePost), button.getAttribute("aria-label"), "official-case-embed");
  button.parentNode.replaceChildren(frame);
  frame.focus();
}));
const watch = document.querySelector("#watch iframe[data-film]");
if (watch) {
  const source = document.getElementById("original-film");
  const cues = [...document.querySelectorAll("[data-cue]")];
  function displayMoment(play) {
    const raw = new URLSearchParams(location.search).get("t");
    const seconds = raw && /^\d{1,5}$/.test(raw) ? Number(raw) : 0;
    source.href = "https://www.youtube.com/watch?v=" + watch.dataset.film + (seconds ? "&t=" + seconds + "s" : "");
    const url = new URL("https://www.youtube.com/embed/" + watch.dataset.film);
    url.searchParams.set("rel", "0");
    if (seconds) url.searchParams.set("start", seconds);
    if (play) url.searchParams.set("autoplay", "1");
    if (watch.src !== url.href) watch.src = url.href;
    cues.forEach(cue => {
      cue.setAttribute("aria-current", String(raw !== null && Number(cue.dataset.cue) === seconds));
      if (location.protocol === "file:") cue.href = "https://www.youtube.com/watch?v=" + watch.dataset.film + "&t=" + cue.dataset.cue + "s";
    });
  }
  cues.forEach(cue => cue.addEventListener("click", e => {
    if (location.protocol === "file:" || !plainClick(e)) return;
    e.preventDefault();history.pushState({}, "", cue.href);displayMoment(true);
    document.getElementById("watch").scrollIntoView({block:"start"});
  }));
  displayMoment(false);
  window.addEventListener("popstate", () => displayMoment(false));
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const automaticMotion = () => !reduced.matches && !navigator.connection?.saveData;
const available = () => !document.hidden && !viewer?.open;
const reel = document.getElementById("opening-screen");
if (reel) {
  const cards = [...reel.querySelectorAll(".screen-shot")];
  const videos = cards.map(card => card.querySelector("video"));
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  const transport = document.getElementById("sequence-toggle");
  const full = document.getElementById("active-film");
  let index = 0, visible = false, wanted = automaticMotion();
  let grab = null, suppressClick = 0, meter, change = 0;
  const current = () => videos[index];
  function progress() {
    cancelAnimationFrame(meter);
    const video = current();
    const portion = video.duration ? Math.min(1, video.currentTime / video.duration) : 0;
    chapters[index].style.setProperty("--progress", (100 * portion) + "%");
    if (!video.paused && !video.ended && visible && available()) meter = requestAnimationFrame(progress);
  }
  function updateTransport() {
    const action = wanted ? "Pause" : "Play";
    transport.dataset.state = wanted ? "pause" : "play";
    transport.querySelector("span").textContent = action;
    transport.setAttribute("aria-label", action + " opening sequence");
  }
  function sync() {
    const clip = current();
    if (visible && wanted && available()) {
      clip.play().catch(error => {
        if (clip !== current() || !visible || !available() || error.name === "AbortError") return;
        wanted = false;
        updateTransport();
      });
    } else clip.pause();
    progress();
    updateTransport();
  }
  function select(next, direction, position=0) {
    const prior = index;
    index = (next + cards.length) % cards.length;
    const token = ++change;
    const video = current();
    if (prior !== index) videos[prior].pause();
    cards.forEach((card,i) => {
      const offset = (i - index + cards.length) % cards.length;
      const pose = offset === 0 ? "centre" : offset === 1 ? "right" : "left";
      const oldPose = card.dataset.pose;
      card.getAnimations().filter(a => a.animationName?.startsWith("return-film")).forEach(a=>a.cancel());
      card.removeAttribute("data-return");
      if (oldPose !== "centre" && pose !== "centre" && oldPose !== pose) card.dataset.return = direction > 0 ? "right" : "left";
      card.dataset.pose = pose;
      card.setAttribute("aria-label",(pose === "centre" ? "Watch full video, " : "Select video, ") + card.dataset.title);
      chapters[i].setAttribute("aria-pressed",String(i === index));
      chapters[i].style.setProperty("--progress","0%");
    });
    function seek() {
      if (token !== change || !Number.isFinite(video.duration)) return;
      const target = Math.min(video.duration - .05,position * video.duration);
      if (Math.abs(video.currentTime-target)>.015) video.currentTime=target;
      progress();
    }
    if (video.readyState) seek();
    else if (position > 0) { video.addEventListener("loadedmetadata",seek,{once:true}); video.preload="auto"; }
    const nextCard = cards[index];
    document.getElementById("screen-title").textContent = nextCard.dataset.title;
    document.getElementById("screen-credit").textContent = nextCard.dataset.credit;
    full.dataset.feature = nextCard.dataset.shot;
    full.href = films.get(nextCard.dataset.shot).url;
    full.setAttribute("aria-label", "Watch " + nextCard.dataset.title + " in full");
    sync();
  }
  function toggle() { wanted = !wanted; sync(); }
  videos.forEach((video,i) => {
    video.muted = true;
    if (automaticMotion()) video.preload = "auto";
    video.addEventListener("playing",()=>{cards[i].classList.add("played");if (i === index) progress();});
    video.addEventListener("ended",()=>{if(i===index && wanted && visible && available()) select(index+1,1);});
  });
  cards.forEach((card,i)=>card.addEventListener("click",event=>{
    if (performance.now() < suppressClick) {event.preventDefault();return;}
    if (i===index) playFilm(films.get(card.dataset.shot));
    else select(i,card.dataset.pose === "right" ? 1 : -1);
  }));
  chapters.forEach((chapter,i)=>chapter.addEventListener("click",event=>{
    const strip = event.target.closest(".chapter-line");
    const box = strip?.getBoundingClientRect();
    const position = box && event.detail ? Math.min(.95,Math.max(0,(event.clientX - box.left) / box.width)) : 0;
    select(i,cards[i].dataset.pose === "left" ? -1 : 1,position);
  }));
  transport.addEventListener("click",toggle);
  reel.addEventListener("keydown",event=>{
    if (event.key === " " && event.target === reel) {event.preventDefault();toggle();return;}
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    select(index+step,step);
  });
  reel.addEventListener("dragstart",event=>event.preventDefault());
  reel.addEventListener("pointerdown",event=>{
    if(event.isPrimary && event.button===0) grab = {x:event.clientX,y:event.clientY,id:event.pointerId};
  });
  window.addEventListener("pointercancel",()=>{grab=null;});
  window.addEventListener("pointerup",event=>{
    if (!grab || !event.isPrimary || grab.id!==event.pointerId) return;
    const dx=event.clientX-grab.x, dy=event.clientY-grab.y;
    grab=null;
    if (Math.abs(dx)>32 && Math.abs(dx)>1.3*Math.abs(dy)) {
      suppressClick=performance.now()+320;
      const step=dx<0?1:-1;
      select(index+step,step);
    }
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.15;
    sync();
  },{threshold:[0,.15]}).observe(reel);
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("studio-viewer",sync);
  reduced.addEventListener("change",()=>{wanted=automaticMotion();sync();});
  updateTransport();
}
const statStops=[...document.querySelectorAll(".stat-stop")];
statStops.forEach(stop=>stop.addEventListener("click",()=>{
  const open=stop.getAttribute("aria-expanded")!=="true";
  statStops.forEach(other=>{
    const selected=open && other===stop;
    other.setAttribute("aria-expanded",String(selected));
    document.getElementById(other.getAttribute("aria-controls")).hidden=!selected;
  });
}));
const comparison = document.getElementById("comparison");
if (comparison) {
  const film = document.getElementById("paired-film");
  const wipe = document.getElementById("wipe");
  const play = document.getElementById("compare-play");
  const reset = document.querySelector(".match-reset");
  const canvases = [".source-take",".edit-take"].map(name=>comparison.querySelector(name+" canvas"));
  const contexts = canvases.map(c=>c.getContext("2d",{alpha:false}));
  let rendering = 0, watching = false;
  film.muted = true;
  function draw() {
    if (film.readyState < 2 || !watching) return;
    const half = film.videoWidth / 2;
    canvases.forEach((canvas,i)=>{
      if (canvas.width !== half || canvas.height !== film.videoHeight) {
        canvas.width=half;
        canvas.height=film.videoHeight;
      }
      contexts[i].drawImage(film,i*half,0,half,film.videoHeight,0,0,half,film.videoHeight);
    });
    comparison.classList.add("moving-frame");
  }
  function drawNext() {
    draw();
    if (!film.paused && !film.ended) rendering=requestAnimationFrame(drawNext);
  }
  function drawWipe() {
    comparison.style.setProperty("--wipe",wipe.value+"%");
    comparison.dataset.endpoint = Number(wipe.value)===100 ? "source" : Number(wipe.value)===0 ? "edit" : "";
    wipe.setAttribute("aria-valuetext",wipe.value+" percent source, "+(100-Number(wipe.value))+" percent finished");
  }
  function updateControl() {
    const playing=!film.paused && !film.ended;
    play.dataset.state=playing?"pause":"play";
    play.querySelector("span").textContent=playing?"Pause the shot":film.ended?"Replay the shot":"Play the shot";
  }
  if (!contexts.every(Boolean)) play.hidden=true;
  play.addEventListener("click",()=>{
    if (!film.paused && !film.ended) {film.pause();return;}
    if (film.ended) film.currentTime=0;
    watching=true;
    film.play().catch(updateControl);
  });
  film.addEventListener("playing",()=>{cancelAnimationFrame(rendering);drawNext();updateControl();});
  film.addEventListener("pause",()=>{cancelAnimationFrame(rendering);draw();updateControl();});
  film.addEventListener("ended",()=>{draw();updateControl();});
  wipe.addEventListener("input",drawWipe);
  reset.addEventListener("click",()=>{
    watching=false;
    film.pause();
    if (film.readyState) film.currentTime=0;
    comparison.classList.remove("moving-frame");
    wipe.value=36;
    drawWipe();updateControl();
  });
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)film.pause();}).observe(comparison);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)film.pause();});
  window.addEventListener("studio-viewer",()=>{if(!available())film.pause();});
  drawWipe();
}
const creditTabs = [...document.querySelectorAll("[data-commission-tab]")];
const credits = [...document.querySelectorAll("[data-client-panel]")];
function showCredit(index) {
  creditTabs.forEach((tab,i)=>{
    tab.setAttribute("aria-selected",String(i===index));
    tab.tabIndex=i===index?0:-1;
    credits[i].hidden=i!==index;
    if (i!==index) credits[i].querySelector("video").pause();
  });
}
creditTabs.forEach((tab,i)=>{
  tab.addEventListener("click",()=>showCredit(i));
  tab.addEventListener("keydown",event=>{
    let next;
    if (event.key==="ArrowRight") next=(i+1)%creditTabs.length;
    else if (event.key==="ArrowLeft") next=(i+creditTabs.length-1)%creditTabs.length;
    else if (event.key==="Home") next=0;
    else if (event.key==="End") next=creditTabs.length-1;
    else return;
    event.preventDefault();showCredit(next);creditTabs[next].focus();
  });
});
if (credits.length) showCredit(0);
for (const screen of document.querySelectorAll(".commission-screen")) {
  const clip=screen.querySelector("video");
  const control=screen.querySelector(".clip-toggle");
  let visible=false, visited=false, manual=false;
  clip.muted=true;
  function update() {
    const playing=!clip.ended && !clip.paused;
    const label=playing?"Pause":clip.ended?"Replay":"Play";
    control.dataset.state=playing?"pause":"play";
    control.querySelector("span").textContent=label+" excerpt";
    control.setAttribute("aria-label",label+" excerpt of "+films.get(screen.dataset.commission).title);
  }
  function play() {
    if (!visible || !available()) return;
    if (clip.ended) clip.currentTime=0;
    clip.play().catch(update);
  }
  function sync() {
    if (!visible || !available() || screen.closest("[hidden]")) {clip.pause();return;}
    if (!visited && !manual && automaticMotion()) play();
  }
  clip.addEventListener("playing",()=>{
    if (!visible || !available() || screen.closest("[hidden]")) {clip.pause();return;}
    visited=true;screen.classList.add("has-picture");update();
  });
  clip.addEventListener("ended",update);
  clip.addEventListener("pause",update);
  control.addEventListener("click",()=>{manual=true;if(clip.paused||clip.ended)play();else clip.pause();});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.35;
    sync();
  },{threshold:[0,.35]}).observe(screen);
  window.addEventListener("studio-viewer",sync);
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",()=>{if(reduced.matches)clip.pause();else sync();});
  update();
}
const filters=[...document.querySelectorAll("[data-filter]")];
function filterWork(category) {
  document.querySelectorAll("#work details[data-format]").forEach(row=>{
    row.hidden=row.dataset.format!==category;
    if(row.hidden)row.open=false;
  });
  filters.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===category)));
}
filters.forEach(b=>b.addEventListener("click",()=>filterWork(b.dataset.filter)));
if(filters.length)filterWork("projects");
document.querySelectorAll(".review-video").forEach(box => {
  const video = box.querySelector("video"), button = box.querySelector(".review-play");
  if (!video || !button) return;
  button.addEventListener("click", () => { box.classList.add("playing"); video.play().catch(() => box.classList.remove("playing")); });
  video.addEventListener("play", () => box.classList.add("playing"));
});
const fmt = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const allMedia = () => document.querySelectorAll(".voice-card audio, .review-video video");
document.querySelectorAll("[data-voice-card]").forEach(card => {
  const audio = card.querySelector("audio"), btn = card.querySelector(".voice-play");
  const bars = [...card.querySelectorAll(".voice-wave i")], time = card.querySelector(".voice-time"), track = card.querySelector(".voice-track");
  const total = time.textContent;
  btn.addEventListener("click", () => {
    if (audio.paused) { allMedia().forEach(m => { if (m !== audio) m.pause(); }); audio.play().catch(() => {}); }
    else audio.pause();
  });
  audio.addEventListener("play", () => { card.classList.add("playing"); btn.setAttribute("aria-label", btn.getAttribute("aria-label").replace("Play", "Pause")); });
  audio.addEventListener("pause", () => { card.classList.remove("playing"); btn.setAttribute("aria-label", btn.getAttribute("aria-label").replace("Pause", "Play")); });
  audio.addEventListener("timeupdate", () => { if (audio.duration) { const n = Math.round(audio.currentTime / audio.duration * bars.length); bars.forEach((b, i) => b.classList.toggle("on", i < n)); time.textContent = fmt(audio.currentTime); } });
  audio.addEventListener("ended", () => { bars.forEach(b => b.classList.remove("on")); time.textContent = total; audio.currentTime = 0; });
  track.addEventListener("click", e => { const r = track.getBoundingClientRect(); const go = () => { audio.currentTime = (e.clientX - r.left) / r.width * audio.duration; }; if (audio.duration) go(); else { audio.addEventListener("loadedmetadata", go, { once: true }); audio.load(); } });
});
document.querySelectorAll(".review-video video").forEach(v => v.addEventListener("play", () => allMedia().forEach(m => { if (m !== v) m.pause(); })));
