// Interactive figures for "What Downstream Scores Miss in Point-Cloud Self-Supervised Learning".
// One ShapeNetPart airplane (static/data/airplane.json, written by the poster's tools/make_web_data.py) drawn as
// spheres with three.js. Every number shown next to a figure is from the paper; the pictures only show what each
// test does to the input. Without WebGL or JavaScript the page keeps its still images.
import * as THREE from 'three';

const C = {vio: '#A78BFA', pnk: '#F472B6', amb: '#FBBF24', lav: '#e6e0f8', wht: '#ffffff', ghost: '#3b3160', ghost2: '#5d5288', bar: '#8a80a8'};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const K = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, rgb(v)]));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ramp = t => (t < .5 ? mix(K.amb, K.pnk, t / .5) : mix(K.pnk, K.vio, (t - .5) / .5));      // first -> last
const ease = u => u * u * (3 - 2 * u);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ------------------------------------------------------------------ a small point-cloud viewer
const viewers = [];
class Viewer {
  constructor(host, n, {radius = .0075, dist = 1.55, yaw = -.75, pitch = .62, auto = true} = {}) {
    Object.assign(this, {host, n, radius, dist, yaw, pitch});
    this.auto = auto && !reduce; this.spin = 0; this.visible = false; this.hold = 0; this.yawTo = null;
    const r = this.renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    const label = host.getAttribute('aria-label') || $('img', host)?.alt || 'point cloud';
    host.replaceChildren(r.domElement); host.setAttribute('role', 'img'); host.setAttribute('aria-label', label);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .05, 20);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2142, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-2, 4, 3); this.scene.add(key);
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.mesh = this.instanced(n);
    this.cur = {p: new Float32Array(n * 3), c: new Float32Array(n * 3), s: new Float32Array(n)};
    this.from = null; this.to = null; this.t0 = 0; this.ms = 0;
    new ResizeObserver(() => this.resize()).observe(host); this.resize();
    new IntersectionObserver(e => { this.visible = e[e.length - 1].isIntersecting; }, {rootMargin: '120px'}).observe(host);
    const el = r.domElement; let drag = null;
    el.addEventListener('pointerdown', e => { this.yawTo = null; drag = {x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch}; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (!drag) return;
      this.yaw = drag.yaw + (e.clientX - drag.x) * .008; this.pitch = Math.max(.12, Math.min(1.45, drag.pitch + (e.clientY - drag.y) * .006)); this.hold = performance.now() + 4000; });
    const up = () => { drag = null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    viewers.push(this);
  }
  instanced(n) {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({roughness: .45}), n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    m.frustumCulled = false; this.group.add(m); return m;
  }
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // set new positions / colours / sizes; they are reached over `ms`
  target(p, c, s, ms = 650) {
    if (!this.to || reduce) ms = 0;
    this.from = {p: this.cur.p.slice(), c: this.cur.c.slice(), s: this.cur.s.slice()};
    this.to = {p, c, s}; this.t0 = performance.now(); this.ms = ms; this.dirty = true;
  }
  write(mesh, P, Cc, S, n, r) {
    const m = mesh.instanceMatrix.array, col = mesh.instanceColor.array;
    for (let i = 0; i < n; i++) { const o = i * 16, s = S[i] * r;
      m[o] = s; m[o + 5] = s; m[o + 10] = s; m[o + 15] = 1; m[o + 12] = P[3 * i]; m[o + 13] = P[3 * i + 1]; m[o + 14] = P[3 * i + 2];
      col[3 * i] = Cc[3 * i]; col[3 * i + 1] = Cc[3 * i + 1]; col[3 * i + 2] = Cc[3 * i + 2]; }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  }
  frame(now, dt) {
    if (!this.visible) return;
    if (this.dirty && this.to) {
      const u = this.ms ? Math.max(0, Math.min(1, (performance.now() - this.t0) / this.ms)) : 1, e = ease(u), {cur, from, to} = this;   // clamped: a frame's timestamp can precede t0
      for (const k of ['p', 'c', 's']) { const a = from[k], b = to[k], o = cur[k]; for (let i = 0; i < o.length; i++) o[i] = a[i] + (b[i] - a[i]) * e; }
      this.write(this.mesh, cur.p, cur.c, cur.s, this.n, this.radius);
      if (u >= 1) this.dirty = false;
    }
    if (this.auto && now > this.hold) this.spin += dt * .00012;
    if (this.yawTo !== null) { const cur = this.yaw + this.spin; this.yaw += (this.yawTo - cur) * Math.min(1, dt * .004); }   // ease to a set view
    this.group.rotation.y = this.yaw + this.spin;
    this.cam.position.set(0, this.dist * Math.sin(this.pitch), this.dist * Math.cos(this.pitch)); this.cam.lookAt(0, 0, 0);
    this.renderer.render(this.scene, this.cam);
  }
}
let last = performance.now();
function loop(now) { const dt = now - last; last = now; for (const v of viewers) v.frame(now, dt); requestAnimationFrame(loop); }

const fill = (n, v) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(v, 3 * i); return a; };
const seg = (root, on) => $$('button', root).forEach(b => b.addEventListener('click', () => {
  $$('button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); on(b.dataset.v); }));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ------------------------------------------------------------------ data
const D = await (await fetch(new URL('../data/airplane.json', import.meta.url))).json();
const N = D.part.length, XYZ = Float32Array.from(D.xyz);
const SUB = new Float32Array(1024 * 3); D.sub.forEach((j, i) => SUB.set(XYZ.subarray(3 * j, 3 * j + 3), 3 * i));
const CEN = new Float32Array(64 * 3); D.cen.forEach((j, i) => CEN.set(SUB.subarray(3 * j, 3 * j + 3), 3 * i));
let xmin = Infinity, xmax = -Infinity; for (let i = 0; i < N; i++) { xmin = Math.min(xmin, XYZ[3 * i]); xmax = Math.max(xmax, XYZ[3 * i]); }
document.documentElement.classList.add('js');

// ------------------------------------------------------------------ hero: the concept, as one cloud that changes shape
(() => {
  const host = $('#v-hero'); if (!host) return;
  const v = new Viewer(host, N, {radius: .0085, dist: 1.22, pitch: .5, yaw: -.6, auto: false});
  const ones = new Float32Array(N).fill(1);
  // 1 a pretext task: 60% of the patches hidden, their centers marked
  const hidden = new Set(D.hideOrder.slice(0, 38)), c1 = new Float32Array(N * 3), s1 = new Float32Array(N);
  const near = new Array(64).fill(-1), nd = new Array(64).fill(Infinity);
  for (let i = 0; i < N; i++) { const p = D.ownerFull[i], dx = XYZ[3 * i] - CEN[3 * p], dy = XYZ[3 * i + 1] - CEN[3 * p + 1], dz = XYZ[3 * i + 2] - CEN[3 * p + 2];
    const d = dx * dx + dy * dy + dz * dz; if (d < nd[p]) { nd[p] = d; near[p] = i; }
    const h = hidden.has(p); c1.set(h ? K.ghost : K.lav, 3 * i); s1[i] = h ? .55 : 1; }
  near.forEach((i, p) => { if (hidden.has(p)) { c1.set(K.vio, 3 * i); s1[i] = 3.0; } });
  // 2 the test input: the half of the points nearest one wing tip is gone
  let tip = 0; for (let i = 1; i < N; i++) if (XYZ[3 * i + 2] > XYZ[3 * tip + 2]) tip = i;
  const dist = Array.from({length: N}, (_, i) => (XYZ[3 * i] - XYZ[3 * tip]) ** 2 + (XYZ[3 * i + 1] - XYZ[3 * tip + 1]) ** 2 + (XYZ[3 * i + 2] - XYZ[3 * tip + 2]) ** 2);
  const med = dist.slice().sort((a, b) => a - b)[N >> 1], c2 = new Float32Array(N * 3), s2 = new Float32Array(N);
  for (let i = 0; i < N; i++) { const keep = dist[i] >= med; c2.set(keep ? K.pnk : K.ghost, 3 * i); s2[i] = keep ? 1 : .55; }
  // 3 one score: the points gather into leaderboard bars
  const H = [.17, .27, .37, .50], X = [-.27, -.09, .09, .27], w = .12, tot = H.reduce((a, b) => a + b), p3 = new Float32Array(N * 3), c3 = new Float32Array(N * 3);
  const order = shuffle([...Array(N).keys()]); let k = 0;
  H.forEach((h, b) => { const cnt = b === 3 ? N - k : Math.round(N * h / tot);
    for (let q = 0; q < cnt && k < N; q++, k++) { const i = order[k], f = Math.random() * 4 | 0, u = Math.random() - .5, y = Math.random() * h - .28;
      const px = f < 2 ? u * w : (f === 2 ? -w / 2 : w / 2), pz = f < 2 ? (f ? -w / 2 : w / 2) : u * w;
      p3.set([X[b] + px, y + .04, pz], 3 * i); c3.set(b === 3 ? K.amb : K.bar, 3 * i); } });
  const states = [[XYZ, c1, s1], [XYZ, c2, s2], [p3, c3, ones]], caps = $$('#hero-caps button');
  let cur = -1, pause = 0;
  const go = i => { cur = i; v.target(...states[i], 900); v.yawTo = i === 2 ? .32 : -.6; caps.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
  caps.forEach((b, i) => b.addEventListener('click', () => { go(i); pause = performance.now() + 9000; }));
  go(0);
  const fixed = /hero=(\d)/.exec(location.hash);                     // #hero=1 holds one state (for screenshots)
  if (fixed) go(+fixed[1]); else if (!reduce) setInterval(() => { if (performance.now() > pause && v.visible) go((cur + 1) % 3); }, 3600);
})();

// ------------------------------------------------------------------ Point-MAE: how much is hidden, and what the decoder still gets
(() => {
  const host = $('#v-pm'); if (!host) return;
  const n = 1024 + 64, v = new Viewer(host, n, {radius: .0085});
  const P = new Float32Array(n * 3); P.set(SUB); P.set(CEN, 1024 * 3);
  const range = $('#pm-ratio'), box = $('#pm-centers'), out = $('#pm-out');
  const draw = () => {
    const h = +range.value, hid = new Set(D.hideOrder.slice(0, h)), c = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < 1024; i++) { const x = hid.has(D.owner[i]); c.set(x ? K.ghost : K.lav, 3 * i); s[i] = x ? .55 : 1; }
    for (let p = 0; p < 64; p++) { c.set(K.vio, 3 * (1024 + p)); s[1024 + p] = hid.has(p) && box.checked ? 2.5 : 0; }
    v.target(P, c, s, 350);
    const pct = Math.round(h / 64 * 100);
    out.innerHTML = h === 64
      ? `<b>100% hidden.</b> The encoder sees nothing${box.checked ? ', yet the 64 centers still outline the plane.' : '.'}`
      : `<b>${pct}% of the patches hidden.</b> The encoder sees the other ${100 - pct}%${box.checked ? `; the decoder also gets the ${h} hidden centers.` : '.'}`;
  };
  range.addEventListener('input', draw); box.addEventListener('change', draw); draw();
})();

// ------------------------------------------------------------------ PointGPT: next-patch prediction, with words next to it
(() => {
  const host = $('#v-pg'); if (!host) return;
  const n = 1024 + 64, v = new Viewer(host, n, {radius: .0085, auto: false, yaw: -.75, pitch: .95});
  const P = new Float32Array(n * 3); P.set(SUB); for (let p = 0; p < 64; p++) P.set([CEN[3 * p], CEN[3 * p + 1] + .012, CEN[3 * p + 2]], 3 * (1024 + p));
  const MAXB = 9000, beads = v.instanced(MAXB), bp = new Float32Array(MAXB * 3), bc = new Float32Array(MAXB * 3), bs = new Float32Array(MAXB).fill(1);
  const st = {order: 'chain', mask: 'on', k: 40};
  const WORDS = ['The', 'plane', 'has', 'two', 'wings', 'and', 'a', 'tail'], WPERM = [4, 6, 0, 7, 3, 2, 5, 1], WHIDE = [0, 1, 0, 1, 1, 0, 1, 1];
  const SCORES = {'chain|on': [90.36, 90.53, 86.68, 85.66, null], 'chain|off': [89.21, 89.38, 84.19, 85.60, 90.66],
                  'shuffled|off': [90.53, 88.30, 83.97, 85.55, 89.02], 'shuffled|on': [90.02, 87.95, 83.90, 85.44, 88.72]};
  const step = $('#pg-step'), words = $('#pg-words'), rows = $$('#pg-scores .sr'), loss = $('#pg-loss'), say = $('#pg-say'), play = $('#pg-play');
  const draw = (ms = 300) => {
    const seq = D[st.order], rank = new Array(64); seq.forEach((p, i) => { rank[p] = i; });
    const k = st.k, dual = st.mask === 'on', c = new Float32Array(n * 3), s = new Float32Array(n);
    let seen = 0;
    for (let i = 0; i < 1024; i++) { const r = rank[D.owner[i]];
      if (r === k) { c.set(K.wht, 3 * i); s[i] = 1.3; } else if (r > k) { c.set(K.ghost, 3 * i); s[i] = .55; }
      else if (dual && D.dual[r]) { c.set(K.ghost2, 3 * i); s[i] = .7; } else { c.set(K.amb, 3 * i); s[i] = 1; } }
    for (let r = 0; r < k; r++) if (!(dual && D.dual[r])) seen++;
    let b = 0;
    for (let r = 0; r <= k; r++) { const p = seq[r], col = ramp(r / 63); c.set(r === k ? K.wht : col, 3 * (1024 + p)); s[1024 + p] = r === k ? 2.6 : 1.5;
      if (r === k) break; const q = seq[r + 1], a = 3 * (1024 + p), z = 3 * (1024 + q);
      const dx = P[z] - P[a], dy = P[z + 1] - P[a + 1], dz = P[z + 2] - P[a + 2], m = Math.max(1, Math.hypot(dx, dy, dz) / .0075 | 0);
      for (let j = 0; j < m && b < MAXB; j++, b++) { const t = j / m; bp.set([P[a] + dx * t, P[a + 1] + dy * t, P[a + 2] + dz * t], 3 * b); bc.set(col, 3 * b); } }
    for (let r = k + 1; r < 64; r++) s[1024 + seq[r]] = 0;
    beads.count = b; v.write(beads, bp, bc, bs, b, .0036);
    v.target(P, c, s, ms);
    // the same step in a sentence
    const ws = st.order === 'chain' ? WORDS : WPERM.map(i => WORDS[i]), kw = Math.max(1, Math.round(k / 63 * 7));
    words.replaceChildren(...ws.map((w, i) => { const e = document.createElement('span'); e.textContent = i === kw ? '?' : w;
      e.className = 'w ' + (i === kw ? 'next' : i > kw ? 'later' : dual && WHIDE[i] ? 'hid' : 'seen'); return e; }));
    const sc = SCORES[st.order + '|' + st.mask], base = SCORES['chain|on'];
    rows.forEach((r, i) => { $('.sb i', r).style.width = sc[i] + '%'; const d = sc[i] - base[i];
      $('.sv', r).innerHTML = sc[i].toFixed(2) + (st.order + st.mask === 'chainon' ? '' : ` <em>${d >= 0 ? '+' : '&minus;'}${Math.abs(d).toFixed(2)}</em>`); });
    loss.textContent = sc[4] === null ? 'This is PointGPT as published.' : `This variant still learns its pretext task: the loss falls by ${sc[4].toFixed(2)}% over training.`;
    say.innerHTML = `Predicting patch <b>${k + 1}</b> of 64: the model may look at <b>${seen}</b> of the ${k} earlier patches.`;
    step.value = k;
  };
  seg($('#pg-order'), x => { st.order = x; draw(500); }); seg($('#pg-mask'), x => { st.mask = x; draw(400); });
  step.addEventListener('input', () => { st.k = +step.value; draw(0); });
  let timer = 0;
  play.addEventListener('click', () => { if (timer) { clearInterval(timer); timer = 0; play.textContent = 'Play'; return; }
    if (st.k >= 63) st.k = 1; play.textContent = 'Pause';
    timer = setInterval(() => { st.k++; draw(0); if (st.k >= 63) { clearInterval(timer); timer = 0; play.textContent = 'Play'; } }, 130); });
  draw(0);
})();

// ------------------------------------------------------------------ the support tests: which half is removed
(() => {
  const host = $('#v-s2'); if (!host) return;
  const v = new Viewer(host, N, {radius: .0082});
  const SC = {original: [85.5, 86.1, 85.8], random: [84.4, 85.9, 85.8], structured: [82.1, 79.0, 77.8], semantic: [84.2, 85.9, 85.6]};
  const TXT = {original: 'All points.', random: 'Half of the points, picked at random. The whole shape is still there.',
               structured: 'The half farthest from a random anchor point is kept, so one whole region is gone.',
               semantic: 'Half of the points of every part. Every part is still there.'};
  const PART = [K.vio, K.pnk, K.amb, K.lav], rows = $$('#s2-scores .sr'), say = $('#s2-say'), again = $('#s2-again');
  let mode = 'structured';
  const draw = () => {
    const keep = new Uint8Array(N);
    if (mode === 'original') keep.fill(1);
    else if (mode === 'random') shuffle([...Array(N).keys()]).slice(0, N >> 1).forEach(i => { keep[i] = 1; });
    else if (mode === 'structured') { const a = Math.random() * N | 0, d = Array.from({length: N}, (_, i) =>
        (XYZ[3 * i] - XYZ[3 * a]) ** 2 + (XYZ[3 * i + 1] - XYZ[3 * a + 1]) ** 2 + (XYZ[3 * i + 2] - XYZ[3 * a + 2]) ** 2);
      const med = d.slice().sort((x, y) => x - y)[N >> 1]; for (let i = 0; i < N; i++) keep[i] = d[i] >= med ? 1 : 0; }
    else for (let p = 0; p < 4; p++) { const ids = shuffle([...Array(N).keys()].filter(i => D.part[i] === p)); ids.slice(0, ids.length >> 1).forEach(i => { keep[i] = 1; }); }
    const c = new Float32Array(N * 3), s = new Float32Array(N);
    for (let i = 0; i < N; i++) { c.set(!keep[i] ? K.ghost : mode === 'original' ? K.lav : mode === 'semantic' ? PART[D.part[i]] : K.pnk, 3 * i); s[i] = keep[i] ? 1 : .5; }
    v.target(XYZ, c, s, 450);
    say.textContent = TXT[mode]; again.hidden = mode === 'original';
    again.textContent = mode === 'structured' ? 'Another anchor' : 'Draw again';
    rows.forEach((r, i) => { const x = SC[mode][i], d = x - SC.original[i]; $('.sb i', r).style.width = x + '%';
      $('.sv', r).innerHTML = x.toFixed(1) + (mode === 'original' ? '' : ` <em>${d >= 0 ? '+' : '&minus;'}${Math.abs(d).toFixed(1)}</em>`); });
  };
  seg($('#s2-mode'), x => { mode = x; draw(); }); again.addEventListener('click', draw); draw();
})();

// ------------------------------------------------------------------ Oracle@k: the same predictions, counted three ways
(() => {
  const root = $('#oracle'); if (!root) return;
  const M = ['Concerto', 'Sonata', 'Utonia', 'PTv3 (supervised)'];
  const V = {all: {1: [77.8, 70.9, 75.7, 77.2], 2: [92.0, 87.5, 91.2, 88.9], 5: [97.8, 96.7, 98.2, 96.5]},
             picture: {1: [40.3, 35.8, 29.5, 49.1], 2: [85.8, 69.7, 97.5, 87.8], 5: [94.3, 88.7, 100.0, 99.5]}};
  const st = {scope: 'all', k: '1'}, list = $('#or-list'), say = $('#or-say'), verdict = $('#or-verdict');
  const rows = M.map(m => { const r = document.createElement('div'); r.className = 'orow';
    r.innerHTML = `<span class="rk"></span><span class="nm">${m}</span><span class="sb"><i></i></span><span class="sv"></span>`; list.appendChild(r); return r; });
  const draw = () => {
    const x = V[st.scope][st.k], ord = x.map((_, i) => i).sort((a, b) => x[b] - x[a]);
    ord.forEach((i, pos) => { const r = rows[i]; r.style.transform = `translateY(${pos * 100}%)`; $('.rk', r).textContent = pos + 1;
      $('.sb i', r).style.width = x[i] + '%'; $('.sv', r).textContent = x[i].toFixed(1); r.classList.toggle('first', pos === 0); });
    const what = st.scope === 'all' ? 'ScanNet mIoU' : 'IoU of the picture class';
    say.innerHTML = `${what} (%), ${st.k === '1' ? 'top-1' : 'Oracle@' + st.k}. Ranking: ${ord.map(i => M[i].replace(' (supervised)', '')).join(' &gt; ')}.`;
    verdict.textContent = st.k === '1' ? 'counted wrong' : 'counted right'; verdict.className = st.k === '1' ? 'bad' : 'good';
  };
  seg($('#or-k'), x => { st.k = x; draw(); }); seg($('#or-scope'), x => { st.scope = x; draw(); }); draw();
})();

requestAnimationFrame(loop);
