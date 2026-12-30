// The 3D stage: several hundred real frames that fly from loose footage, into a timeline,
// into one wall that turns from the raw take into the finished edit, and at the end into the TV mark.
(() => {
  const canvas = document.getElementById('stage');
  const story = document.getElementById('story');
  const contact = document.getElementById('contact'), open = document.getElementById('open');
  const css = getComputedStyle(document.documentElement), SAFE = { '--paper': '#e9e9e8', '--ink': '#0b0b0c', '--red': '#ff3b30' }, tone = n => new THREE.Color(css.getPropertyValue(n).trim() || SAFE[n]), B = window.BRAND;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); if (!R.capabilities.isWebGL2) throw 0; }
  catch (e) { document.documentElement.classList.add('no-gl'); return; }

  const tall = innerWidth / innerHeight < .8;           // phones get the vertical ad on the wall
  const C = tall ? 16 : 26, Q = tall ? 27 : 26, N = C * Q;
  const COLS = 12, ROWS = 22;
  const SRC = [...Array(12).fill(17), 44, 8, 8]; let o = 0; const START = SRC.map(n => (o += n) - n);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = x => x * x * (3 - 2 * x);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const cell = new Float32Array(N * 2), rand = new Float32Array(N * 4), p0 = new Float32Array(N * 3), p1 = new Float32Array(N * 4),
    kind = new Float32Array(N * 2), wall = new Float32Array(N * 2), p3 = new Float32Array(N * 3);

  // tracks: 0 main video, 1 graphics, 2 audio
  const nV = Math.round(N * .36), nG = Math.round(N * .22);
  const items = [];
  { // main track, cut into clips of neighbouring frames
    let i = 0, x = 0, clip = 0;
    while (i < nV) {
      const s = Math.floor(rnd() * 13), len = Math.min(nV - i, 3 + Math.floor(rnd() * 6)), from = Math.floor(rnd() * (SRC[s] - len));
      for (let k = 0; k < len; k++, i++) items.push({ x: x++, y: 0, clip, t: 0, f: START[s] + from + k, w: x });
      clip++;
    }
  }
  const span = nV;
  { // graphics on two tracks above, in short groups
    let i = 0;
    while (i < nG) {
      const len = Math.min(nG - i, 1 + Math.floor(rnd() * 4)), row = rnd() < .6 ? 1 : 2, at = Math.floor(i / nG * span + rnd() * 2), s = Math.floor(rnd() * 13), from = Math.floor(rnd() * (SRC[s] - len));
      for (let k = 0; k < len; k++, i++) items.push({ x: at + k, y: row, clip: 0, t: 1, f: START[s] + from + k, w: at + k });
    }
  }
  { const left = N - items.length; for (let k = 0; k < left; k++) { const row = k % 2 ? -2 : -1; items.push({ x: Math.floor(k / 2) * (span / Math.ceil(left / 2)), y: row, clip: 0, t: 2, f: Math.floor(rnd() * 264), w: Math.floor(k / 2) + (row < -1 ? 40 : 0) }); } }
  const audioW = span / Math.ceil((N - nV - nG) / 2);

  // sample the mark
  const markPts = [];
  {
    const [vx, vy, vw, vh] = B.view, k = 254 / Math.max(vw, vh);
    const scan = d => { const c = document.createElement('canvas'); c.width = c.height = 260; const g = c.getContext('2d'); g.translate(130 - (vx + vw / 2) * k, 130 - (vy + vh / 2) * k); g.scale(k, k); if (d) g.fill(new Path2D(d)); const px = g.getImageData(0, 0, 260, 260).data; return (x, y) => px[((y | 0) * 260 + (x | 0)) * 4 + 3] > 128; };
    const inMark = scan(B.mark), inAccent = scan(B.accent), inside = (x, y) => inMark(x, y) || inAccent(x, y);
    // tiles may hang over the edge, the shader trims them to the exact outline
    const touches = (x, y, r) => inside(x, y) || [-1, 0, 1].some(u => [-1, 0, 1].some(v => inside(x + u * r * .5, y + v * r * .36)));
    const lay = r => { const out = []; for (let y = r / 2; y < 260; y += r * .72) for (let x = r / 2; x < 260; x += r) if (touches(x, y, r)) out.push([x, y]); return out; };
    let step = 30, best = lay(step); for (; ;) { const next = lay(step * .985); if (next.length > N) break; step *= .985; best = next; }
    const near = (x, y) => { for (let q = 1; q < 4; q += .5) { let r = 0, m = 0; for (let u = -4; u < 5; u++) for (let v = -4; v < 5; v++) { const X = x + u * step / 8 * q, Y = y + v * step / 11 * q; r += inAccent(X, Y); m += inMark(X, Y); } if (r + m) return +(r > m); } return 0; };
    for (let i = 0; i < N; i++) { const b = best[i % best.length]; markPts.push([b[0] / 130 - 1, 1 - b[1] / 130, near(b[0], b[1])]); }
    markPts.step = step / 130;
  }
  const shape = document.createElement('canvas'); shape.width = shape.height = 1024;
  { const g = shape.getContext('2d'), [vx, vy, vw, vh] = B.view, k = 254 / Math.max(vw, vh) * 1024 / 260; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#f00'; g.globalCompositeOperation = 'lighter'; g.translate(512 - (vx + vw / 2) * k, 512 - (vy + vh / 2) * k); g.scale(k, k); g.fill(new Path2D(B.mark)); if (B.accent) { g.fillStyle = '#0f0'; g.fill(new Path2D(B.accent)); } }   // red channel: the T, green channel: the red stroke
  const outline = new THREE.CanvasTexture(shape); outline.minFilter = THREE.LinearFilter; outline.generateMipmaps = false;
  // mix so neighbours in one shape come from everywhere in the others
  const order = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[order[i], order[j]] = [order[j], order[i]]; }

  for (let i = 0; i < N; i++) {
    const it = items[i];
    cell.set([it.f % COLS, Math.floor(it.f / COLS)], i * 2);
    rand.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    p0.set([rnd() * 6.2832, .0 + Math.pow(rnd(), .8), i / N], i * 3);
    p1.set([it.x, it.y, it.clip, it.w], i * 4);
    kind.set([it.t, it.x / span], i * 2);
    const w = order[i]; wall.set([w % C, Math.floor(w / C)], i * 2);
    p3.set(markPts[order[(i * 7) % N]], i * 3);
  }
  // depth order in the tunnel is shuffled too
  { const z = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[z[i], z[j]] = [z[j], z[i]]; } for (let i = 0; i < N; i++) p0[i * 3 + 2] = z[i] / N; }

  const geo = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1);
  geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv); geo.instanceCount = N;
  const add = (n, a, s) => geo.setAttribute(n, new THREE.InstancedBufferAttribute(a, s));
  add('cell', cell, 2); add('rand', rand, 4); add('p0', p0, 3); add('p1', p1, 4); add('kind', kind, 2); add('wall', wall, 2); add('p3', p3, 3);

  const small = R.capabilities.maxTextureSize < 4096 || tall;
  const L = new THREE.TextureLoader();
  const atlas = L.load(small ? 'img/atlas-s.webp' : 'img/atlas.webp', () => { loaded = performance.now(); canvas.classList.add('on'); R.initTexture(atlas); R.compile(scene, cam); }, undefined, () => document.documentElement.classList.add('no-gl'));
  atlas.anisotropy = tall ? 2 : 8; let loaded = 0;
  const still = L.load(tall ? 'img/wall-tall.jpg' : 'img/wall-wide.jpg', t => R.initTexture(t)); still.minFilter = THREE.LinearFilter; still.generateMipmaps = false;
  const video = QUIET.make(tall ? 'media/ad-raw-finished.mp4?v=15' : 'media/raw-finished.mp4?v=15', document.body);
  const film = new THREE.VideoTexture(video); film.minFilter = THREE.LinearFilter;

  const PEAKS = [4,9,7,61,53,26,41,86,88,20,8,4,43,24,11,60,24,11,53,30,51,62,100,100,93,49,34,11,61,62,16,8,19,39,36,11,8,15,31,51,33,50,71,75,40,8,4,46,70,50,25,28,17,4,18,73,50,5,3,21,17,4,27,21,14,6,39,96,55,42,29,78,75,14,7,29,25,30,25,9,4,32,11,17,51,38,59,49,25,4,12,21,22,13,91,74,83,57,46,17,58,84,45,15,6,21,29,82,60,64,66,62,42,10,3,11,10,14,92,80,77,62,66,18,32,71,77,57];
  const pk = new Uint8Array(128 * 4); for (let i = 0; i < 128; i++) pk[i * 4] = PEAKS[i] * 2.55, pk[i * 4 + 3] = 255;
  const wave = new THREE.DataTexture(pk, 128, 1, THREE.RGBAFormat); wave.wrapS = THREE.RepeatWrapping; wave.needsUpdate = true;

  const U = {
    atlas: { value: atlas }, film: { value: still }, wave: { value: wave }, bg: { value: tone('--paper') }, time: { value: 0 }, intro: { value: 0 },
    A: { value: new THREE.Vector3() }, B: { value: 0 }, F: { value: 0 }, E: { value: 0 }, gap: { value: 1 }, pan: { value: 0 }, seam: { value: 0 },
    M1: { value: new THREE.Matrix4() }, M2: { value: new THREE.Matrix4() }, M3: { value: new THREE.Matrix4() },
    ring: { value: new THREE.Vector4() }, grid: { value: new THREE.Vector4(C, Q, 1, 1) }, dotS: { value: markPts.step }, aw: { value: audioW }, fog: { value: new THREE.Vector2(9, 19) },
    split: { value: tall ? 1 : 0 }, accent: { value: tone('--red') }, outline: { value: outline }, quiet: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide, alphaToCoverage: true,
    vertexShader: `
      attribute vec2 cell, kind, wall; attribute vec4 rand, p1; attribute vec3 p0, p3;
      uniform float time, intro, B, F, E, gap, pan, seam, aw; uniform vec3 A; uniform mat4 M1, M2, M3; uniform vec4 ring, grid; uniform float dotS;
      varying vec2 vUv, vCell, vWall, vSize; varying float vAudio, vPic, vFlip, vZ, vLight, vRound, vWave, vRed; varying vec3 vMark;
      float ez(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(x*6.-15.)+10.); }
      mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
      mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
      mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
      void main(){
        vec3 q = position;
        // loose footage: a slow tunnel of frames around the headline
        float depth = 34.;
        float z = mod(p0.z*depth + time*.55, depth) - depth + 1.5;
        float an = p0.x + time*.012*(rand.y>.5?1.:-1.);
        float far = mix(1.,1.9,p0.y);
        vec3 c0 = vec3(cos(an)*ring.x*far, sin(an)*ring.y*far, z);
        c0.xy *= 1.+ring.w*(2.2+rand.y*2.); c0.z -= ring.w*3.;
        c0.z -= (1.-ez(intro*1.6-rand.x*.6))*26.;
        float sc = ring.z*mix(.75,1.35,rand.w);
        mat3 T0 = rz((rand.x-.5)*.7)*ry((rand.y-.5)*1.5+sin(time*.3+rand.x*6.)*.12)*rx((rand.z-.5)*1.1+cos(time*.25+rand.y*6.)*.1);
        vec3 o0 = T0*(q*vec3(1.6,.9,1.)*sc);
        // the timeline
        float aud = step(1.5,kind.x);
        float w1 = mix(1.,aw,aud);
        vec3 c1 = vec3((p1.x+(w1-1.)*.5+(kind.x<.5?p1.z*gap*1.7:0.)-pan)*.9, p1.y*.6+(aud>.5?-.06:0.), kind.x>.5&&aud<.5?.14*p1.y:0.);
        vec3 o1 = q*vec3(.9*w1-.025,.506,1.);
        vec3 c1w=(M1*vec4(c1,1.)).xyz; o1=mat3(M1)*o1;
        // the wall
        float d = clamp((wall.x/grid.x)*.62+(1.-wall.y/grid.y)*.16+rand.x*.22,0.,1.);
        float fl = ez((F*1.45-d)/.45);
        vec2 cs = 1./grid.xy;
        vec3 c2 = vec3((wall.x+.5)*cs.x-.5, .5-(wall.y+.5)*cs.y, 0.);
        float open = 1.-seam*(1.-step(.001,fl)*step(fl,.999));
        c2.z += sin(fl*3.14159)*.16;
        vec3 o2 = ry(fl*3.14159)*(q*vec3(cs*(1.004-open*.07),1.)*vec3(grid.zw,1.));
        c2.xy*=grid.zw;
        vec3 c2w=(M2*vec4(c2,1.)).xyz; o2=mat3(M2)*o2;
        // the mark
        vec3 c3=(M3*vec4(p3.xy,sin(time*.6+rand.x*6.28)*.02*(1.-p3.z),1.)).xyz;
        vec3 o3=mat3(M3)*(ry(sin(time*.5+rand.y*6.28)*.16*(1.-p3.z))*(q*vec3(dotS*1.08,dotS*.78,1.)));
        float a = kind.x<.5?A.x:(kind.x<1.5?A.y:A.z);
        float t1 = ez(a*1.6-(kind.y*.35+rand.x*.25));
        float t2 = ez(B*1.7-(rand.y*.45+wall.y/grid.y*.25));
        float t3 = ez(E*1.7-rand.z*.7);
        vec3 c=mix(c0,c1w,t1), of=mix(o0,o1,t1);
        float b1=sin(t1*3.14159), b2=sin(t2*3.14159), b3=sin(t3*3.14159);
        c=mix(c,c2w,t2); of=mix(of,o2,t2); c=mix(c,c3,t3); of=mix(of,o3,t3);
        float br=b1+b2+b3;
        of = ry(b1*(rand.y-.5)*3.+b2*(rand.x-.5)*5.+b3*(rand.x-.5)*4.)*rx(br*(rand.z-.5)*2.4)*of;
        c += (rand.xyz-.5)*vec3(3.,3.,2.)*br;
        vec4 mv = viewMatrix*vec4(c+of,1.);
        gl_Position = projectionMatrix*mv;
        vUv=uv; vCell=cell; vWall=wall; vFlip=fl; vZ=-mv.z;
        vPic=t2*(1.-t3); vAudio=aud*t1*(1.-smoothstep(.25,.6,t2)); vWave=(p1.w+uv.x)*.09;
        vRound=(1.-t2*(1.-t3)*seam)*mix(1.,.6,t1)*(1.-t3);
        vSize=vec2(1.78*mix(1.,w1,t1),1.);
        vec3 n = normalize(cross(of+vec3(1e-5), vec3(0.,1.,0.)));
        vLight = 1.; vRed = t3*p3.z; vMark = vec3(p3.xy+q.xy*vec2(dotS*1.08,dotS*.78), smoothstep(.9,.995,t3));
        vLight -= clamp(br,0.,1.)*.12;
        vZ = mix(vZ,0.,max(max(t1*.0,t2),t3));
      }`,
    fragmentShader: `
      uniform sampler2D atlas, film, wave; uniform vec3 bg; uniform vec4 grid; uniform vec2 fog; uniform float split, quiet; uniform vec3 accent;
      varying vec2 vUv, vCell, vWall, vSize; varying float vAudio, vPic, vFlip, vZ, vLight, vRound, vWave, vRed; varying vec3 vMark; uniform sampler2D outline;
      void main(){
        vec2 s=(vUv-.5)*vSize; float r=.07*vRound;
        vec2 e=abs(s)-vSize*.5+r; float sd=length(max(e,0.))+min(max(e.x,e.y),0.)-r;
        float al=1., inRed=vRed; if(r>.004) al=1.-smoothstep(-fwidth(sd),fwidth(sd)*.2,sd);
        if(vMark.z>.0){ vec2 o=texture2D(outline,vMark.xy*.5+.5).rg; float m=max(o.r,o.g); inRed=mix(vRed,step(o.r+.02,o.g),vMark.z); al*=mix(1.,smoothstep(.5-fwidth(m)*.7,.5+fwidth(m)*.7,m),vMark.z); }
        if(al<.02) discard;
        vec2 u=vUv; bool back=!gl_FrontFacing; if(back) u.x=1.-u.x;
        vec2 g=vec2(12.,22.), i=mix(vec2(.006),vec2(.994),u);
        vec3 col=texture2D(atlas,vec2((vCell.x+i.x)/g.x,1.-(vCell.y+1.-i.y)/g.y)).rgb;
        if(vAudio>.01){
          float h=texture2D(wave,vec2(vWave,.5)).r; float bar=step(abs(fract(vUv.x*22.*vSize.x/1.78)-.5),.3)*step(abs(vUv.y-.5)*2.,h*.8+.05);
          col=mix(col,mix(vec3(.09),vec3(.93),bar),vAudio);
        }
        if(vPic>.01){
          vec2 w=vec2((vWall.x+u.x)/grid.x,1.-(vWall.y+1.-u.y)/grid.y);
          bool fin=vFlip>.5;
          vec2 fuv=split>.5?vec2(w.x*.5+(fin?.5:0.),w.y):vec2(w.x,w.y*.5+(fin?0.:.5));
          fuv=split>.5?vec2(clamp(fuv.x,fin?.502:.002,fin?.998:.498),fuv.y):vec2(fuv.x,clamp(fuv.y,fin?.002:.502,fin?.498:.998));
          vec3 v=texture2D(film,fuv).rgb*(1.-.5*sin(vFlip*3.14159));
          col=mix(col,v,smoothstep(.35,.7,vPic));
        }
        col=mix(col,accent,inRed); col*=vLight;
        float f=smoothstep(fog.x,fog.y,vZ); col=mix(col,bg,f); col=mix(col,bg,quiet);
        gl_FragColor=vec4(col,al);
      }`
  });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 80);
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);

  // the playhead, the one red thing
  const head = new THREE.Group(); head.matrixAutoUpdate = false;
  const red = new THREE.MeshBasicMaterial({ color: tone('--red'), side: THREE.DoubleSide });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(.035, 1), red);
  const s = new THREE.Shape(); s.moveTo(-.13, .2); s.lineTo(.13, .2); s.lineTo(.13, .04); s.lineTo(0, -.12); s.lineTo(-.13, .04); const tip = new THREE.Mesh(new THREE.ShapeGeometry(s), red);
  head.add(line, tip); scene.add(head);

  let tick = 0, beat = 16, best = 16, drew = false, moving = false, skip = 0, p = -1, end = 0, endV = 0, atEnd = false, slow = 0, quality = 1, cuts = 0, beatWas = 0, capped = false, stuck = 0, clock = 0, last = 0, playing = false, usesFilm = false;
  const screenEl = story.querySelector('.screen');
  // phones in low power mode refuse videos that start by themselves: then a play button lies on the finished video
  const start = document.createElement('button'); start.type = 'button'; start.className = 'start'; start.setAttribute('aria-label', 'Play the finished video'); start.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500l14 8.500-14 8.500z"/></svg>';
  start.onclick = () => QUIET.play(video); screenEl.append(start);
  let vis = 1, W = 0, H = 0, fullW = 0, fullH = 0;
  const place = (m, x, y, z, rx, ry, rz, k) => m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(k, k, k));
  // never more than 3 million pixels: a wide screen on the small graphics chip of a laptop (Tipra's: 3440 wide, AMD 610M, 12 ms a picture) can't draw more in time
  const ratio = () => Math.min(devicePixelRatio || 1, W < 800 ? 1.6 : 1.75, Math.sqrt(3e6 / (W * H || 1))) * quality;
  // the logo at the end, once it has settled: every pixel the screen has (Tipra, 30 Dec 2026: "Why is it so compressed?"). It is drawn less often then, so it costs no more
  let sharp = false; const crisp = () => sharp ? Math.min(Math.max(devicePixelRatio || 1, 1.5), 3, Math.sqrt((W < 800 ? 3.6e6 : 3e6) / (W * H || 1))) : ratio();
  function size() {
    // measure the canvas itself: on phones it is taller than the visible part while the address bar shows
    const w = canvas.clientWidth, h = canvas.clientHeight; vis = Math.min(1, screenEl.clientHeight / h) || 1; if (w === W && h === H) return;
    W = w; H = h; R.setPixelRatio(crisp()); R.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    const a = W / H; U.ring.value.set(clamp(5.2 * a, 3.3, 10), a < .8 ? 5.4 : 5.5, a < .8 ? 1.15 : 1.25, 0);
    fullH = 2 * Math.tan(25 * Math.PI / 180) * 10; fullW = fullH * a;
  }
  addEventListener('resize', size); size(); window.ResizeObserver && new ResizeObserver(size).observe(canvas);

  let mx = 0, my = 0, cx = 0, cy = 0;
  if (!calm) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / W - .5; my = e.clientY / H - .5; } }, { passive: true });

  const day = tone('--paper'), night = tone('--ink');
  // The showcase plays by itself in two parts, the scroll only says which part is due: first the timeline with the
  // stacked lines, then the wall that turns from raw into finished. One or two scrolls take you through all of it.
  // It only ever plays forward. While the page flies past (a tap on a tab, a hard flick) it holds still, scrolling up leaves it as it
  // is, and it resets where nobody sees it: to the start once it is below the screen, to the finished video once it is above.
  // Somebody who scrolls fast is held there once (brake) and sees the whole thing in one go, about five seconds: timeline, cuts,
  // graphics, sound, finished video (hop). Never leave out the cutting, "That was the charm" (Tipra, 30 Dec 2026).
  // A tap on a link to a section flies past untouched.
  let speed = 0, drift = 0, rush = 0, wasTop = null, hop = false, hold = () => { }, jump = location.hash.length > 1 ? performance.now() + 2500 : 0, peak = 0;   // somebody who arrives at a section from another page isn't held either
  // Phones: however often somebody swipes, the finished video has to come up first (Tipra, 30 Dec 2026: "it just skips the whole thing").
  // iPhones give a page no say over a second swipe while the first one still rolls. So the section grows below the pinned screen for as
  // long as the showcase runs, nobody can roll out of it, and nothing moves visibly. Once the finished video has played for a moment
  // the end comes back, and as soon as the page rests the section takes its normal height again (tidy).
  let longer = false, freed = false, baseH = 0, rollTop = 0, rolled = 0, downward = false;
  const tidy = () => {
    if (!longer) return; const r = story.getBoundingClientRect(), view = screenEl.clientHeight; story.style.height = ''; longer = freed = false;
    const n = story.getBoundingClientRect();
    if (r.bottom < view) scrollBy({ top: n.bottom - r.bottom, behavior: 'instant' });
    else if (r.top < 0) scrollBy({ top: n.top + Math.min(-r.top, (baseH - view) * .6), behavior: 'instant' });
    wasTop = null; rollTop = story.getBoundingClientRect().top;
  };
  const runway = now => {
    if (!touch.matches || calm) return; const r = story.getBoundingClientRect(), view = screenEl.clientHeight;
    if (Math.abs(r.top - rollTop) > .5) { downward = r.top < rollTop; rollTop = r.top; rolled = now; }
    if (!longer) baseH = r.height;
    if (!finger && now - rolled > 220) return tidy();
    if (jump || !downward || r.bottom <= view) return;
    const through = doneAt && now - doneAt > STAY && (rush < 1 || now - doneAt > 2600);
    if (!through && !freed && r.top < innerHeight * 1.5 && r.bottom - view < view * 3) { longer = true; story.style.height = r.height + view * 3 + 'px'; }
    else if (through && longer && !freed && r.top <= 0) { freed = true; story.style.height = -r.top + view * 1.4 + 'px'; }
  };
  const target = () => {
    const top = story.getBoundingClientRect().top, f = top / (screenEl.clientHeight - (longer ? baseH : story.offsetHeight));
    return top > innerHeight * .4 ? 0 : f < .42 ? .5 + .03 * clamp(f / .42) : .9;
  };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href^="#"]')) { tidy(); jump = performance.now(); } }, true);

  let finger = false, braked = 0; const touch = matchMedia('(pointer:coarse)'); if (touch.matches) document.documentElement.style.overflowAnchor = 'none';
  ['touchstart', 'touchend', 'touchcancel'].forEach(n => addEventListener(n, e => { finger = e.touches.length > 0; }, { passive: true }));
  const brake = now => {
    if (touch.matches || now - braked < 90) return; braked = now;
    scrollTo({ top: scrollY, behavior: 'instant' });
  };

  // Resistance (Tipra, 30 Dec 2026: "an understandable amount of pressure, like push"): until the finished video is up, the pinned
  // showcase takes only half of what a mouse wheel or touchpad gives and never lets go of the page. Pushing harder builds a little
  // faster (press). After that the finished video stays for a moment, and the rest of the same push is swallowed too.
  let press = 0, doneAt = 0; const STAY = 700, open4 = now => doneAt > 0 && now - doneAt > STAY;
  if (!calm) {
    const room = () => story.getBoundingClientRect().bottom - screenEl.clientHeight - 2;
    const held = now => !jump && story.getBoundingClientRect().top <= 1 && room() > -40 && !open4(now);
    const push = px => { press = clamp(press + px / 1600); scrollTo({ top: scrollY + Math.min(px * .5, room()), behavior: 'instant' }); };
    // a finger that comes down while the showcase holds gets the same resistance. One that was already scrolling isn't touched, brake takes its flick
    let y0 = null, mine = null;
    const down = e => { y0 = e.touches.length === 1 && held(performance.now()) ? e.touches[0].clientY : null; mine = null; };
    const move = e => {
      if (y0 === null || e.touches.length !== 1 || !e.cancelable) return; const y = e.touches[0].clientY, d = y0 - y;
      if (mine === null) { if (!d) return; mine = d > 0; } if (!mine) return;
      e.preventDefault(); y0 = y; push(d);
    };
    const key = e => {
      const px = { ArrowDown: 60, PageDown: innerHeight * .8, ' ': innerHeight * .8 }[e.key];
      if (!px || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || /^(BUTTON|INPUT|TEXTAREA|SELECT|VIDEO)$/.test(e.target.tagName) || !held(performance.now())) return;
      e.preventDefault(); push(px);
    };
    let last = 0, tail = false;
    const wheel = e => {
      if (e.ctrlKey || e.deltaY <= 0 || jump) { tail = false; return; }
      const now = performance.now();
      const px = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1);
      if (held(now)) { tail = true; e.preventDefault(); push(px); }
      else if (tail && now - last < 90 && now - doneAt < STAY + 900) e.preventDefault();
      else tail = false;
      last = now;
    };
    // it only listens while the showcase is on screen and not through yet. The rest of the time the browser scrolls without asking the page
    let on = false; hold = want => { if (want === on) return; on = want; tail = false; const f = (want ? addEventListener : removeEventListener).bind(window); f('wheel', wheel, { passive: false }); f('touchstart', down, { passive: true }); f('touchmove', move, { passive: false }); f('keydown', key); };
  }

  // The picture lies on the page itself: behind the first screen and the showcase it sticks, at the end it belongs to the contact
  // section. The browser moves it together with the page, so it can never trail behind the finger.
  const set = document.createElement('div'); set.id = 'set'; canvas.before(set); set.append(canvas);
  let lies = '', mode = 'top';
  const lay = (sBox, box) => {
    if (box.top < H * 2.2 && sBox.bottom <= 0) mode = 'end'; else if (sBox.bottom > -H * .5 || box.top > H * 3) mode = 'top';
    const y = scrollY, t = mode === 'end' ? Math.round(box.top + y) : 0, h = mode === 'end' ? H : Math.round(sBox.bottom + y + H - screenEl.clientHeight), k = t + '/' + h;
    if (k !== lies) { lies = k; set.style.top = t + 'px'; set.style.height = h + 'px'; }
  };

  function frame(now) {
    requestAnimationFrame(frame);
    // An iPhone in low power mode draws 30 a second however small the picture is: two smaller tries without a gain, then the sharp picture comes back for good.
    // a slow graphics chip gets a slightly smaller picture instead of a stutter. `beat` is the time between two screen refreshes now, `best` the shortest seen
    const gap = now - tick; tick = now;
    if (gap > 0 && gap < 100 && loaded && now - loaded > 1500) { beat += (gap - beat) * .06; best = Math.min(best, beat); slow = clamp(slow + (drew && (beat > 21 || (best < 10 && beat > 12.5)) ? 1 : -.5), 0, 60); if (slow === 60 && !sharp && !capped && (quality > .6 || cuts === 2)) { if (cuts === 2 && beat > beatWas * .9) { quality = 1; capped = true; } else { if (!cuts) beatWas = beat; cuts++; if (quality > .6) quality *= .82; } slow = 0; R.setPixelRatio(crisp()); } }
    // screens with 120 to 240 pictures a second don't need all of them from here: about 80 while the clips only drift, about 120 while the showcase plays
    // the logo at the end: about 120 while it forms or follows the mouse, an even 60 while it rests
    if (now - last < (hop || moving ? 6 : atEnd ? (sharp ? 28 : 13.2) : 10)) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; drew = false;
    if (!loaded || document.hidden) return; runway(now);
    const box = contact.getBoundingClientRect(), sBox = story.getBoundingClientRect();
    lay(sBox, box); const inStory = sBox.bottom > 0 && (sBox.top < innerHeight || open.getBoundingClientRect().bottom > 0), inEnd = box.top < innerHeight;
    if (sBox.bottom <= 0 || sBox.top >= innerHeight) { const rest = sBox.top > 0 ? 0 : .9; speed = 0; hop = false; press = 0; doneAt = 0; hold(false); if (p !== rest) { p = rest; window.stageProgress && window.stageProgress(p, false); } }
    const down = wasTop !== null && sBox.top < wasTop; rush += ((wasTop === null || !dt ? 0 : Math.abs(sBox.top - wasTop) / innerHeight / dt) - rush) * (1 - Math.exp(-dt * 14)); wasTop = sBox.top;
    peak = Math.max(down ? rush : 0, peak * Math.exp(-dt * 2.5));   // how fast the visitor came in
    if (!inStory && !inEnd) { if (playing) { QUIET.stop(video); playing = false; } slow = 0; moving = false; return; }
    if (jump && now - jump > 300 && rush < .1) jump = 0;
    const due = target(); if (p < 0) p = due; const t = jump ? p : Math.max(p, p > .56 ? .9 : due); if (calm) p = t; const before = p;
    if (!hop && !jump && !calm && p < .5 && (due > .8 || (peak > 3 && sBox.top < innerHeight * .45))) hop = true;
    if (p < .88) doneAt = 0; else doneAt ||= now;
    hold(inStory && !jump && !(doneAt && now - doneAt > STAY + 1000)); press *= Math.exp(-dt * 1.6);
    if (!calm && !jump && !open4(now) && down && rush > .6 && sBox.top <= 0 && sBox.bottom > screenEl.clientHeight) brake(now);
    const pace = (p < .06 ? .3 : p < .21 ? .15 : p < .54 ? .165 : .26) * (.8 + .4 * press);   // the cutting gets the most time: about 4 seconds, the whole thing about 5
    speed += (clamp(((hop ? .9 : t) - p) * 5, 0, pace) - speed) * (1 - Math.exp(-dt * 6)); p = Math.min(p + speed * dt, Math.max(p, t, hop ? .9 : 0)); if (hop && p > .88) hop = false;
    drift = p > .3 && p < .7 ? drift + dt * .5 : p < .05 ? 0 : drift;
    clock += dt * (calm ? 0 : 1) + Math.abs(p - before) * (p < .3 ? 90 : 0);
    const eT = inStory ? 0 : seg(H - box.top, H * .02, H * .46); atEnd = !inStory && inEnd;
    // a spring without overshoot: the pieces pick up speed softly and land softly, also when the scrolling changes direction halfway
    for (let k = 0, h = dt / 4; k < 4; k++) { endV += ((eT - end) * 20 - endV * 8.94) * h; end = clamp(end + endV * h); } if (inStory) end = endV = 0;
    const q = inStory ? p : 0, rest = atEnd && end > (sharp ? .97 : .998); if (rest !== sharp) { sharp = rest; slow = 0; R.setPixelRatio(crisp()); }

    moving = Math.abs(p - before) > 1e-5 || (end > .001 && end < .998) || (atEnd && Math.abs(mx - cx) + Math.abs(my - cy) > .004);
    // nothing on the move: every second frame is enough, which keeps phones cool and the scrolling smooth
    skip = !hop && Math.abs(p - before) < 1e-5 && (inStory ? p > .7 : !atEnd) ? skip ^ 1 : 0; if (skip) return;

    U.time.value = clock; U.intro.value = calm ? 2 : seg(now - loaded, 0, 2200) * 1.05;
    U.A.value.set(seg(q, .035, .165), seg(q, .3, .42), seg(q, .41, .52));
    U.ring.value.w = ease(seg(q, .05, .17)); U.gap.value = 1 - ease(seg(q, .22, .31));
    U.pan.value = 4 + seg(q, .06, .62) * 46 + drift;
    U.B.value = seg(q, .55, .69); U.F.value = seg(q, .72, .85); U.seam.value = ease(seg(q, .69, .715));
    U.E.value = end;
    U.quiet.value = inStory ? (W <= 860 ? .3 : .45) * (1 - ease(seg(q, .02, .13))) : 0;   // the clips behind the headline stay pale, so the text and the video come first
    const dark = ease(seg(q, .55, .66)); U.bg.value.copy(day).lerp(night, dark); R.setClearColor(U.bg.value);
    U.fog.value.set(tall ? 8 : 9, 19).lerp(new THREE.Vector2(16, 40), ease(seg(q, .08, .2)));

    const follow = 1 - Math.exp(-dt * 4); cx += (mx - cx) * follow; cy += (my - cy) * follow;
    cam.position.set(cx * 1.2, -cy * .8, 0); cam.rotation.set(-cy * .05, -cx * .06, 0);

    // timeline: seen from the side, running off into the distance
    const a = W / H, turn = ease(seg(q, .06, .55)), drop = (U.A.value.y + U.A.value.z) * .37;
    if (a < .8) place(U.M1.value, -.35, -.75 - drop, -7.4, .12, .95 - turn * .25, .1, 1.35);
    else place(U.M1.value, -.4, -.62 - drop - (H < 480 ? .5 : 0), -7, .16, .72 - turn * .34, .05, 1.5);
    head.matrix.copy(U.M1.value); const up = Math.max(.001, ease(seg(q, .13, .21)) * (1 - ease(seg(q, .535, .545)))), top = .55 + U.A.value.y * 1.08, bot = -.4 - U.A.value.z * 1.3;
    line.scale.y = (top - bot) * up; line.position.set(0, top - (top - bot) * up / 2, .5); tip.position.set(0, top, .5); tip.scale.setScalar(up * .72 || .001); head.visible = up > .01;

    // wall: 16:9 on wide screens, 9:16 on phones
    const ar = tall ? 9 / 16 : 16 / 9; let h = Math.min(fullH * vis * (tall ? .57 : .7), fullW * .8 / ar), y = fullH * (.5 - vis * (tall ? .39 : .44));
    const grow = ease(seg(q, .925, 1)); h *= 1 + grow * .13; y *= 1 - grow;
    U.grid.value.z = ar; U.grid.value.w = 1;
    const settle = 1 - ease(seg(q, .62, .78)); place(U.M2.value, 0, y, -10, settle * -.18, settle * .5 + cx * .08 * (1 - grow), 0, h);

    // the mark
    if (a < .9) place(U.M3.value, 0, fullH * .24, -10, 0, 0, 0, Math.min(fullW * .36, fullH * .2));
    else place(U.M3.value, fullW * .24, fullH * .02, -10, cy * .25, -.32 + cx * .5, 0, Math.min(fullW * .2, fullH * .36));

    const want = q > .5 && inStory;
    if (sBox.top < innerHeight && video.preload === 'none') { video.preload = 'auto'; video.load(); }
    if (want !== playing) { playing = want; want ? QUIET.play(video) : QUIET.stop(video); }
    if (!want || !video.paused || q < .84) stuck = 0; else stuck ||= now; const ask = !!stuck && now - stuck > 600; if (ask) start.style.top = (.5 - y / fullH) * H + 'px'; start.classList.toggle('on', ask);
    if (!usesFilm && playing && video.readyState >= 3 && video.currentTime > .05) { usesFilm = true; U.film.value = film; }
    R.render(scene, cam); drew = true;
    window.stageProgress && window.stageProgress(p, inStory);
  }
  requestAnimationFrame(frame);
})();
