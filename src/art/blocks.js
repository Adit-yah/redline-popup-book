// Building blocks for the scene wall. A block is a silhouette: a top edge over its span and a way to paint it.
import { C, FONT, rng, lighten, darken, mix } from './draw.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Fill the area under fn(u), u in [0, w], down to y = base. */
export function under(s, x0, w, fn, base = 0, n = 48) {
  const c = s.ctx;
  c.beginPath(); c.moveTo(x0, base);
  for (let i = 0; i <= n; i++) { const u = (w * i) / n; c.lineTo(x0 + u, fn(u)); }
  c.lineTo(x0 + w, base); c.closePath(); c.fill();
}

/** Largest type size at which str fits in maxW. */
export function fit(s, str, maxW, size, weight = 600, spacing = 0) {
  const c = s.ctx;
  c.save(); c.font = weight + ' ' + size * s.scale + 'px ' + FONT.display;
  const w = c.measureText(str).width / s.scale + spacing * str.length; c.restore();
  return w > maxW ? (size * maxW) / w : size;
}

/** A hole that crosses the crease would be cut in one panel only, so those are left out. */
export function safeHoles(list) {
  return list.filter((h) => {
    const a = h[0][0] < 0, b = h[h.length - 1][0] < 0;
    return h.every((p) => (p[0] < 0) === a) && a === b;
  });
}

export const block = (x0, x1, top, paint, extra) => Object.assign(
  { x0, x1, top: (x) => (x >= x0 && x <= x1 ? Math.max(0, top(x - x0, x1 - x0, x)) : 0), paint },
  extra,
);

// ---- a building ----
export function bld(x0, x1, h, o = {}) {
  const w = x1 - x0, cx = x0 + w / 2;
  const { fill = '#d8b98c', roof = 'flat', roofH = 0.16, roofFill, win = '#3b4a52', lit = 0, litColor = '#ffd58a', frame = '#f3e9d2',
    floors, cols, door = '#5b3b2a', big = false, shop = null, awning = null, sign = null, signColor = '#f6ecd6', timber = false, shutters = null,
    chimney = false, stacks = null, smoke = false, crowd = false, flags = 0, flagColors = ['#b8322a', '#f3ead8', '#2f6a8a', '#e0a030'], seed = 1, band = null } = o;
  const rf = roofFill || darken(fill, 0.38);
  const roofTop = (u) => {
    const a = Math.abs(u - w / 2) / (w / 2);
    switch (roof) {
      case 'gable': return h + roofH * (1 - a);
      case 'hip': return h + roofH * Math.min(1, (1 - a) * 1.8);
      case 'mansard': return h + roofH * Math.min(1, ((1 - a) * (w / 2)) / 0.09);
      case 'shed': return h + roofH * (1 - u / w);
      case 'step': return h + (roofH * (Math.min(3, Math.floor((1 - a) * 4)) + 1)) / 4;
      case 'saw': { const t = w / Math.max(1, Math.round(w / 0.36)), k = (((u % t) + t) % t) / t; return h + roofH * (1 - k); }
      case 'arch': return h + roofH * Math.sqrt(Math.max(0, 1 - a * a));
      case 'none': return h;
      default: return h + 0.035;
    }
  };
  const flagU = (i) => (w * (i + 0.5)) / flags;
  const top = (u) => {
    let t = roofTop(u);
    if (chimney && Math.abs(u - w * 0.72) < 0.04) t = Math.max(t, h + roofH * 0.8 + 0.08);
    if (stacks) for (const [su, sw, sh] of stacks) {
      if (u >= su && u <= su + sw) t = Math.max(t, sh);
      if (smoke) for (const [dx, dy, rr] of [[0.03, 0.06, sw * 0.9], [0.13, 0.2, sw * 1.15], [0.27, 0.3, sw * 1.3]]) {
        const d = u - (su + sw / 2 + dx);
        if (Math.abs(d) < rr) t = Math.max(t, sh + dy + Math.sqrt(rr * rr - d * d));
      }
    }
    if (flags) for (let i = 0; i < flags; i++) {
      const d = u - flagU(i);
      if (d >= -0.012 && d <= 0.012) t = Math.max(t, roofTop(u) + 0.24);
      else if (d > 0.012 && d < 0.14) t = Math.max(t, roofTop(u) + 0.24 - d * 0.62);
    }
    return t;
  };
  const holes = [];
  if (flags && roof === 'flat') for (let i = 0; i < flags; i++) {
    const pu = x0 + flagU(i);
    holes.push([[pu + 0.035, h + 0.05], [pu + 0.125, h + 0.05], [pu + 0.035, h + 0.13]]);
  }
  const paint = (s) => {
    const c = s.ctx, r = rng(seed);
    c.fillStyle = fill; s.rect(x0, 0, w, h + 0.04);
    c.fillStyle = 'rgba(255,255,255,0.07)'; s.rect(x0, h * 0.55, w, h * 0.45 + 0.04);
    if (roof !== 'none') {
      c.fillStyle = rf; under(s, x0, w, roofTop, h - 0.004, 64);
      if (roof === 'saw') {
        const n = Math.max(1, Math.round(w / 0.36)), t = w / n;
        c.fillStyle = lighten(win, 0.25);
        for (let i = 0; i < n; i++) s.rect(x0 + i * t + 0.004, h + 0.02, 0.03, roofH - 0.03);
      }
      if (roof === 'arch') {
        c.strokeStyle = darken(rf, 0.25); c.lineWidth = 0.012;
        for (let i = 1; i < 6; i++) { const u = (w * i) / 6; c.beginPath(); c.moveTo(x0 + u, h); c.lineTo(x0 + u, roofTop(u) - 0.01); c.stroke(); }
      }
      c.fillStyle = darken(rf, 0.28); s.rect(x0, h - 0.014, w, 0.024);
    }
    if (band) { c.fillStyle = band; s.rect(x0, h - 0.06, w, 0.03); }
    if (chimney) {
      c.fillStyle = darken(fill, 0.3); s.rect(x0 + w * 0.72 - 0.04, h, 0.08, roofH * 0.8 + 0.08);
      c.fillStyle = darken(fill, 0.5); s.rect(x0 + w * 0.72 - 0.04, h + roofH * 0.8 + 0.055, 0.08, 0.025);
    }
    if (stacks) for (const [su, sw, sh] of stacks) {
      c.fillStyle = darken(fill, 0.12); s.rect(x0 + su, h, sw, sh - h);
      c.fillStyle = 'rgba(0,0,0,0.14)'; s.rect(x0 + su + sw * 0.62, h, sw * 0.38, sh - h);
      c.fillStyle = darken(fill, 0.42); s.rect(x0 + su, sh - 0.05, sw, 0.03);
      if (smoke) {
        c.fillStyle = 'rgba(246,238,224,0.94)';
        for (const [dx, dy, rr] of [[0.03, 0.06, sw * 0.9], [0.13, 0.2, sw * 1.15], [0.27, 0.3, sw * 1.3]]) { c.beginPath(); c.arc(x0 + su + sw / 2 + dx, sh + dy, rr, 0, TAU); c.fill(); }
      }
    }
    const yb = shop ? 0.3 : big ? 0.36 : door ? 0.2 : 0.1, yt = h - (sign ? 0.21 : 0.05);
    const fl = floors ?? Math.max(1, Math.round((yt - yb) / 0.26));
    const cl = cols ?? Math.max(1, Math.round((w - 0.12) / 0.2));
    const gx = (w - 0.12) / cl, gy = (yt - yb) / fl, ww = Math.min(0.11, gx * 0.5), wh = Math.min(0.15, gy * 0.58);
    if (timber && gy > 0.08) {
      const beam = darken(fill, 0.62);
      c.fillStyle = beam;
      for (let j = 0; j <= fl; j++) s.rect(x0, yb + j * gy - 0.012, w, 0.024);
      for (let i = 0; i <= cl; i++) s.rect(x0 + 0.06 + i * gx - 0.012, yb - 0.02, 0.024, yt - yb + 0.04);
      c.strokeStyle = beam; c.lineWidth = 0.022;
      for (let i = 0; i < cl; i++) {
        const bx = x0 + 0.06 + i * gx;
        c.beginPath(); c.moveTo(bx + 0.012, yb + (fl - 1) * gy); c.lineTo(bx + gx * 0.5, yt - 0.012); c.lineTo(bx + gx - 0.012, yb + (fl - 1) * gy); c.stroke();
      }
    }
    if (crowd) {
      const pal = ['#b8322a', '#e0a030', '#2f6a8a', '#f3ead8', '#3a5a4a', '#8a4a8a', '#d97a5a'];
      for (let j = 0; j < fl; j++) {
        const yy = yb + gy * (j + 0.42);
        c.fillStyle = darken(fill, 0.25); s.rect(x0, yy - 0.035, w, 0.014);
        for (let xx = x0 + 0.05; xx < x1 - 0.04; xx += 0.062) {
          c.fillStyle = r() < lit ? litColor : pal[Math.floor(r() * pal.length)];
          c.beginPath(); c.arc(xx + (r() - 0.5) * 0.02, yy, 0.021, 0, TAU); c.fill();
        }
      }
    } else if (gy > 0.08) {
      for (let j = 0; j < fl; j++) for (let i = 0; i < cl; i++) {
        const wx = x0 + 0.06 + gx * (i + 0.5) - ww / 2, wy = yb + gy * (j + 0.5) - wh / 2, on = r() < lit;
        if (on) { c.save(); c.shadowColor = litColor; c.shadowBlur = 0.06 * s.scale; c.fillStyle = litColor; s.rect(wx, wy, ww, wh); c.restore(); }
        else { c.fillStyle = win; s.rect(wx, wy, ww, wh); c.fillStyle = 'rgba(255,255,255,0.13)'; s.rect(wx, wy + wh * 0.6, ww, wh * 0.4); }
        c.fillStyle = frame;
        s.rect(wx - 0.01, wy - 0.01, ww + 0.02, 0.01); s.rect(wx - 0.01, wy + wh, ww + 0.02, 0.012);
        s.rect(wx - 0.01, wy, 0.01, wh); s.rect(wx + ww, wy, 0.01, wh);
        s.rect(wx + ww / 2 - 0.004, wy, 0.008, wh); s.rect(wx, wy + wh * 0.5 - 0.004, ww, 0.008);
        if (shutters) { c.fillStyle = shutters; s.rect(wx - 0.036, wy - 0.004, 0.024, wh + 0.008); s.rect(wx + ww + 0.012, wy - 0.004, 0.024, wh + 0.008); }
      }
    }
    if (big) {
      const dw = Math.min(w * 0.56, 0.6), dx = cx - dw / 2;
      c.fillStyle = door; s.rect(dx, 0, dw, 0.26); c.beginPath(); c.arc(cx, 0.26, dw / 2, 0, Math.PI); c.fill();
      c.strokeStyle = lighten(door, 0.25); c.lineWidth = 0.012;
      c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, 0.26 + dw / 2); c.stroke();
    } else if (shop) {
      c.fillStyle = shop; s.rect(x0, 0, w, 0.26);
      c.fillStyle = lit > 0.5 ? litColor : win; s.rect(x0 + 0.05, 0.05, w * 0.58, 0.15);
      c.fillStyle = lighten(shop, 0.2); s.rect(x0 + 0.05 + w * 0.29 - 0.006, 0.05, 0.012, 0.15);
      const dw = Math.min(0.13, w * 0.25);
      c.fillStyle = door; s.rect(x1 - 0.06 - dw, 0, dw, 0.2);
      if (awning) {
        const n = Math.max(3, Math.round(w / 0.09)), t = w / n;
        for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#f3ead8' : awning; s.rect(x0 + i * t, 0.235, t, 0.07); }
      }
    } else if (door) {
      const dw = Math.min(0.11, w * 0.3), dx = cx - dw / 2;
      c.fillStyle = door; s.rect(dx, 0, dw, 0.12); c.beginPath(); c.arc(cx, 0.12, dw / 2, 0, Math.PI); c.fill();
      c.fillStyle = '#e0c070'; c.beginPath(); c.arc(dx + dw - 0.02, 0.07, 0.008, 0, TAU); c.fill();
    }
    if (sign) {
      c.fillStyle = darken(fill, 0.6); s.rect(x0 + 0.035, h - 0.175, w - 0.07, 0.135);
      const size = fit(s, sign, w - 0.14, 0.09, 600, 0.012);
      s.text(sign, cx, h - 0.108, { size, weight: 600, align: 'center', baseline: 'middle', color: signColor, spacing: 0.012 });
    }
    if (flags) for (let i = 0; i < flags; i++) {
      const pu = x0 + flagU(i), py = h + 0.035;
      c.fillStyle = '#3a3532'; s.rect(pu - 0.01, py, 0.02, 0.24);
      c.fillStyle = flagColors[i % flagColors.length];
      c.beginPath(); c.moveTo(pu + 0.01, py + 0.24); c.lineTo(pu + 0.14, py + 0.153); c.lineTo(pu + 0.01, py + 0.115); c.closePath(); c.fill();
    }
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}

// ---- a tower: church spire, clock tower, lighthouse, pagoda ----
export function tower(x, w, h, o = {}) {
  const { fill = '#cdb08a', roof = 'spire', roofH = 0.5, roofFill, clock = false, belfry = true, stripes = null, tiers = 0, taper = 0, lantern = false, win = '#3b4a52', lit = 0, seed = 3 } = o;
  const x0 = x - w / 2, x1 = x + w / 2, cx = x, rf = roofFill || darken(fill, 0.4);
  const pagoda = (a) => {
    let t = 0;
    for (const [rw, rh] of [[0.86, 0.46], [0.7, 0.74], [0.52, 0.96]]) if (a <= rw) t = Math.max(t, h * (rh + 0.05 * (a / rw) * (a / rw)));
    if (a <= 0.62) t = Math.max(t, h * 0.7);
    if (a <= 0.44) t = Math.max(t, h * 0.93);
    if (a <= 0.25) t = Math.max(t, h * 0.99);
    if (a <= 0.05) t = Math.max(t, h * 1.22);
    return t;
  };
  const roofAt = (u) => {
    const d = Math.min(u, w - u), a = Math.abs(u - w / 2) / (w / 2);
    if (roof === 'spire') return h + roofH * (1 - a);
    if (roof === 'dome') return h + roofH * Math.sqrt(Math.max(0, 1 - a * a));
    if (roof === 'cap') return h + roofH * Math.min(1, d / (0.3 * w));
    return h + 0.035;
  };
  const top = (u) => {
    const d = Math.min(u, w - u), a = Math.abs(u - w / 2) / (w / 2);
    let t = taper ? h * Math.min(1, d / (taper * w)) : h;
    if (tiers) t = pagoda(a);
    else if (roof === 'crown') t = Math.max(t, h + (Math.floor(u / 0.05) % 2 ? 0.045 : 0));
    else if (roof !== 'none') t = Math.max(t, roofAt(u));
    if (lantern) { const la = Math.abs(u - w / 2) / (w * 0.2); if (la < 1) t = Math.max(t, h + 0.11 + 0.1 * (1 - la)); }
    return t;
  };
  const holes = [];
  if (tiers) {
    const hw = w / 2;
    for (const [a0, a1, y0, y1] of [[0.68, 0.82, 0.05, 0.36], [0.48, 0.66, 0.52, 0.66], [0.29, 0.48, 0.79, 0.88]]) {
      for (const sg of [-1, 1]) {
        const xa = cx + sg * a0 * hw, xb = cx + sg * a1 * hw;
        holes.push([[xa, y0 * h], [xb, y0 * h], [xb, y1 * h], [xa, y1 * h]]);
      }
    }
  }
  const paint = (s) => {
    const c = s.ctx, r = rng(seed);
    if (tiers) {
      c.fillStyle = rf; under(s, x0, w, top, 0, 60);
      const body = (a, y0, y1) => s.rect(cx - (a * w) / 2, y0 * h, a * w, (y1 - y0) * h);
      c.fillStyle = fill; body(0.66, 0, 0.4); body(0.48, 0.5, 0.68); body(0.3, 0.78, 0.9);
      c.fillStyle = darken(fill, 0.3); body(0.66, 0.1, 0.13); body(0.48, 0.56, 0.585); body(0.3, 0.82, 0.84);
      c.fillStyle = '#f6e6b0'; s.rect(cx - 0.03, 0.2 * h, 0.06, 0.06 * h); s.rect(cx - 0.025, 0.6 * h, 0.05, 0.045 * h); s.rect(cx - 0.02, 0.845 * h, 0.04, 0.03 * h);
      return;
    }
    c.fillStyle = fill;
    if (taper) { c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.lineTo(x1 - taper * w, h); c.lineTo(x0 + taper * w, h); c.closePath(); c.fill(); }
    else s.rect(x0, 0, w, h + 0.04);
    if (stripes) {
      for (let yy = 0.05, i = 0; yy < h; yy += 0.2, i++) {
        if (i % 2) continue;
        const t0 = taper * w * (yy / h), t1 = taper * w * Math.min(1, (yy + 0.2) / h), y1 = Math.min(h, yy + 0.2);
        c.fillStyle = stripes; c.beginPath(); c.moveTo(x0 + t0, yy); c.lineTo(x1 - t0, yy); c.lineTo(x1 - t1, y1); c.lineTo(x0 + t1, y1); c.closePath(); c.fill();
      }
    }
    c.fillStyle = 'rgba(255,255,255,0.08)'; s.rect(x0, h * 0.5, w * 0.45, h * 0.5);
    if (belfry) {
      const n = w > 0.3 ? 2 : 1, bw = (w * 0.5) / n;
      for (let i = 0; i < n; i++) {
        const bx = x0 + w * 0.25 + bw * (i + 0.5);
        c.fillStyle = r() < lit ? '#ffd58a' : win;
        s.rect(bx - bw * 0.3, h - 0.2, bw * 0.6, 0.11); c.beginPath(); c.arc(bx, h - 0.2, bw * 0.3, 0, Math.PI); c.fill();
      }
    }
    if (clock) {
      const cy = h - 0.36, cr = Math.min(w * 0.3, 0.09);
      c.fillStyle = '#f6eedc'; c.beginPath(); c.arc(cx, cy, cr, 0, TAU); c.fill();
      c.strokeStyle = '#3a3532'; c.lineWidth = 0.012; c.stroke();
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + cr * 0.7); c.moveTo(cx, cy); c.lineTo(cx + cr * 0.45, cy); c.stroke();
    }
    if (roof !== 'none' && roof !== 'crown') {
      c.fillStyle = rf; under(s, x0, w, roofAt, h - 0.004, 40);
      c.fillStyle = darken(rf, 0.25); s.rect(x0, h - 0.012, w, 0.02);
    }
    if (lantern) {
      const lw = w * 0.4;
      c.fillStyle = '#ffe9a8'; s.rect(cx - lw / 2, h, lw, 0.09);
      c.fillStyle = '#3a3532'; s.rect(cx - lw / 2, h, 0.012, 0.09); s.rect(cx + lw / 2 - 0.012, h, 0.012, 0.09);
      c.fillStyle = rf; c.beginPath(); c.moveTo(cx - lw / 2, h + 0.09); c.lineTo(cx + lw / 2, h + 0.09); c.lineTo(cx, h + 0.21); c.closePath(); c.fill();
    }
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}

// ---- a low wall, hedge, fence or strip of water ----
export function wall(x0, x1, h, o = {}) {
  const { kind = 'stone', fill = '#a39480', cap = null, seed = 1 } = o;
  const w = x1 - x0, r = rng(seed);
  const post = Math.max(2, Math.round(w / 0.18)), pt = w / post;
  const top = (u) => {
    if (kind === 'hedge') return h + 0.02 + 0.025 * Math.sin(u * 23) * Math.sin(u * 7.3);
    if (kind === 'fence') return ((u % pt) + pt) % pt < 0.05 ? h + 0.05 : h - 0.06;
    if (kind === 'water') return h + 0.01 * Math.sin(u * 7);
    return h + (kind === 'stone' ? 0.012 * Math.sin(u * 29) * Math.sin(u * 5.1) : 0);
  };
  const holes = [];
  if (kind === 'fence') for (let i = 0; i < post; i++) {
    const a = x0 + i * pt + 0.05, b = x0 + (i + 1) * pt;
    holes.push([[a, 0.03], [b, 0.03], [b, h - 0.24], [a, h - 0.24]], [[a, h - 0.205], [b, h - 0.205], [b, h - 0.1], [a, h - 0.1]]);
  }
  const paint = (s) => {
    const c = s.ctx;
    if (kind === 'water') {
      c.fillStyle = s.vgrad(0, h, [[0, darken(fill, 0.18)], [1, lighten(fill, 0.18)]]); s.rect(x0, -0.04, w, h + 0.05);
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.008;
      for (let i = 0; i < w * 9; i++) {
        const xx = x0 + r() * w, yy = 0.03 + r() * (h - 0.05), ll = 0.05 + r() * 0.1;
        c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + ll / 2, yy - 0.012, xx + ll, yy); c.stroke();
      }
      return;
    }
    if (kind === 'hedge') {
      c.fillStyle = fill; under(s, x0, w, top, -0.04, 80);
      for (let i = 0; i < w * 60; i++) {
        c.fillStyle = r() < 0.5 ? lighten(fill, 0.18) : darken(fill, 0.18);
        c.beginPath(); c.arc(x0 + r() * w, r() * h, 0.012 + r() * 0.012, 0, TAU); c.fill();
      }
      return;
    }
    if (kind === 'fence') {
      c.fillStyle = fill; s.rect(x0, h - 0.1, w, 0.035); s.rect(x0, h - 0.24, w, 0.035);
      c.fillStyle = darken(fill, 0.15);
      for (let i = 0; i < post; i++) s.rect(x0 + i * pt, 0, 0.05, h + 0.05);
      return;
    }
    c.fillStyle = fill; under(s, x0, w, top, -0.04, 80);
    for (let yy = 0, j = 0; yy < h; yy += 0.075, j++) {
      for (let xx = x0 - (j % 2) * 0.07; xx < x1; xx += 0.14) {
        c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
        s.rect(xx + 0.006, yy + 0.006, 0.128, 0.063);
      }
    }
    if (cap) { c.fillStyle = cap; under(s, x0, w, (u) => top(u) + 0.001, h - 0.03, 80); }
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}

// ---- a rolling hill ----
export function hill(x0, x1, h, o = {}) {
  const { fill = '#7f9a5a', amp = 0.1, freq = 2.4, seed = 1, taper = 0, tone = null, toneW = 0.06, jag = 0, dots = null } = o;
  const w = x1 - x0, r = rng(seed), p1 = r() * TAU, p2 = r() * TAU;
  const wave = (u) => h + amp * (0.6 * Math.sin(u * freq + p1) + 0.4 * Math.sin(u * freq * 2.3 + p2)) + (jag ? jag * Math.sin(u * 19 + p1) * Math.sin(u * 7.7 + p2) : 0);
  const top = (u) => {
    const e = Math.min(u, w - u), t = taper ? clamp(e / taper, 0, 1) : 1;
    return Math.max(0.03, wave(u) * (0.3 + 0.7 * t * t * (3 - 2 * t)));
  };
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill; under(s, x0, w, top, -0.04, 120);
    if (tone) {
      c.save(); c.beginPath(); c.moveTo(x0, -0.04);
      for (let i = 0; i <= 120; i++) { const u = (w * i) / 120; c.lineTo(x0 + u, top(u)); }
      c.lineTo(x1, -0.04); c.closePath(); c.clip();
      c.strokeStyle = tone; c.lineWidth = toneW * 2; c.beginPath();
      for (let i = 0; i <= 120; i++) { const u = (w * i) / 120; c.lineTo(x0 + u, top(u)); }
      c.stroke(); c.restore();
    }
    if (dots) {
      c.fillStyle = dots.color;
      for (let i = 0; i < w * (dots.n || 30); i++) {
        const u = r() * w;
        c.globalAlpha = 0.35 + r() * 0.5; c.beginPath(); c.arc(x0 + u, r() * top(u) * 0.95, 0.008 + r() * 0.01, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
  };
  return block(x0, x1, top, paint);
}

// ---- a mountain range, or mesas with flat tops ----
export function mount(x0, x1, h, o = {}) {
  const { fill = '#7d8fa0', snow = '#f4efe6', snowLine = 0.6, n = 3, seed = 2, jag = 0.02, mesa = false, taper = 0, shade = null } = o;
  const w = x1 - x0, r = rng(seed), peaks = [];
  for (let i = 0; i < n; i++) peaks.push({ u: w * (0.12 + (0.76 * (i + r() * 0.5)) / n), h: h * (0.62 + 0.38 * r()), s: (0.45 + r() * 0.35) * (w / n) });
  const raw = (u) => {
    let t = 0;
    for (const p of peaks) {
      const d = Math.abs(u - p.u) / p.s, v = mesa ? p.h * Math.min(1, (1 - d) * 2.4) : p.h * (1 - d);
      if (v > t) t = v;
    }
    return t;
  };
  const top = (u) => {
    const e = Math.min(u, w - u), t = taper ? clamp(e / taper, 0, 1) : 1;
    return Math.max(0.03, (raw(u) + jag * Math.sin(u * 37) * Math.sin(u * 13.7)) * (0.2 + 0.8 * t * t * (3 - 2 * t)));
  };
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill; under(s, x0, w, top, -0.04, 160);
    if (shade) {
      c.fillStyle = shade; c.globalAlpha = 0.45;
      for (const p of peaks) {
        c.beginPath(); c.moveTo(x0 + p.u, top(p.u)); c.lineTo(x0 + p.u + p.s * 0.55, top(p.u + p.s * 0.55)); c.lineTo(x0 + p.u + p.s * 0.2, 0); c.lineTo(x0 + p.u, 0); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
    }
    if (snow) {
      c.save(); c.beginPath(); c.moveTo(x0, -0.04);
      for (let i = 0; i <= 160; i++) { const u = (w * i) / 160; c.lineTo(x0 + u, top(u)); }
      c.lineTo(x1, -0.04); c.closePath(); c.clip();
      c.fillStyle = snow; c.beginPath(); c.moveTo(x0, h + 0.1);
      for (let xx = x0, i = 0; xx <= x1 + 0.08; xx += 0.075, i++) c.lineTo(xx, h * snowLine + (i % 2 ? 0.07 : -0.05));
      c.lineTo(x1 + 0.1, h + 0.1); c.closePath(); c.fill(); c.restore();
    }
  };
  return block(x0, x1, top, paint);
}

// ---- a row of trees, on the ground or on another block ----
const TREE = {
  round: (d, H) => { const R = 0.3 * H; return d < 0.03 ? 0.62 * H : d < R ? 0.62 * H + R * Math.sqrt(1 - (d / R) * (d / R)) : 0; },
  pine: (d, H) => { const k = 1 - d / (0.27 * H); return d < 0.03 ? 0.22 * H : k > 0 ? ((H * Math.ceil(k * 3.999)) / 4) * (0.9 + 0.1 * k) : 0; },
  poplar: (d, H) => { const R = 0.115 * H; return d < 0.024 ? 0.5 * H : d < R ? 0.48 * H + 0.52 * H * Math.sqrt(1 - (d / R) * (d / R)) : 0; },
  cypress: (d, H) => { const R = 0.085 * H; return d < 0.022 ? 0.5 * H : d < R ? 0.48 * H + 0.52 * H * Math.sqrt(1 - (d / R) * (d / R)) : 0; },
  umbrella: (d, H) => { const R = 0.36 * H; return d < 0.028 ? 0.72 * H : d < R ? 0.7 * H + 0.3 * H * Math.sqrt(1 - (d / R) * (d / R)) : 0; },
  palm: (d, H) => { const R = 0.3 * H; return d < 0.026 ? 0.9 * H : d < R ? H * (1 - 0.22 * (d / R) * (d / R)) : 0; },
  cactus: (d, H) => { const a = Math.abs(d); return a < 0.07 * H ? H : a < 0.2 * H ? (d < 0 ? 0.62 : 0.48) * H : 0; },
};

export function trees(x0, x1, o = {}) {
  const { kind = 'round', n = 5, h = 0.5, base = 0, fill = '#4f7a45', trunk = '#5a4030', seed = 1, vary = 0.22, light = null } = o;
  const w = x1 - x0, r = rng(seed), list = [], shape = TREE[kind] || TREE.round;
  for (let i = 0; i < n; i++) list.push({ u: (w * (i + 0.5 + (r() - 0.5) * 0.6)) / n, H: h * (1 - vary + 2 * vary * r()) });
  const baseAt = typeof base === 'function' ? base : () => base;
  const top = (u, ww, x) => {
    const b = baseAt(x);
    let t = b;
    for (const t2 of list) { const v = shape(u - t2.u, t2.H); if (v > 0) t = Math.max(t, b + v); }
    return t;
  };
  const holes = [];
  if (kind === 'cactus') for (const t2 of list) {
    const x = x0 + t2.u, b = baseAt(x), H = t2.H;
    holes.push(
      [[x - 0.185 * H, b + 0.03], [x - 0.085 * H, b + 0.03], [x - 0.085 * H, b + 0.3 * H], [x - 0.185 * H, b + 0.3 * H]],
      [[x + 0.085 * H, b + 0.03], [x + 0.185 * H, b + 0.03], [x + 0.185 * H, b + 0.18 * H], [x + 0.085 * H, b + 0.18 * H]],
    );
  }
  const paint = (s) => {
    const c = s.ctx, hi = light || lighten(fill, 0.2), lo = darken(fill, 0.22);
    c.fillStyle = fill; under(s, x0, w, (u) => top(u, w, x0 + u), -0.04, Math.max(80, Math.round(w * 110)));
    for (const t2 of list) {
      const x = x0 + t2.u, b = baseAt(x), H = t2.H;
      if (kind === 'pine') {
        c.fillStyle = trunk; s.rect(x - 0.03, b, 0.06, 0.24 * H);
        c.fillStyle = hi;
        for (let j = 0; j < 4; j++) {
          const d0 = 0.27 * H * (1 - j / 4), d1 = 0.27 * H * (1 - (j + 1) / 4) * 0.62, y0 = b + H * (j / 4) * 0.86, y1 = b + ((H * (j + 1)) / 4) * (0.9 + 0.025 * j);
          c.beginPath(); c.moveTo(x - d0, y0); c.lineTo(x - d1 * 0.2, y0); c.lineTo(x - d1 * 0.2, y1); c.lineTo(x - d1, y1); c.closePath(); c.fill();
        }
      } else if (kind === 'cactus') {
        c.fillStyle = hi; s.rect(x - 0.045 * H, b + 0.03, 0.022 * H, H - 0.08);
        c.fillStyle = lo; s.rect(x + 0.02 * H, b + 0.03, 0.025 * H, H - 0.08);
      } else if (kind === 'palm') {
        c.fillStyle = trunk; s.rect(x - 0.026, b, 0.052, 0.9 * H);
        c.fillStyle = lo;
        for (let i = 0; i < 9; i++) s.rect(x - 0.026, b + (i * 0.1 + 0.03) * H, 0.052, 0.012);
        c.strokeStyle = lo; c.lineWidth = 0.01;
        for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x, b + 0.96 * H); c.quadraticCurveTo(x + i * 0.07 * H, b + 1.0 * H, x + i * 0.095 * H, b + (0.96 - 0.05 * Math.abs(i)) * H); c.stroke(); }
      } else {
        const tr = kind === 'poplar' || kind === 'cypress' ? 0.5 : kind === 'umbrella' ? 0.72 : 0.62;
        c.fillStyle = trunk; s.rect(x - 0.026, b, 0.052, tr * H);
        c.fillStyle = hi;
        if (kind === 'poplar' || kind === 'cypress') s.rect(x - (kind === 'cypress' ? 0.05 : 0.07) * H, b + 0.56 * H, 0.03 * H, 0.34 * H);
        else if (kind === 'umbrella') { c.beginPath(); c.ellipse(x - 0.1 * H, b + 0.88 * H, 0.2 * H, 0.07 * H, -0.2, 0, TAU); c.fill(); }
        else { c.beginPath(); c.arc(x - 0.1 * H, b + 0.76 * H, 0.12 * H, 0, TAU); c.fill(); c.fillStyle = lo; c.beginPath(); c.arc(x + 0.1 * H, b + 0.52 * H, 0.1 * H, 0, TAU); c.fill(); }
      }
    }
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}
