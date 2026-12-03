import './style.css';
import '@fontsource/barlow-condensed/400.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/crimson-pro/400.css';
import '@fontsource/crimson-pro/400-italic.css';
import '@fontsource/crimson-pro/600.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Book } from './lib/book.js';
import { setMaxAnisotropy, canvasTexture } from './lib/paper.js';
import { makeSurface, setGrain } from './art/draw.js';
import { drawFrontCover, drawBackCover, drawSpine } from './art/cover.js';
import { tableTexture, grainCanvas } from './art/table.js';
import { SPREADS, LABELS, TITLES, buildSpread } from './art/spreads.js';

const loading = document.getElementById('loading');
const fail = (msg) => { loading.textContent = msg; loading.classList.add('error'); };
const asset = (name) => import.meta.env.BASE_URL + 'textures/' + name;
const wait = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);

async function start() {
  const canvas = document.getElementById('stage');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    fail('This browser could not start WebGL, which the 3D book needs.');
    return;
  }
  // the type, the paper grain and the table must be in before anything is drawn or shown
  const fonts = Promise.all([
    document.fonts.load('400 40px "Barlow Condensed"'),
    document.fonts.load('600 40px "Barlow Condensed"'),
    document.fonts.load('700 40px "Barlow Condensed"'),
    document.fonts.load('400 16px "Crimson Pro"'),
    document.fonts.load('italic 400 16px "Crimson Pro"'),
    document.fonts.load('600 16px "Crimson Pro"'),
  ]);
  const wood = tableTexture(asset('table_wood.jpg'));
  const [grain] = await Promise.all([wait(grainCanvas(asset('paper_grain.jpg')), 3000), wait(fonts, 2500), wait(wood.ready, 4000)]);
  if (grain) setGrain(grain);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // neutral tone mapping keeps the printed colours true and only rolls off the highlights
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d0907');

  // table
  const table = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: wood.texture, color: '#d8c8b8', roughness: 0.6, metalness: 0 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.002;
  table.receiveShadow = true;
  scene.add(table);

  // lights: a warm low key, a cool rim from behind, and a soft fill over the car
  scene.add(new THREE.HemisphereLight(0xfff0e0, 0x4a4038, 1.15));
  const key = new THREE.DirectionalLight(0xffe4c4, 3.1);
  key.position.set(-3.2, 7, 4.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fd8d0, 1.0);
  rim.position.set(2.5, 4, -6);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffc890, 1.0, 9, 1.6);
  fill.position.set(0, 1.8, 0.9);
  scene.add(fill);

  // book: 24 spreads between two covers
  const N = SPREADS.length;
  const book = new Book({ leaves: N - 1, cloth: '#0e3338', paper: '#f4e9d3' });
  scene.add(book.root);
  const { pageW, pageH, coverW, coverH } = book;
  const painted = (bounds, fn, ppu = 300) => { const s = makeSurface(bounds.x0, bounds.z0, bounds.x1, bounds.z1, { ppu, flip: false }); s.begin(); fn(s); s.grain(0.1); return s.canvas; };
  book.setTexture(0, 'recto', painted({ x0: 0, x1: coverW, z0: -coverH / 2, z1: coverH / 2 }, (s) => drawFrontCover(s, coverW, coverH)));
  book.setTexture(book.leaves.length - 1, 'verso', painted({ x0: -coverW, x1: 0, z0: -coverH / 2, z1: coverH / 2 }, (s) => drawBackCover(s, coverW, coverH)));
  const sw = book.spineWidth;
  book.spine.material[3].map = canvasTexture(painted({ x0: -sw / 2, x1: sw / 2, z0: -coverH / 2, z1: coverH / 2 }, (s) => drawSpine(s, sw)));
  book.spine.material[3].needsUpdate = true;

  // spreads are built when they are needed: the one being turned to at once, its neighbours in idle time,
  // and anything further away is given up so the book never holds more than a few spreads
  const keep = (k) => k >= 0 && k < N && (Math.abs(k - book.goal) <= 2 || k === book.state);
  const ensure = (k) => { if (k >= 0 && k < N && !book.built[k]) buildSpread(book, k); };
  let idle = 0;
  const step = () => {
    idle = 0;
    for (const d of [1, -1, 2, -2]) {
      const k = book.goal + d;
      if (k >= 0 && k < N && !book.built[k]) { ensure(k); queue(); return; }
    }
  };
  const queue = () => { if (!idle && !window.__book?.hold) idle = window.requestIdleCallback ? window.requestIdleCallback(step, { timeout: 500 }) : setTimeout(step, 150); };
  const sync = () => {
    ensure(book.goal);
    for (let k = 0; k < N; k++) if (book.built[k] && !keep(k)) book.disposeSpread(k);
    queue();
  };
  const goTo = book.goTo.bind(book);
  book.goTo = (k, instant) => { goTo(k, instant); sync(); };

  // camera + controls
  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.7;
  controls.minPolarAngle = 0.14 * Math.PI; controls.maxPolarAngle = 0.455 * Math.PI;
  controls.minAzimuthAngle = -1.15; controls.maxAzimuthAngle = 1.15;
  let touched = false;
  controls.addEventListener('start', () => { touched = true; });
  const fitDistance = () => {
    const v = (camera.fov * Math.PI) / 180, a = camera.aspect;
    const h = 2 * Math.atan(Math.tan(v / 2) * a);
    return Math.max(7.4 / (2 * Math.tan(h / 2)), 5.8 / (2 * Math.tan(v / 2)), 8);
  };
  const place = () => {
    const d = fitDistance(), el = 0.62;
    controls.target.set(0, 0.9, 0);
    camera.position.set(0, 0.9 + d * Math.sin(el), d * Math.cos(el));
    controls.minDistance = d * 0.55; controls.maxDistance = d * 1.7;
    controls.update();
  };
  place();

  // ui
  const jump = document.getElementById('jump'), jumpLabel = document.getElementById('jump-label');
  const prevBtn = document.getElementById('prev'), nextBtn = document.getElementById('next');
  LABELS.forEach((label, i) => {
    const o = document.createElement('option');
    o.value = String(i - 1);
    o.textContent = i > 0 && i <= N ? i + ' · ' + TITLES[i - 1] : label;
    jump.appendChild(o);
  });
  let lastGoal = null;
  const syncUi = () => {
    if (book.goal === lastGoal) return;
    lastGoal = book.goal;
    jump.value = String(book.goal);
    const opt = jump.selectedOptions[0];
    jumpLabel.textContent = opt ? opt.textContent : '';
    prevBtn.disabled = book.goal <= -1;
    nextBtn.disabled = book.goal >= book.leaves.length - 1;
  };
  jump.addEventListener('change', () => book.goTo(Number(jump.value)));
  prevBtn.addEventListener('click', () => book.prev());
  nextBtn.addEventListener('click', () => book.next());
  window.addEventListener('keydown', (e) => {
    if (e.target === jump) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { book.next(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { book.prev(); e.preventDefault(); }
    else if (e.key === 'Home') book.goTo(-1);
    else if (e.key === 'End') book.goTo(book.leaves.length - 1);
  });

  // click a page to turn it
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(book.pickables, false)[0];
    return hit ? hit.object.userData.leaf : null;
  };
  let down = null;
  // event timestamps, not handler time: a slow frame between press and release must not read as a long press
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), held = e.timeStamp - down.t;
    down = null;
    if (moved > 6 || held > 700) return;
    const i = pick(e);
    if (i === null) return;
    if (book.leaves[i].p < 0.5) book.next(); else book.prev();
  });
  canvas.addEventListener('pointermove', (e) => { if (!down) canvas.style.cursor = pick(e) === null ? 'grab' : 'pointer'; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (!touched) place();
  });

  // open at a spread with ?spread=0..N
  const q = new URLSearchParams(location.search), n = Number(q.get('spread'));
  book.goTo(q.has('spread') && Number.isFinite(n) ? n : -1, true);

  let last = performance.now(), frames = 0, paused = false, seen = book.state;
  const frame = (dt, render = true) => {
    book.update(dt);
    if (book.state !== seen) { seen = book.state; sync(); }
    const p0 = book.leaves[0].p, pN = book.leaves[book.leaves.length - 1].p;
    const k = 1 - Math.exp(-dt * 6), closed = Math.max(1 - p0, pN);
    // slide the orbit target (and the camera with it) so the book stays centred: sideways to the closed cover,
    // down and forward when it is shut, since a closed book is flat and the pager sits below it
    const dx = ((coverW / 2) * (1 - p0) - (coverW / 2) * pN - controls.target.x) * k;
    const dy = (0.9 - 0.6 * closed - controls.target.y) * k;
    const dz = (0.3 * closed - controls.target.z) * k;
    controls.target.x += dx; camera.position.x += dx;
    controls.target.y += dy; camera.position.y += dy;
    controls.target.z += dz; camera.position.z += dz;
    camera.zoom += (1 + 0.55 * closed - camera.zoom) * k;
    camera.updateProjectionMatrix();
    controls.update();
    if (render) renderer.render(scene, camera);
    syncUi();
  };
  const tick = (now) => {
    if (paused) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    frame(dt);
    if (++frames === 2) { loading.classList.add('done'); window.__book.ready = true; }
    requestAnimationFrame(tick);
  };
  // debug handle: pause the loop and step frames by hand (used for screenshots)
  window.__book = {
    book, camera, controls, renderer, scene, ready: false, hold: false, sync, build: (k) => buildSpread(book, k),
    pause(v = true) { paused = v; if (!v) { last = performance.now(); requestAnimationFrame(tick); } },
    frame,
    // run the camera and the book to rest without drawing, then draw once
    settle(n = 80) { for (let i = 0; i < n; i++) frame(0.05, false); frame(0.016); },
  };
  requestAnimationFrame(tick);
}

start().catch((err) => { console.error(err); fail('Something went wrong while building the book.'); });
