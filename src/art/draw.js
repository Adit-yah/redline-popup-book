// Shared drawing layer: palette, surfaces, paths and the Painter.
//
// A piece of paper is drawn twice from the same code. Painter in normal mode
// paints the artwork; in mask mode every shape() comes out black on clear,
// and that mask is what trace.js turns into the cut line.

export const C = {
  ink: '#1a1210', paper: '#f4e9d3', cream: '#fbf3e2', bone: '#e8dcc3', sand: '#e6cf9f', wheat: '#d9b877',
  sun: '#ffd98a', gold: '#f7b545', amber: '#f0922e', orange: '#e86a2a', ember: '#cf4a26', red: '#b8322a', brick: '#8f2f25',
  wine: '#6a2233', plum: '#47263f', dusk: '#35254a', night: '#1d1a33',
  teal0: '#0e3338', teal1: '#17545a', teal: '#21807f', teal2: '#3fa79b', aqua: '#9bd8c8', mist: '#cfe8dc',
  grass: '#6f8f4a', moss: '#3f5f3c', olive: '#77753a', rock: '#8a6f5a', slate: '#4a5560', asphalt: '#4b4440',
  steel: '#9aa3a6', chrome: '#eef0ec', tyre: '#241f1d', glass: '#2c5560',
};

export const FONT = {
  display: '"Barlow Condensed", "Arial Narrow", "Helvetica Neue", sans-serif',
  body: '"Crimson Pro", Georgia, "Times New Roman", serif',
};

const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lighten = (c, t = 0.3) => mix(c, '#ffffff', t);
export const darken = (c, t = 0.3) => mix(c, '#000000', t);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let grainCanvas = null;
/** Paper grain: a canvas of mid-grey fibres, laid over the print with 'overlay'. */
export function setGrain(canvas) { grainCanvas = canvas; }

function noise() {
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = c.height = 192;
  const x = c.getContext('2d'), img = x.createImageData(192, 192), r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}

/**
 * A drawing surface over a world rectangle.
 * flip = true: y points up (pop-up pieces). flip = false: y points down (pages, where y = world z).
 */
export function makeSurface(x0, y0, x1, y1, { ppu = 256, flip = true } = {}) {
  const w = Math.max(4, Math.round((x1 - x0) * ppu)), h = Math.max(4, Math.round((y1 - y0) * ppu));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  // software-backed: every sheet is drawn once and then read as a texture or a mask
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const scale = ppu;
  const s = { canvas, ctx, w, h, scale, x0, y0, x1, y1, flip };
  const apply = () => (flip ? ctx.setTransform(scale, 0, 0, -scale, -x0 * scale, y1 * scale) : ctx.setTransform(scale, 0, 0, scale, -x0 * scale, -y0 * scale));
  s.begin = (bg) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0;
    ctx.clearRect(0, 0, w, h);
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
    apply();
  };
  // unpainted areas stay paper: the print materials are opaque, so a transparent canvas would show its grain as noise
  s.begin(C.paper);
  s.rect = (x, y, rw, rh) => ctx.fillRect(x, y, rw, rh);
  s.vgrad = (ya, yb, stops) => { const g = ctx.createLinearGradient(0, ya, 0, yb); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  s.hgrad = (xa, xb, stops) => { const g = ctx.createLinearGradient(xa, 0, xb, 0); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  s.text = (str, x, y, { size = 0.12, font = 'display', weight = 400, italic = false, color = C.cream, align = 'left', baseline = 'alphabetic', alpha = 1, spacing = 0, glow = null } = {}) => {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1 / scale, flip ? -1 / scale : 1 / scale);
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size * scale}px ${FONT[font]}`;
    ctx.textAlign = align; ctx.textBaseline = baseline; ctx.globalAlpha *= alpha;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing * scale}px`;
    if (glow) { ctx.shadowColor = glow.color; ctx.shadowBlur = glow.blur * scale; ctx.fillStyle = glow.color; ctx.fillText(str, 0, 0); ctx.shadowBlur = 0; }
    ctx.fillStyle = color; ctx.fillText(str, 0, 0);
    ctx.restore();
  };
  s.para = (str, x, y, width, { size = 0.08, font = 'body', weight = 400, italic = false, color = C.cream, line = 1.3, align = 'left', alpha = 1 } = {}) => {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1 / scale, flip ? -1 / scale : 1 / scale);
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size * scale}px ${FONT[font]}`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha *= alpha;
    const max = width * scale, step = line * size * scale;
    let cur = '', yy = 0;
    for (const word of str.split(' ')) {
      const test = cur ? cur + ' ' + word : word;
      if (cur && ctx.measureText(test).width > max) { ctx.fillText(cur, 0, yy); yy += step; cur = word; } else cur = test;
    }
    if (cur) { ctx.fillText(cur, 0, yy); yy += step; }
    ctx.restore();
    return flip ? y - yy / scale : y + yy / scale;
  };
  s.grain = (amount = 0.1) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = amount;
    ctx.fillStyle = ctx.createPattern(noise(), 'repeat');
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    apply();
  };
  return s;
}

/** Page surface in world (x, z). 'inner' is the printed page area when the canvas is larger (cover pastedown). */
export function pageSurface(bounds, inner, ppu = 300) {
  const s = makeSurface(bounds.x0, bounds.z0, bounds.x1, bounds.z1, { ppu, flip: false });
  const clip = inner || bounds;
  s.beginPage = (marginColor, pageColor) => {
    s.begin(marginColor);
    s.ctx.save();
    s.ctx.beginPath(); s.ctx.rect(clip.x0, clip.z0, clip.x1 - clip.x0, clip.z1 - clip.z0); s.ctx.clip();
    if (pageColor) { s.ctx.fillStyle = pageColor; s.ctx.fillRect(clip.x0, clip.z0, clip.x1 - clip.x0, clip.z1 - clip.z0); }
  };
  s.endPage = () => s.ctx.restore();
  return s;
}

// ---- paths (piece coordinates, y up) ----

/** Polygon with rounded corners. Points are [x, y] or [x, y, radius]. */
export function rpoly(pts, closed = true) {
  const p = new Path2D(), n = pts.length;
  const P = (i) => pts[((i % n) + n) % n];
  const rad = (i) => {
    if (!closed && (i === 0 || i === n - 1)) return 0;
    const v = P(i), a = P(i - 1), b = P(i + 1);
    return Math.max(0, Math.min(v[2] || 0, Math.hypot(a[0] - v[0], a[1] - v[1]) / 2, Math.hypot(b[0] - v[0], b[1] - v[1]) / 2));
  };
  const towards = (v, t, d) => { const l = Math.hypot(t[0] - v[0], t[1] - v[1]) || 1; return [v[0] + ((t[0] - v[0]) / l) * d, v[1] + ((t[1] - v[1]) / l) * d]; };
  const s0 = towards(P(0), P(-1), rad(0));
  p.moveTo(s0[0], s0[1]);
  const last = closed ? n : n - 1;
  for (let i = 1; i <= last; i++) {
    const v = P(i), r = rad(i), e = towards(v, P(i + 1), r);
    p.arcTo(v[0], v[1], e[0], e[1], r);
  }
  if (closed) p.closePath();
  return p;
}

export function poly(pts, closed = true) {
  const p = new Path2D();
  pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
  if (closed) p.closePath();
  return p;
}

/** Smooth curve through the points (Catmull-Rom). */
export function spline(pts, closed = true, k = 1 / 6) {
  const p = new Path2D(), n = pts.length;
  const P = (i) => (closed ? pts[((i % n) + n) % n] : pts[Math.min(n - 1, Math.max(0, i))]);
  p.moveTo(pts[0][0], pts[0][1]);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]);
  }
  if (closed) p.closePath();
  return p;
}

export function circle(x, y, r) {
  const p = new Path2D();
  p.arc(x, y, r, 0, 6.2832);
  return p;
}

export function ellipse(x, y, rx, ry, rot = 0) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, rot, 0, 6.2832);
  return p;
}

export function rrect(x, y, w, h, r = 0) {
  return rpoly([[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]]);
}

export function union(...paths) {
  const p = new Path2D();
  for (const q of paths) p.addPath(q);
  return p;
}

// ---- painter ----

export class Painter {
  constructor(s, { mask = false } = {}) {
    this.s = s; this.c = s.ctx; this.mask = mask;
  }

  /** Part of the paper: painted in both modes, black in the mask. */
  shape(path, color, alpha = 1) {
    const c = this.c;
    c.save(); c.globalAlpha *= alpha; c.fillStyle = this.mask ? '#000' : color; c.fill(path); c.restore();
    return this;
  }

  /** Print only: shading, decoration, anything that must not change the cut line. */
  fill(path, color, alpha = 1) {
    if (!this.mask) this.shape(path, color, alpha);
    return this;
  }

  fillGrad(path, grad, alpha = 1) {
    if (this.mask) return this;
    const c = this.c;
    c.save(); c.globalAlpha *= alpha; c.fillStyle = grad; c.fill(path); c.restore();
    return this;
  }

  /** Run fn(ctx) clipped to path (print only). */
  clip(path, fn) {
    if (this.mask) return this;
    const c = this.c;
    c.save(); c.clip(path); fn(c); c.restore();
    return this;
  }

  stroke(path, color, width, { cap = 'round', join = 'round', alpha = 1, shape = false, dash = null } = {}) {
    if (this.mask && !shape) return this;
    const c = this.c;
    c.save(); c.globalAlpha *= alpha; c.strokeStyle = this.mask ? '#000' : color; c.lineWidth = width; c.lineCap = cap; c.lineJoin = join;
    if (dash) c.setLineDash(dash);
    c.stroke(path); c.restore();
    return this;
  }

  line(pts, color, width, opts = {}) {
    const p = new Path2D();
    pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
    if (opts.close) p.closePath();
    return this.stroke(p, color, width, opts);
  }

  /** Cut a hole (mask only). */
  erase(path) {
    if (!this.mask) return this;
    const c = this.c;
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(path); c.restore();
    return this;
  }

  rect(x, y, w, h, color, { shape = false, alpha = 1, r = 0 } = {}) {
    const p = r ? rrect(x, y, w, h, r) : (() => { const q = new Path2D(); q.rect(x, y, w, h); return q; })();
    return shape ? this.shape(p, color, alpha) : this.fill(p, color, alpha);
  }

  dot(x, y, r, color, opts = {}) {
    return this.shape(circle(x, y, r), color, opts.alpha ?? 1);
  }

  text(str, x, y, opts) {
    if (!this.mask) this.s.text(str, x, y, opts);
    return this;
  }
}

// ---- small shared motifs ----

export function stars(s, x0, y0, x1, y1, n, seed = 1, color = '#ffffff') {
  const r = rng(seed), c = s.ctx;
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), rad = 0.004 + r() * r() * 0.014;
    c.globalAlpha = 0.25 + r() * 0.75;
    c.beginPath(); c.arc(x, y, rad, 0, 6.2832); c.fill();
  }
  c.globalAlpha = 1;
}

/** Fill the area under fn(x) down to base. */
export function hills(s, x0, x1, fn, color, base = 0, n = 160) {
  const c = s.ctx;
  c.fillStyle = color;
  c.beginPath(); c.moveTo(x0, base);
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; c.lineTo(x, fn(x)); }
  c.lineTo(x1, base); c.closePath(); c.fill();
}

export function glowDot(s, x, y, r, color, alpha = 1) {
  const c = s.ctx;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha *= alpha; c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.restore();
}

export function ring(s, x, y, r, width, color, alpha = 1, glow = 0) {
  const c = s.ctx;
  c.save();
  c.globalAlpha *= alpha; c.strokeStyle = color; c.lineWidth = width;
  if (glow) { c.shadowColor = color; c.shadowBlur = glow * s.scale; }
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke();
  c.restore();
}

/** Caption card artwork in piece coords: x in [-w/2, w/2], y in [0, h]. */
export function card(s, w, h, { kicker, heading, body }) {
  const c = s.ctx;
  c.fillStyle = '#f8eed8'; s.rect(-w / 2, 0, w, h);
  c.fillStyle = 'rgba(184,50,42,0.9)'; s.rect(-w / 2, h - 0.05, w, 0.05);
  c.strokeStyle = 'rgba(110,60,36,0.5)'; c.lineWidth = 0.006; c.strokeRect(-w / 2 + 0.035, 0.035, w - 0.07, h - 0.07);
  c.strokeStyle = 'rgba(110,60,36,0.22)'; c.lineWidth = 0.003; c.strokeRect(-w / 2 + 0.055, 0.055, w - 0.11, h - 0.11);
  const x = -w / 2 + 0.12, max = w - 0.24;
  // a long name is set smaller so it still fits on one line
  c.font = `700 ${0.2 * s.scale}px ${FONT.display}`;
  const wide = c.measureText(heading).width / s.scale + 0.006 * heading.length, size = wide > max ? (0.2 * max) / wide : 0.2;
  s.text(kicker, x, h - 0.15, { size: 0.065, weight: 600, color: C.red, spacing: 0.026 });
  s.text(heading, x, h - 0.34, { size, weight: 700, color: '#2a1a14', spacing: 0.006 });
  s.para(body, x, h - 0.445, max, { size: 0.076, color: '#3d2a20', line: 1.25 });
}
