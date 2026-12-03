// Cut lines from a painted mask.
//
// Every piece is drawn twice from the same code: once as artwork, once as a
// black-on-clear mask (see Painter). Marching squares over a coarse grid of
// that mask gives closed loops; they are simplified and sorted into one
// outline and any number of holes, so the knife follows the drawing.

const ISO = 0.501;

function loopArea(loop) {
  let a = 0;
  for (let i = 0, n = loop.length; i < n; i++) { const p = loop[i], q = loop[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

/** Ramer–Douglas–Peucker on an open polyline. */
function rdp(pts, tol) {
  const n = pts.length;
  if (n < 3) return pts.slice();
  const keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]], t2 = tol * tol;
  while (stack.length) {
    const [a, b] = stack.pop();
    const ax = pts[a][0], ay = pts[a][1], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len2 = dx * dx + dy * dy;
    let far = -1, fd = t2;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay;
      let d2;
      if (len2 < 1e-18) d2 = px * px + py * py;
      else { const t = Math.max(0, Math.min(1, (px * dx + py * dy) / len2)); const ex = px - t * dx, ey = py - t * dy; d2 = ex * ex + ey * ey; }
      if (d2 > fd) { fd = d2; far = i; }
    }
    if (far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i]);
  return out;
}

/** Simplify a closed loop, anchored at its two most distant points. */
function simplifyLoop(loop, tol) {
  const n = loop.length;
  if (n < 8) return loop;
  let cx = 0, cy = 0;
  for (const p of loop) { cx += p[0]; cy += p[1]; }
  cx /= n; cy /= n;
  let a = 0, ad = -1;
  for (let i = 0; i < n; i++) { const d = (loop[i][0] - cx) ** 2 + (loop[i][1] - cy) ** 2; if (d > ad) { ad = d; a = i; } }
  let b = 0, bd = -1;
  for (let i = 0; i < n; i++) { const d = (loop[i][0] - loop[a][0]) ** 2 + (loop[i][1] - loop[a][1]) ** 2; if (d > bd) { bd = d; b = i; } }
  if (a === b) return loop;
  const rot = loop.slice(a).concat(loop.slice(0, a));
  const k = (b - a + n) % n;
  const first = rdp(rot.slice(0, k + 1), tol);
  const second = rdp(rot.slice(k).concat([rot[0]]), tol);
  return first.slice(0, -1).concat(second.slice(0, -1));
}

/**
 * Marching squares with the inside kept on the left, so outlines come out
 * counter-clockwise and holes clockwise. f is padded with a ring of zeros.
 */
function march(f, nx, ny, x0, y0, sx, sy) {
  const pts = new Map(), next = new Map();
  const hEdge = (i, j) => {
    const id = 2 * (j * nx + i);
    if (!pts.has(id)) { const a = f[j * nx + i], b = f[j * nx + i + 1]; pts.set(id, [x0 + (i + (ISO - a) / (b - a)) * sx, y0 + j * sy]); }
    return id;
  };
  const vEdge = (i, j) => {
    const id = 2 * (j * nx + i) + 1;
    if (!pts.has(id)) { const a = f[j * nx + i], b = f[(j + 1) * nx + i]; pts.set(id, [x0 + i * sx, y0 + (j + (ISO - a) / (b - a)) * sy]); }
    return id;
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const o = j * nx + i;
      const k = (f[o] > ISO ? 1 : 0) | (f[o + 1] > ISO ? 2 : 0) | (f[o + nx + 1] > ISO ? 4 : 0) | (f[o + nx] > ISO ? 8 : 0);
      if (k === 0 || k === 15) continue;
      const E0 = () => hEdge(i, j), E1 = () => vEdge(i + 1, j), E2 = () => hEdge(i, j + 1), E3 = () => vEdge(i, j);
      switch (k) {
        case 1: next.set(E0(), E3()); break;
        case 2: next.set(E1(), E0()); break;
        case 3: next.set(E1(), E3()); break;
        case 4: next.set(E2(), E1()); break;
        case 6: next.set(E2(), E0()); break;
        case 7: next.set(E2(), E3()); break;
        case 8: next.set(E3(), E2()); break;
        case 9: next.set(E0(), E2()); break;
        case 11: next.set(E1(), E2()); break;
        case 12: next.set(E3(), E1()); break;
        case 13: next.set(E0(), E1()); break;
        case 14: next.set(E3(), E0()); break;
        case 5: case 10: {
          const mid = (f[o] + f[o + 1] + f[o + nx + 1] + f[o + nx]) / 4 > ISO;
          if (k === 5) { if (mid) { next.set(E0(), E1()); next.set(E2(), E3()); } else { next.set(E0(), E3()); next.set(E2(), E1()); } }
          else if (mid) { next.set(E3(), E0()); next.set(E1(), E2()); } else { next.set(E1(), E0()); next.set(E3(), E2()); }
          break;
        }
        default: break;
      }
    }
  }
  const loops = [], seen = new Set();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    const loop = [];
    let id = start, closed = false;
    while (id !== undefined && !seen.has(id)) {
      seen.add(id);
      loop.push(pts.get(id));
      id = next.get(id);
      if (id === start) { closed = true; break; }
    }
    if (closed && loop.length >= 3) loops.push(loop);
  }
  return loops;
}

/**
 * Paper cannot float: join any island to the largest piece with a thin
 * bridge, the way a real cut-out is held together.
 */
function connect(f, nx, ny) {
  const label = new Int32Array(nx * ny).fill(-1), comps = [], stack = [];
  for (let s = 0; s < nx * ny; s++) {
    if (f[s] <= ISO || label[s] >= 0) continue;
    const id = comps.length, nodes = [];
    label[s] = id; stack.push(s);
    while (stack.length) {
      const k = stack.pop(), i = k % nx, j = (k - i) / nx;
      nodes.push(k);
      if (i > 0 && f[k - 1] > ISO && label[k - 1] < 0) { label[k - 1] = id; stack.push(k - 1); }
      if (i < nx - 1 && f[k + 1] > ISO && label[k + 1] < 0) { label[k + 1] = id; stack.push(k + 1); }
      if (j > 0 && f[k - nx] > ISO && label[k - nx] < 0) { label[k - nx] = id; stack.push(k - nx); }
      if (j < ny - 1 && f[k + nx] > ISO && label[k + nx] < 0) { label[k + nx] = id; stack.push(k + nx); }
    }
    comps.push(nodes);
  }
  if (comps.length < 2) return comps.length;
  comps.sort((a, b) => b.length - a.length);
  const main = comps[0];
  for (let c = 1; c < comps.length; c++) {
    let best = Infinity, bi = -1, bj = -1;
    for (const k of comps[c]) {
      const i = k % nx, j = (k - i) / nx;
      for (const m of main) {
        const mi = m % nx, mj = (m - mi) / nx, d = (i - mi) * (i - mi) + (j - mj) * (j - mj);
        if (d < best) { best = d; bi = k; bj = m; }
      }
    }
    const i0 = bi % nx, j0 = (bi - i0) / nx, i1 = bj % nx, j1 = (bj - j0) / nx;
    const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0), 1);
    for (let s = 0; s <= n; s++) {
      const i = Math.round(i0 + ((i1 - i0) * s) / n), j = Math.round(j0 + ((j1 - j0) * s) / n);
      for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const x = i + di, y = j + dj;
        if (x > 0 && x < nx - 1 && y > 0 && y < ny - 1) f[y * nx + x] = 1;
      }
    }
  }
  return comps.length;
}

function traceRegion(mask, bounds, xa, xb, step, tol, minHole) {
  const y0 = bounds.y0, y1 = bounds.y1;
  const nxc = Math.max(2, Math.round((xb - xa) / step)), nyc = Math.max(2, Math.round((y1 - y0) / step));
  const sx = (xb - xa) / nxc, sy = (y1 - y0) / nyc, nx = nxc + 1, ny = nyc + 1;
  const w = mask.width, h = mask.height;
  const data = mask.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const kx = w / (bounds.x1 - bounds.x0), ky = h / (bounds.y1 - bounds.y0);
  const alpha = (px, py) => {
    const x = Math.min(w - 1.001, Math.max(0, px)), y = Math.min(h - 1.001, Math.max(0, py));
    const i = Math.floor(x), j = Math.floor(y), tx = x - i, ty = y - j, o = (j * w + i) * 4 + 3, r = w * 4;
    return ((data[o] * (1 - tx) + data[o + 4] * tx) * (1 - ty) + (data[o + r] * (1 - tx) + data[o + r + 4] * tx) * ty) / 255;
  };
  // sample, then soften once so the cut line runs through the middle of the edge instead of stair-stepping
  let f = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[j * nx + i] = alpha((xa + i * sx - bounds.x0) * kx, (y1 - (y0 + j * sy)) * ky);
  const g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const x = Math.min(nx - 1, Math.max(0, i + di)), y = Math.min(ny - 1, Math.max(0, j + dj));
        s += f[y * nx + x];
      }
      g[j * nx + i] = s / 9;
    }
  }
  f = g;
  // pad with a ring of "outside" so every contour closes
  const px = nx + 2, py = ny + 2, fp = new Float32Array(px * py);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) fp[(j + 1) * px + i + 1] = f[j * nx + i];
  connect(fp, px, py);
  const loops = march(fp, px, py, xa - sx, y0 - sy, sx, sy);
  let outer = null, best = 0;
  const holes = [];
  const clean = (loop) => {
    const out = [];
    for (const p of loop) {
      const x = Math.round(Math.min(xb, Math.max(xa, p[0])) * 1e4) / 1e4, y = Math.round(Math.min(y1, Math.max(y0, p[1])) * 1e4) / 1e4;
      const l = out[out.length - 1];
      if (!l || Math.abs(l[0] - x) > 1e-4 || Math.abs(l[1] - y) > 1e-4) out.push([x, y]);
    }
    if (out.length > 1) { const a = out[0], b = out[out.length - 1]; if (Math.abs(a[0] - b[0]) < 1e-4 && Math.abs(a[1] - b[1]) < 1e-4) out.pop(); }
    return out;
  };
  for (const raw of loops) {
    const loop = clean(simplifyLoop(clean(raw), tol));
    if (loop.length < 3) continue;
    const a = loopArea(loop);
    if (a > best) { best = a; outer = loop; } else if (a < 0 && -a >= minHole) holes.push(loop);
  }
  if (!outer) return { outer: null, holes: [] };
  // a hole must lie inside the outline
  const inside = (p) => {
    let c = false;
    for (let i = 0, j = outer.length - 1; i < outer.length; j = i++) {
      const a = outer[i], b = outer[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  return { outer, holes: holes.filter((hl) => inside(hl[0]) && inside(hl[Math.floor(hl.length / 2)])) };
}

/**
 * mask: canvas drawn in piece coordinates (y up, see makeSurface).
 * bounds: { x0, y0, x1, y1 } of that canvas.
 * split: also cut along the crease x = 0 (V-folds), returning { R, L }.
 */
export function tracePiece(mask, bounds, { step = 0.01, tol = 0.003, split = false, minHole = 0.0004 } = {}) {
  if (!split) return traceRegion(mask, bounds, bounds.x0, bounds.x1, step, tol, minHole);
  return {
    R: traceRegion(mask, bounds, 0, bounds.x1, step, tol, minHole),
    L: traceRegion(mask, bounds, bounds.x0, 0, step, tol, minHole),
  };
}
