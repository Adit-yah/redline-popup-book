// The car kit: draws a car from a spec, as two sheets of paper.
//
//   body : the shell, with the windows and wheel arches cut out
//   back : glass, wheels and the paper that holds them, seen through the cuts
//
// Both sheets are drawn in metres (x forward, y up, origin at the middle of
// the length on the ground) and in mask mode, so the cut line is traced from
// the same shapes that are painted.

import { C, Painter, makeSurface, rpoly, poly, circle, ellipse, lighten, darken } from '../draw.js';

export { lighten, darken };
import { tracePiece } from '../../lib/trace.js';

const D = Math.PI / 180;
export const EXT = 0.035;

export function ringPath(x, y, r, w) {
  const p = new Path2D();
  p.arc(x, y, r, 0, 6.2832); p.arc(x, y, Math.max(0, r - w), 0, 6.2832, true);
  return p;
}

/** A thick straight bar as fillable paths (a quad plus round ends). */
export function bar(x0, y0, x1, y1, w) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / l) * (w / 2), ny = ((x1 - x0) / l) * (w / 2);
  return [poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]), circle(x0, y0, w / 2), circle(x1, y1, w / 2)];
}

/** A thick strip along a polyline (mudguards, pipes): the union of straight bars with round joints. */
export function ribbon(pts, w) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) out.push(...bar(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w));
  return out;
}

/** Painter that takes one path or a list of paths, and can lay a rim along an outline. */
export class Ink extends Painter {
  shape(path, color, alpha = 1) { for (const p of [].concat(path)) super.shape(p, color, alpha); return this; }
  fill(path, color, alpha = 1) { for (const p of [].concat(path)) super.fill(p, color, alpha); return this; }
  erase(path) { for (const p of [].concat(path)) super.erase(p); return this; }
  stroke(path, color, width, opts) { for (const p of [].concat(path)) super.stroke(p, color, width, opts); return this; }
  /** Run fn(ctx) clipped to the union of the paths (a body made of several parts is still one silhouette). */
  clip(path, fn) {
    if (this.mask) return this;
    const c = this.c, list = [].concat(path);
    if (list.length === 1) { c.save(); c.clip(list[0]); fn(c); c.restore(); return this; }
    // the silhouette goes on one scratch canvas, fn paints on another, and only the part that overlaps is kept
    const s = this.s;
    const mk = () => { const o = document.createElement('canvas'); o.width = s.w; o.height = s.h; return o; };
    const m = this._mask || (this._mask = mk()), q = this._paint || (this._paint = mk());
    const mx = m.getContext('2d', { willReadFrequently: true }), qx = q.getContext('2d', { willReadFrequently: true });
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1;
    mx.clearRect(0, 0, m.width, m.height);
    mx.setTransform(c.getTransform()); mx.fillStyle = '#000';
    for (const p of list) mx.fill(p);
    qx.setTransform(1, 0, 0, 1, 0, 0); qx.globalCompositeOperation = 'source-over'; qx.globalAlpha = 1;
    qx.clearRect(0, 0, q.width, q.height);
    qx.setTransform(c.getTransform());
    fn(qx);
    qx.setTransform(1, 0, 0, 1, 0, 0); qx.globalCompositeOperation = 'destination-in'; qx.drawImage(m, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q, 0, 0); c.restore();
    return this;
  }

  /** The part of path not covered by the same path moved by (dx, dy): a rim that follows the outline. */
  band(path, dx, dy, color, alpha = 1) {
    if (this.mask) return this;
    const c = this.c, s = this.s, list = [].concat(path);
    const o = this._off || (this._off = document.createElement('canvas'));
    if (o.width !== s.w || o.height !== s.h) { o.width = s.w; o.height = s.h; }
    const x = o.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.clearRect(0, 0, o.width, o.height);
    x.setTransform(c.getTransform());
    x.fillStyle = '#000';
    for (const p of list) x.fill(p);
    x.globalCompositeOperation = 'destination-out'; x.translate(dx, dy);
    for (const p of list) x.fill(p);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, o.width, o.height);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= alpha; c.drawImage(o, 0, 0); c.restore();
    return this;
  }
}

/** A wheel in side view. style: disc | steel | wire | five | eight | holes | six | f1 | wood */
export function wheel(P, w, spec = {}) {
  const { x, y, r } = w, style = w.style || spec.wheelStyle || 'disc';
  P.shape(circle(x, y, r), w.tyre || C.tyre);
  if (P.mask) return;
  const c = P.c, rim = w.rim ?? r * (style === 'f1' ? 0.52 : 0.64), metal = w.color || spec.wheelColor || '#d8d4c8', dark = '#2a2420';
  P.fill(ringPath(x, y, r * 0.9, r * 0.06), '#3d3531');
  if (w.wall) P.fill(ringPath(x, y, rim * 1.3, rim * 0.24), '#f4ecd8');
  if (style === 'disc') {
    P.fill(circle(x, y, rim), metal); P.fill(circle(x, y, rim * 0.74), lighten(metal, 0.4)); P.fill(circle(x, y, rim * 0.34), darken(metal, 0.28));
    P.fill(circle(x, y, rim * 0.12), lighten(metal, 0.5));
  } else if (style === 'steel') {
    P.fill(circle(x, y, rim), metal);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832; P.fill(circle(x + Math.cos(a) * rim * 0.62, y + Math.sin(a) * rim * 0.62, rim * 0.11), dark); }
    P.fill(circle(x, y, rim * 0.36), lighten(metal, 0.35));
  } else if (style === 'wire') {
    const n = w.spokes || 22;
    P.fill(circle(x, y, rim), dark); P.fill(ringPath(x, y, rim, rim * 0.11), metal);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832, b = a + (i % 2 ? 0.3 : -0.3);
      P.line([[x + Math.cos(a) * rim * 0.18, y + Math.sin(a) * rim * 0.18], [x + Math.cos(b) * rim * 0.93, y + Math.sin(b) * rim * 0.93]], metal, rim * 0.04);
    }
    P.fill(circle(x, y, rim * 0.25), metal); P.fill(circle(x, y, rim * 0.1), darken(metal, 0.45));
  } else if (style === 'five' || style === 'eight') {
    const n = style === 'five' ? 5 : 8;
    P.fill(circle(x, y, rim), dark); P.fill(ringPath(x, y, rim, rim * 0.13), metal);
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + 0.3; P.line([[x, y], [x + Math.cos(a) * rim * 0.9, y + Math.sin(a) * rim * 0.9]], metal, rim * (n === 5 ? 0.27 : 0.17), { cap: 'butt' }); }
    P.fill(circle(x, y, rim * 0.28), metal); P.fill(circle(x, y, rim * 0.1), darken(metal, 0.4));
  } else if (style === 'holes') {
    P.fill(circle(x, y, rim), metal);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832 + 0.3; P.fill(circle(x + Math.cos(a) * rim * 0.58, y + Math.sin(a) * rim * 0.58, rim * 0.2), dark); }
    P.fill(circle(x, y, rim * 0.22), darken(metal, 0.35));
  } else if (style === 'six') {
    P.fill(circle(x, y, rim), metal);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; P.fill(ellipse(x + Math.cos(a) * rim * 0.55, y + Math.sin(a) * rim * 0.55, rim * 0.27, rim * 0.15, a), dark); }
    P.fill(circle(x, y, rim * 0.24), darken(metal, 0.4));
  } else if (style === 'f1') {
    P.fill(circle(x, y, rim), metal); P.fill(circle(x, y, rim * 0.6), darken(metal, 0.35)); P.fill(circle(x, y, rim * 0.22), '#1d1a19');
  } else if (style === 'wood') {
    const wood = w.color || '#8a5a34', n = w.spokes || 12;
    P.fill(circle(x, y, rim), darken(wood, 0.45)); P.fill(ringPath(x, y, rim, rim * 0.13), '#4a3a30');
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; P.line([[x, y], [x + Math.cos(a) * rim * 0.95, y + Math.sin(a) * rim * 0.95]], wood, rim * 0.13, { cap: 'butt' }); }
    P.fill(circle(x, y, rim * 0.28), darken(wood, 0.25)); P.fill(circle(x, y, rim * 0.11), metal);
  }
  c.save();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = r * 0.025; c.beginPath(); c.arc(x, y, rim, 0, 6.2832); c.stroke();
  c.restore();
}

function prepare(spec) {
  const g = {};
  // a shell part is a point list, { pts, color } or { path, color }
  g.shell = spec.shell.map((p) => {
    if (Array.isArray(p)) return { path: [rpoly(p)], color: null };
    if (p.path) return { path: [].concat(p.path), color: p.color || null };
    return { path: [rpoly(p.pts)], color: p.color || null };
  });
  g.shellPaths = g.shell.flatMap((s) => s.path);
  g.glass = spec.glass ? [rpoly(spec.glass)] : [];
  g.pillars = (spec.pillars || []).map((b) => bar(b[0], b[1], b[2], b[3], b[4] ?? 0.05));
  g.wheels = spec.wheels || [{ x: spec.axF, y: spec.wr, r: spec.wr }, { x: spec.axR, y: spec.wr, r: spec.wr }];
  g.arches = spec.arches || g.wheels.map((w) => ({ x: w.x, y: w.y, r: w.r + (spec.archGap ?? 0.035) }));
  g.clear = spec.clear ?? 0.16;
  const xs = g.wheels.map((w) => w.x), wx0 = Math.min(...xs), wx1 = Math.max(...xs);
  const gy = spec.glass ? spec.glass.map((p) => p[1]) : [0.6];
  g.glassTop = Math.max(...gy); g.glassBottom = Math.min(...gy);
  g.glassLeft = spec.glass ? Math.min(...spec.glass.map((p) => p[0])) : 0;
  g.glassRight = spec.glass ? Math.max(...spec.glass.map((p) => p[0])) : 0;
  // the backing sheet: glass, a tab down to a strip that runs between the wheels, and the wheels
  g.back = [...g.glass];
  g.back.push(rpoly([[wx0, g.clear - 0.02, 0.01], [wx1, g.clear - 0.02, 0.01], [wx1, g.clear + 0.07, 0.01], [wx0, g.clear + 0.07, 0.01]]));
  if (spec.glass) g.back.push(rpoly([[-0.09, g.clear, 0.01], [0.09, g.clear, 0.01], [0.09, g.glassBottom + 0.08, 0.01], [-0.09, g.glassBottom + 0.08, 0.01]]));
  for (const w of g.wheels) g.back.push(circle(w.x, w.y, w.r));
  for (const p of spec.backParts || []) g.back.push(rpoly(p));
  return g;
}

function paintBody(P, spec, g) {
  const chrome = spec.chrome || C.chrome;
  for (const s of g.shell) P.shape(s.path, s.color || spec.paint);
  for (const t of spec.tones || []) P.clip(g.shellPaths, (c) => { c.fillStyle = t.color; c.fill(rpoly(t.pts)); });
  // rims of light and shade that follow the shell
  P.band(g.shellPaths, 0, -(spec.hiW ?? 0.05), spec.hi || lighten(spec.paint, 0.32), 0.95);
  P.band(g.shellPaths, 0, spec.loW ?? 0.09, spec.lo || darken(spec.paint, 0.3), 0.95);
  for (const s of spec.sheen || []) P.clip(g.shellPaths, (c) => { c.fillStyle = s.color; c.fill(rpoly(s.pts)); });
  // shut lines
  for (const l of spec.lines || []) {
    const pts = l.pts || [[l[0], l[1]], [l[2], l[3]]];
    P.line(pts, l.color || darken(spec.paint, 0.6), l.w || 0.013, { cap: 'butt', join: 'round', alpha: l.alpha ?? 0.85 });
  }
  // brightwork
  for (const t of spec.trim || []) P.line(t.pts, t.color || chrome, t.w || 0.022, { cap: t.cap || 'round', shape: !!t.shape, alpha: t.alpha ?? 1 });
  for (const b of spec.bars || []) P.stroke(bar(b[0], b[1], b[2], b[3], b[4] ?? 0.03), b.color || chrome, 0.001, { shape: true });
  for (const r of spec.plates || []) P.fill(rpoly(r.pts), r.color || chrome, r.alpha ?? 1);
  // lamps
  for (const l of spec.lamps || []) {
    P.shape(circle(l.x, l.y, l.r), l.color);
    P.fill(ringPath(l.x, l.y, l.r, l.r * 0.28), l.ring || chrome);
    if (l.ray) P.fill(circle(l.x + l.r * 0.15, l.y + l.r * 0.15, l.r * 0.5), lighten(l.color, 0.5), 0.8);
  }
  for (const h of spec.handles || []) P.fill(rpoly([[h[0], h[1], 0.008], [h[0] + h[2], h[1], 0.008], [h[0] + h[2], h[1] + 0.028, 0.008], [h[0], h[1] + 0.028, 0.008]]), chrome);
  if (spec.roundel) {
    const { x, y, r, n } = spec.roundel;
    P.fill(circle(x, y, r), '#fbf3e2'); P.fill(ringPath(x, y, r, r * 0.08), '#1a1210');
    P.text(String(n), x, y, { size: r * 1.25, weight: 700, align: 'center', baseline: 'middle', color: '#1a1210' });
  }
  if (g.glass.length) P.stroke(g.glass, spec.frame || chrome, spec.frameW || 0.024);
  for (const a of g.arches) {
    P.clip(g.shellPaths, (c) => { c.strokeStyle = spec.archLip || darken(spec.paint, 0.42); c.lineWidth = 0.05; c.beginPath(); c.arc(a.x, a.y, a.r + 0.012, 0, 6.2832); c.stroke(); });
  }
  // the cuts
  if (g.glass.length) { P.erase(g.glass); for (const b of g.pillars) P.shape(b, spec.paint); }
  for (const a of g.arches) P.erase(circle(a.x, a.y, a.r));
  if (spec.extra) spec.extra(P, 'body', g);
}

function paintBack(P, spec, g) {
  P.shape(g.back, spec.inner || '#2b2521');
  if (g.glass.length) {
    const top = g.glassTop, bot = g.glassBottom, left = g.glassLeft, right = g.glassRight, span = right - left;
    P.clip(g.glass, (c) => {
      const grad = c.createLinearGradient(0, top, 0, bot);
      grad.addColorStop(0, 'rgba(155,216,200,0.6)'); grad.addColorStop(0.5, 'rgba(155,216,200,0.08)'); grad.addColorStop(1, 'rgba(246,165,58,0.4)');
      c.fillStyle = C.glass; c.fillRect(left - 0.1, bot - 0.1, span + 0.2, top - bot + 0.2);
      c.fillStyle = grad; c.fillRect(left - 0.1, bot - 0.1, span + 0.2, top - bot + 0.2);
      c.fillStyle = 'rgba(251,243,226,0.26)';
      for (const [u, w] of [[0.2, 0.09], [0.34, 0.035], [0.66, 0.07]]) {
        const x0 = left + span * u;
        c.beginPath(); c.moveTo(x0, bot); c.lineTo(x0 + span * w, bot); c.lineTo(x0 + span * w + 0.3, top); c.lineTo(x0 + 0.3, top); c.closePath(); c.fill();
      }
      c.fillStyle = '#1f1a18';
      for (const s of spec.seats || []) { c.fill(rpoly([[s[0], s[1], 0.03], [s[0] + s[2], s[1], 0.03], [s[0] + s[2], s[1] + s[3], 0.05], [s[0], s[1] + s[3], 0.05]])); }
    });
  }
  for (const w of g.wheels) wheel(P, w, spec);
  if (spec.extra) spec.extra(P, 'back', g);
}

function lampGlows(spec, k) {
  const out = [];
  for (const l of spec.lamps || []) if (l.glow) out.push({ x: l.x * k, y: l.y * k, w: 0.7, h: 0.7, color: l.glow, opacity: 0.4 });
  return out;
}

/**
 * Build the two sheets of a car. The returned wall(layer) is a V-fold that
 * straddles the gutter; the body sheet stands a small gap in front of the
 * backing sheet.
 */
export function makeCar(spec) {
  const k = (spec.size || 3.2) / spec.L;
  const half = (spec.L * k) / 2, top = spec.H * k + 0.03;
  const bounds = { x0: -half, y0: -EXT, x1: half, y1: top };
  const g = prepare(spec);
  const layers = {};
  for (const layer of ['back', 'body']) {
    const paint = (P) => {
      const c = P.c;
      c.save(); c.scale(k, k);
      (layer === 'body' ? paintBody : paintBack)(P, spec, g);
      c.restore();
    };
    const mask = makeSurface(bounds.x0, bounds.y0, bounds.x1, bounds.y1, { ppu: 160 });
    mask.begin();
    paint(new Ink(mask, { mask: true }));
    layers[layer] = { paint, cut: tracePiece(mask.canvas, bounds, { split: true, step: 0.01, tol: 0.003 }) };
  }
  return {
    spec, k, half, height: top, layers,
    wall(layer, z = 0.05, gap = 0.06) {
      const cut = layers[layer].cut;
      return {
        // just over 90 degrees, so the sheet folds toward the reader like the walls behind it and the layers nest
        alpha: 95 * D, gamma: 90 * D, half, height: top, apexZ: layer === 'body' ? z : z - gap, ppu: 300,
        // the two sheets are coplanar while the spread is nearly shut, so they only show once it opens
        showAt: layer === 'body' ? 0.1 * Math.PI : 0.3 * Math.PI,
        outline: (side) => cut[side].outer,
        holes: [...cut.R.holes, ...cut.L.holes],
        draw: (s) => { layers[layer].paint(new Ink(s)); s.grain(0.08); },
        glows: layer === 'body' ? lampGlows(spec, k) : [],
      };
    },
  };
}
