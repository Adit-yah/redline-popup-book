import * as THREE from 'three';
import { leafGeometry, canvasTexture, printMaterial, edgeMaterial } from './paper.js';
import { VFold, StandUp, BoxFold, easeOutBack } from './mechanisms.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const _inv = new THREE.Matrix4(), _m = new THREE.Matrix4(), _mi = new THREE.Matrix4();

class Leaf {
  constructor({ index, W, H, t, edge }) {
    this.index = index; this.W = W; this.t = t;
    this.raw = 0; this.p = 0; this.theta = 0; this.curl = 0; this._applied = 0;
    this.attached = []; this._conformed = 0;
    this.geo = leafGeometry(W, t, H, 28);
    this.base = Float32Array.from(this.geo.attributes.position.array);
    this.mesh = new THREE.Mesh(this.geo, [printMaterial(null), printMaterial(null), edge]);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.mesh.userData.leaf = index;
    this.group = new THREE.Group();
    this.group.add(this.mesh);
    // page frames: origin on the gutter, +x to the reader's right, +y up, +z toward the reader
    this.recto = new THREE.Group(); this.recto.position.y = t / 2; this.group.add(this.recto);
    this.verso = new THREE.Group(); this.verso.position.y = -t / 2; this.verso.rotation.z = Math.PI; this.group.add(this.verso);
    this.yR = 0; this.yL = 0;
  }

  bend(curl) {
    if (curl === this._applied) return;
    this._applied = curl;
    const a = this.geo.attributes.position.array, b = this.base, W = this.W;
    for (let i = 0; i < b.length; i += 3) {
      const x = b[i], y = b[i + 1], f = x / W, ang = curl * f * f, c = Math.cos(ang), s = Math.sin(ang);
      a[i] = x * c - y * s; a[i + 1] = x * s + y * c;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }

  pose() {
    this.theta = this.p * Math.PI;
    this.group.rotation.z = this.theta;
    this.group.position.y = this.yR + (this.yL - this.yR) * this.p;
  }

  /**
   * Everything glued to this leaf (walls, stand-ups, boxes, their glows) is pushed through the same bend
   * as the page, so nothing floats above or sinks through the sheet while it turns.
   * Each mesh keeps its coordinates in the leaf's frame; only the bend itself is redone every frame.
   */
  conform() {
    if (this.curl === this._conformed) return;
    this._conformed = this.curl;
    if (!this.attached.length) return;
    const curl = this.curl, W = this.W;
    this.group.updateWorldMatrix(true, false);
    const inv = _inv.copy(this.group.matrixWorld).invert();
    for (const mesh of this.attached) {
      const geo = mesh.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, n = nor && nor.array, a = pos.array;
      let st = mesh.userData.bend;
      if (!st) st = mesh.userData.bend = { base: null, baseN: null, M: new THREE.Matrix4(), fresh: false };
      if (!st.base || (geo.userData.live && geo.userData.dirty)) {
        // a box's side panels are re-shaped by their own fold, so take their current (unbent) shape as the base
        if (st.base) st.base.set(a); else st.base = Float32Array.from(a);
        if (n) { if (st.baseN) st.baseN.set(n); else st.baseN = Float32Array.from(n); } else st.baseN = null;
        geo.userData.dirty = false; st.fresh = false;
      }
      const b = st.base;
      if (curl === 0) {
        a.set(b); pos.needsUpdate = true;
        if (n) { n.set(st.baseN); nor.needsUpdate = true; }
        continue;
      }
      mesh.updateWorldMatrix(true, false);
      _m.multiplyMatrices(inv, mesh.matrixWorld);
      const e = _m.elements, o = st.M.elements;
      let same = st.fresh;
      if (same) for (let i = 0; i < 16; i++) if (Math.abs(e[i] - o[i]) > 1e-9) { same = false; break; }
      if (!same) {
        st.M.copy(_m); st.fresh = true;
        const len = a.length, iW2 = 1 / (W * W), bn = st.baseN;
        if (!st.pl) {
          st.pl = new Float32Array(len); st.k2 = new Float32Array(len / 3); st.kp = new Float32Array(len / 3);
          st.nl = n ? new Float32Array(len) : null;
        }
        const pl = st.pl, nl = st.nl;
        for (let i = 0, j = 0; i < len; i += 3, j++) {
          const x = b[i], y = b[i + 1], z = b[i + 2];
          // px = distance from the gutter, py = height above the page
          const px = e[0] * x + e[4] * y + e[8] * z + e[12], py = e[1] * x + e[5] * y + e[9] * z + e[13];
          pl[i] = px; pl[i + 1] = py; pl[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          st.k2[j] = px * px * iW2; st.kp[j] = 2 * px * iW2;
          if (nl) {
            const nx = bn[i], ny = bn[i + 1], nz = bn[i + 2];
            nl[i] = e[0] * nx + e[4] * ny + e[8] * nz; nl[i + 1] = e[1] * nx + e[5] * ny + e[9] * nz; nl[i + 2] = e[2] * nx + e[6] * ny + e[10] * nz;
          }
        }
        st.f = Float32Array.from(_mi.copy(_m).invert().elements);
      }
      const f = st.f, pl = st.pl, nl = st.nl, k2 = st.k2, kp = st.kp;
      for (let i = 0, j = 0; i < a.length; i += 3, j++) {
        const px = pl[i], py = pl[i + 1], pz = pl[i + 2];
        // the page turns about the gutter by curl * (px / W)^2; |curl| <= 0.3, so series for sin and cos are exact here
        const ang = curl * k2[j], a2 = ang * ang, co = 1 - a2 * (0.5 - a2 * (1 / 24)), si = ang * (1 - a2 * (1 / 6 - a2 * (1 / 120)));
        const qx = px * co - py * si, qy = px * si + py * co;
        a[i] = f[0] * qx + f[4] * qy + f[8] * pz + f[12];
        a[i + 1] = f[1] * qx + f[5] * qy + f[9] * pz + f[13];
        a[i + 2] = f[2] * qx + f[6] * qy + f[10] * pz + f[14];
        if (nl) {
          // normals follow the same map (inverse transpose of its Jacobian); the shader normalises
          const nx = nl[i], ny = nl[i + 1], nz = nl[i + 2], da = curl * kp[j];
          const ux = nx * co - ny * (si + qx * da), uy = nx * si + ny * (co - qy * da);
          n[i] = f[0] * ux + f[4] * uy + f[8] * nz;
          n[i + 1] = f[1] * ux + f[5] * uy + f[9] * nz;
          n[i + 2] = f[2] * ux + f[6] * uy + f[10] * nz;
        }
      }
      pos.needsUpdate = true;
      if (n) nor.needsUpdate = true;
    }
  }
}

export class Book {
  constructor({ pageW = 3, pageH = 3.6, leafT = 0.012, coverT = 0.05, overhang = 0.07, leaves = 2, turnDuration = 1.7, blockDuration = 1.1, curl = 0.3, cloth = '#0f3b40', paper = '#f4e9d3' } = {}) {
    Object.assign(this, { pageW, pageH, turnDuration, blockDuration });
    this.curlMax = curl;
    this.coverW = pageW + overhang; this.coverH = pageH + overhang * 2;
    this.root = new THREE.Group();
    this.root.position.y = 0.035;
    const clothMat = new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.9 });
    const blank = document.createElement('canvas');
    blank.width = blank.height = 8;
    { const x = blank.getContext('2d'); x.fillStyle = paper; x.fillRect(0, 0, 8, 8); }
    this.blank = canvasTexture(blank); // what an unbuilt page shows
    this.leaves = [];
    // pages are card that bends as it turns; the covers are board and only flex a little
    const add = (t, W, H, edge, flex) => {
      const l = new Leaf({ index: this.leaves.length, W, H, t, edge });
      l.flex = flex; l.mesh.material[0].map = this.blank; l.mesh.material[1].map = this.blank;
      this.leaves.push(l); this.root.add(l.group);
    };
    add(coverT, this.coverW, this.coverH, clothMat, 0.18);
    for (let i = 0; i < leaves; i++) add(leafT, pageW, pageH, edgeMaterial, 1);
    add(coverT, this.coverW, this.coverH, clothMat, 0.18);
    const th = this.leaves.map((l) => l.t);
    this.leaves.forEach((l, i) => {
      l.yR = th.slice(i + 1).reduce((a, b) => a + b, 0) + l.t / 2;
      l.yL = th.slice(0, i).reduce((a, b) => a + b, 0) + l.t / 2;
      l.pose();
    });
    this.spineWidth = th.reduce((a, b) => a + b, 0);
    this.spine = new THREE.Mesh(new THREE.BoxGeometry(this.spineWidth, 0.035, this.coverH).translate(0, -0.0175, 0), [clothMat, clothMat, clothMat, clothMat.clone(), clothMat, clothMat]);
    this.spine.castShadow = true;
    this.root.add(this.spine);
    // spreads[k] sits between leaf k (left) and leaf k + 1 (right); it is built on demand
    this.spreads = Array.from({ length: leaves + 1 }, () => ({ walls: [], props: [], group: new THREE.Group() }));
    this.spreads.forEach((s) => { s.group.visible = false; this.root.add(s.group); });
    this.built = this.spreads.map(() => false);
    this.state = -1; this.goal = -1; this.frozen = false;
    this.setSpine();
  }

  get pickables() { return this.leaves.map((l) => l.mesh); }
  get busy() { return this.leaves.some((l) => l.raw > 0 && l.raw < 1); }

  setTexture(leafIndex, side, canvas) {
    const m = this.leaves[leafIndex].mesh.material[side === 'recto' ? 0 : 1];
    if (m.map && m.map !== this.blank) m.map.dispose();
    m.map = canvasTexture(canvas); m.needsUpdate = true;
  }

  setPage(k, side, canvas) { this.setTexture(side === 'L' ? k : k + 1, side === 'L' ? 'verso' : 'recto', canvas); }

  /** Building blocks for one spread. Pieces are glued to the leaves they stand on. */
  api(k) {
    const sp = this.spreads[k], L = this.leaves[k], R = this.leaves[k + 1];
    const frame = (page) => (page === 'L' ? L.verso : R.recto);
    const glue = (leaf, obj) => { if (obj) obj.traverse((o) => { if (o.isMesh && o.geometry) { o.frustumCulled = false; leaf.attached.push(o); } }); };
    return {
      W: this.pageW, H: this.pageH,
      wall: (o) => { const m = new VFold(o); sp.walls.push(m); sp.group.add(m.group); glue(L, m.left); glue(R, m.right); return m; },
      standup: ({ page = 'R', ...o }) => { const m = new StandUp(o); sp.props.push(m); frame(page).add(m.group); glue(page === 'L' ? L : R, m.group); return m; },
      box: ({ page = 'R', ...o }) => { const m = new BoxFold(o); sp.props.push(m); frame(page).add(m.group); glue(page === 'L' ? L : R, m.group); return m; },
    };
  }

  /** builder(api, setPages) paints the two pages and raises the pieces. Returns false if already built. */
  buildSpread(k, builder) {
    if (this.built[k]) return false;
    builder(this.api(k), (L, R) => { this.setPage(k, 'L', L); this.setPage(k, 'R', R); });
    this.built[k] = true;
    return true;
  }

  /** Free a spread's geometry, materials and textures (the covers and the shared materials stay). */
  disposeSpread(k) {
    if (!this.built[k]) return;
    const sp = this.spreads[k], L = this.leaves[k], R = this.leaves[k + 1], gone = new Set();
    const drop = (obj) => obj.traverse((o) => { if (o.isMesh && o.geometry) gone.add(o); });
    for (const g of sp.group.children.slice()) { drop(g); sp.group.remove(g); }
    for (const m of sp.props) { drop(m.group); if (m.group.parent) m.group.parent.remove(m.group); }
    for (const leaf of [L, R]) leaf.attached = leaf.attached.filter((o) => !gone.has(o));
    for (const o of gone) {
      o.geometry.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m.map && !m.map.userData.shared) m.map.dispose();
        if (m !== edgeMaterial) m.dispose();
      }
    }
    sp.walls.length = 0; sp.props.length = 0;
    for (const [leaf, side] of [[L, 1], [R, 0]]) {
      const m = leaf.mesh.material[side];
      if (m.map !== this.blank) { if (m.map) m.map.dispose(); m.map = this.blank; m.needsUpdate = true; }
    }
    this.built[k] = false;
  }

  goTo(k, instant = false) {
    this.goal = clamp(Math.round(k), -1, this.leaves.length - 1);
    if (instant) {
      this.leaves.forEach((l, i) => { l.raw = l.p = i <= this.goal ? 1 : 0; l.curl = 0; l.bend(0); l.pose(); });
      this.state = this.goal;
      this.setSpine();
    }
  }
  next() { this.goTo(this.goal + 1); }
  prev() { this.goTo(this.goal - 1); }

  /** Debug: freeze one leaf part-way through its turn. */
  debugLeaf(i, p) {
    const l = this.leaves[i];
    this.frozen = true;
    l.raw = p; l.p = easeInOutCubic(p);
    l.curl = -this.curlMax * l.flex * Math.sin(Math.PI * l.p);
    l.bend(l.curl); l.pose();
  }

  setSpine() {
    const n = this.leaves.length;
    const psi = (Math.PI / 2) * (this.leaves[n - 1].p - (1 - this.leaves[0].p));
    this.spine.rotation.z = psi;
    this.spine.position.y = (this.spineWidth / 2) * Math.abs(Math.sin(psi));
  }

  update(dt) {
    if (!this.frozen) {
      // every leaf that is not where the goal wants it moves at one speed: a single page turns
      // slowly, a block of pages (a jump) turns together, and a page grabbed mid-turn joins the fan
      const moving = this.leaves.filter((l) => l.raw !== (l.index <= this.goal ? 1 : 0));
      if (moving.length) {
        const T = moving.length === 1 ? this.turnDuration : this.blockDuration + 0.02 * moving.length;
        const flex = moving.reduce((m, l) => Math.min(m, l.flex), 1);
        for (const l of moving) {
          const target = l.index <= this.goal ? 1 : 0, dir = target > l.raw ? 1 : -1;
          l.raw = dir > 0 ? Math.min(1, l.raw + dt / T) : Math.max(0, l.raw - dt / T);
          l.p = easeInOutCubic(l.raw);
          const want = -this.curlMax * flex * Math.sin(Math.PI * l.p) * dir;
          l.curl += (want - l.curl) * (1 - Math.exp(-dt / 0.09));
          if (l.raw === 0 || l.raw === 1) l.curl = 0;
        }
      } else this.state = this.goal;
      for (const l of this.leaves) {
        if (!moving.includes(l)) { l.curl *= Math.exp(-dt / 0.05); if (Math.abs(l.curl) < 1e-4) l.curl = 0; }
        l.bend(l.curl); l.pose();
      }
    }
    this.setSpine();
    for (let k = 0; k < this.spreads.length; k++) {
      const sp = this.spreads[k], a = this.leaves[k], b = this.leaves[k + 1];
      const D = a.theta - b.theta;
      // closer than this the spread is shut: its pieces lie flat between the pages and must stay hidden
      const open = D > 0.025;
      sp.group.visible = open;
      for (const m of sp.props) m.group.visible = open;
      if (!open) continue;
      // page surfaces at the gutter: a's verso faces up once a has turned, b's recto until b does
      const y = (a.group.position.y - (a.t / 2) * Math.cos(a.theta) + b.group.position.y + (b.t / 2) * Math.cos(b.theta)) / 2 + 0.004;
      const r = easeOutBack(clamp((D - 0.9 * Math.PI) / (0.085 * Math.PI), 0, 1));
      for (const m of sp.walls) m.update(a.theta, b.theta, y);
      for (const m of sp.props) { m.group.visible = true; m.setRise(r); }
    }
    for (const l of this.leaves) l.conform();
  }
}
