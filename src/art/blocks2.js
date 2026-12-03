// More building blocks: bridges, castles, skylines and landmarks.
import { rng, lighten, darken } from './draw.js';
import { bld, under, safeHoles, block } from './blocks.js';

const TAU = Math.PI * 2;

// ---- a bridge: stone arches, or a suspension span ----
export function bridge(x0, x1, h, o = {}) {
  const { fill = '#b7a48b', arches = 4, deck = 0.1, rail = 0.07, water = 0.14, waterFill = '#6a9aa8', kind = 'arch', towerH = 0.55, cable = '#8a4a3a', seed = 5 } = o;
  const w = x1 - x0, span = w / arches, u1 = w * 0.27, u2 = w * 0.73, r = rng(seed);
  const cableY = (u) => {
    if (u < u1) return h + rail + (towerH - rail) * Math.pow(u / u1, 1.5);
    if (u > u2) return h + rail + (towerH - rail) * Math.pow((w - u) / (w - u2), 1.5);
    const t = (u - u1) / (u2 - u1);
    return h + 0.07 + (towerH - 0.07) * (2 * t - 1) * (2 * t - 1);
  };
  const top = (u) => {
    if (kind !== 'suspension') return h + rail;
    if (Math.abs(u - u1) < 0.045 || Math.abs(u - u2) < 0.045) return h + towerH + 0.06;
    return Math.max(h + rail, cableY(u) + 0.015);
  };
  const holes = [];
  if (kind === 'suspension') {
    const mid = w / 2;
    const seg = (ua, ub, y0, fn) => {
      const pts = [[x0 + ua, y0], [x0 + ub, y0]], n = 14;
      for (let i = n; i >= 0; i--) { const u = ua + ((ub - ua) * i) / n; pts.push([x0 + u, Math.max(y0 + 0.015, fn(u))]); }
      return pts;
    };
    for (const [ua, ub] of [[u1 + 0.07, mid - 0.02], [mid + 0.02, u2 - 0.07], [0.07, u1 - 0.07], [u2 + 0.07, w - 0.07]]) holes.push(seg(ua, ub, h + 0.02, (u) => cableY(u) - 0.02));
    for (const [ua, ub] of [[u1 + 0.07, mid - 0.04], [mid + 0.04, u2 - 0.07]]) holes.push([[x0 + ua, water + 0.03], [x0 + ub, water + 0.03], [x0 + ub, h - 0.07], [x0 + ua, h - 0.07]]);
  } else {
    for (let i = 0; i < arches; i++) {
      const cu = x0 + (i + 0.5) * span, a = span * 0.36, ys = h - deck - a * 0.7, b = water + 0.03, pts = [[cu - a, b], [cu + a, b]];
      for (let k = 0; k <= 14; k++) { const th = (Math.PI * k) / 14; pts.push([cu + a * Math.cos(th), ys + a * 0.7 * Math.sin(th)]); }
      holes.push(pts);
    }
  }
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill; under(s, x0, w, top, -0.04, 120);
    c.fillStyle = waterFill; s.rect(x0, -0.04, w, water + 0.07);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.008;
    for (let i = 0; i < w * 8; i++) {
      const xx = x0 + r() * w, yy = 0.02 + r() * (water - 0.04), ll = 0.05 + r() * 0.08;
      c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + ll, yy); c.stroke();
    }
    if (kind === 'suspension') {
      c.fillStyle = cable;
      for (const u of [u1, u2]) {
        s.rect(x0 + u - 0.045, 0, 0.09, h + towerH + 0.06);
        c.fillStyle = darken(cable, 0.3); s.rect(x0 + u - 0.045, h + towerH + 0.02, 0.09, 0.03); c.fillStyle = cable;
      }
      c.strokeStyle = cable; c.lineWidth = 0.028; c.beginPath();
      for (let i = 0; i <= 80; i++) { const u = (w * i) / 80; c.lineTo(x0 + u, cableY(u)); }
      c.stroke();
      c.lineWidth = 0.008;
      for (let u = 0.1; u < w; u += 0.11) {
        if (Math.abs(u - u1) < 0.06 || Math.abs(u - u2) < 0.06) continue;
        c.beginPath(); c.moveTo(x0 + u, h + rail); c.lineTo(x0 + u, cableY(u)); c.stroke();
      }
      c.fillStyle = darken(fill, 0.25); s.rect(x0, h - 0.03, w, 0.05);
    } else {
      c.strokeStyle = darken(fill, 0.3); c.lineWidth = 0.022;
      for (let i = 0; i < arches; i++) {
        const cu = x0 + (i + 0.5) * span, a = span * 0.36, ys = h - deck - a * 0.7;
        c.beginPath(); c.moveTo(cu - a, water + 0.03); c.lineTo(cu - a, ys); c.ellipse(cu, ys, a, a * 0.7, 0, Math.PI, 0, true); c.lineTo(cu + a, water + 0.03); c.stroke();
      }
      c.fillStyle = darken(fill, 0.2); s.rect(x0, h - 0.025, w, 0.035); s.rect(x0, h + rail - 0.022, w, 0.022);
    }
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}

// ---- a castle, whole or in ruins ----
export function castle(x, w, h, o = {}) {
  const { fill = '#9c9188', seed = 1, ruin = false, win = '#3a3532' } = o;
  const x0 = x - w / 2, x1 = x + w / 2, r = rng(seed);
  const parts = ruin ? [[0.1, 0.1, 0.5], [0.42, 0.16, 0.86], [0.86, 0.11, 0.4]] : [[0.1, 0.1, 0.62], [0.5, 0.19, 1], [0.9, 0.1, 0.7]];
  const jag = [0.1, 0.02, 0.14, 0.05, 0.2, 0.03, 0.12, 0.06, 0.16, 0.01, 0.09, 0.15];
  const cren = (u) => (ruin ? jag[Math.floor(u / 0.07) % jag.length] : Math.floor(u / 0.05) % 2 ? 0.04 : 0);
  const top = (u) => {
    const t = u / w;
    let v = 0;
    for (const [c, hw, hf] of parts) if (Math.abs(t - c) <= hw) v = Math.max(v, h * hf + cren(u));
    if (t > parts[0][0] && t < parts[2][0]) v = Math.max(v, h * 0.4 + cren(u));
    return v;
  };
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill; under(s, x0, w, top, -0.04, Math.round(w * 140));
    c.fillStyle = 'rgba(0,0,0,0.1)';
    for (let i = 0; i < 40; i++) s.rect(x0 + r() * w, r() * h * 0.9, 0.06 + r() * 0.08, 0.022);
    c.fillStyle = 'rgba(255,255,255,0.08)'; s.rect(x0, 0, w * 0.3, h);
    c.fillStyle = win;
    for (const [c2, hw, hf] of parts) for (let i = 0; i < 2; i++) s.rect(x0 + (c2 + (i - 0.5) * hw * 0.8) * w - 0.012, h * hf * (0.55 + 0.2 * i), 0.024, 0.07);
    c.fillStyle = darken(fill, 0.5); s.rect(x - 0.05, 0, 0.1, 0.12); c.beginPath(); c.arc(x, 0.12, 0.05, 0, Math.PI); c.fill();
  };
  return block(x0, x1, top, paint);
}

// ---- a city skyline with lit windows ----
export function skyline(x0, x1, h, o = {}) {
  const { n = 10, seed = 1, lit = 0.4, litColor = '#ffd58a', win = '#26233a', min = 0.4, fills = ['#3a3558', '#463f66', '#2f2b4a', '#514a70'] } = o;
  const w = x1 - x0, r = rng(seed), list = [];
  let u = 0;
  while (u < w - 0.05) {
    const bw = Math.min(w - u, 0.28 + r() * 0.3), k = r();
    list.push({ u, w: bw, h: h * (min + (1 - min) * Math.pow(r(), 1.3)), f: fills[Math.floor(r() * fills.length)], top: k < 0.3 ? 'step' : k < 0.6 ? 'antenna' : 'flat', seed: Math.floor(r() * 1e6) });
    u += bw;
  }
  const top = (uu) => {
    for (const b of list) {
      if (uu < b.u || uu > b.u + b.w) continue;
      const t = (uu - b.u) / b.w;
      if (b.top === 'step') return b.h * (t > 0.2 && t < 0.8 ? 1 : 0.86);
      if (b.top === 'antenna') return Math.abs(uu - b.u - b.w / 2) < 0.012 ? b.h + 0.16 : b.h;
      return b.h;
    }
    return 0;
  };
  const paint = (s) => {
    const c = s.ctx;
    for (const b of list) {
      const rr = rng(b.seed), bx = x0 + b.u;
      c.fillStyle = b.f; s.rect(bx, 0, b.w, b.h);
      if (b.top === 'step') s.rect(bx + b.w * 0.2, b.h * 0.86, b.w * 0.6, b.h * 0.14);
      if (b.top === 'antenna') {
        c.fillStyle = darken(b.f, 0.3); s.rect(bx + b.w / 2 - 0.012, b.h, 0.024, 0.16);
        c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(bx + b.w / 2, b.h + 0.15, 0.014, 0, TAU); c.fill();
      }
      const cols = Math.max(2, Math.floor((b.w - 0.05) / 0.065)), rows = Math.max(3, Math.floor((b.h - 0.08) / 0.085)), gx = (b.w - 0.05) / cols, gy = (b.h - 0.08) / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        c.fillStyle = rr() < lit ? litColor : win;
        s.rect(bx + 0.025 + i * gx + 0.012, 0.05 + j * gy + 0.015, gx - 0.03, gy - 0.04);
      }
    }
  };
  return block(x0, x1, top, paint);
}

// ---- a lattice tower ----
export function eiffel(x, w, h, o = {}) {
  const { fill = '#6a5a52', base = 0.1 } = o;
  const x0 = x - w / 2, x1 = x + w / 2, cx = x, hw = w / 2;
  const curve = (a) => (a <= 0.14 ? h * 0.93 : h * (1 - Math.pow((a - 0.14) / 0.86, 1 / 2.4)));
  const halfAt = (y) => (0.14 + 0.86 * Math.pow(Math.max(0, 1 - y / h), 2.4)) * hw;
  const top = (u) => {
    const a = Math.abs(u - hw) / hw;
    return a <= 0.035 ? h : a <= 0.14 ? h * 0.93 : Math.max(0.03, curve(a));
  };
  const b = base + 0.03, pts = [[cx - 0.3 * w, b], [cx + 0.3 * w, b]];
  for (let k = 0; k <= 14; k++) { const th = (Math.PI * k) / 14; pts.push([cx + 0.3 * w * Math.cos(th), b + (0.3 * h - b) * Math.sin(th)]); }
  const dia = (y, ry, rx) => [[cx, y + ry], [cx + rx, y], [cx, y - ry], [cx - rx, y]];
  const holes = [pts, dia(0.47 * h, 0.05 * h, 0.07 * w), dia(0.66 * h, 0.045 * h, 0.045 * w)];
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill; under(s, x0, w, top, 0, 80);
    c.save(); c.beginPath(); c.moveTo(x0, 0);
    for (let i = 0; i <= 80; i++) { const u = (w * i) / 80; c.lineTo(x0 + u, top(u)); }
    c.lineTo(x1, 0); c.closePath(); c.clip();
    c.strokeStyle = lighten(fill, 0.22); c.lineWidth = 0.01;
    for (let y = 0.3 * h, i = 0; y < 0.9 * h; y += 0.085 * h, i++) {
      const a = halfAt(y), b2 = halfAt(y + 0.085 * h);
      c.beginPath(); c.moveTo(cx - a, y); c.lineTo(cx + b2, y + 0.085 * h); c.moveTo(cx + a, y); c.lineTo(cx - b2, y + 0.085 * h); c.stroke();
    }
    c.restore();
    c.fillStyle = darken(fill, 0.3);
    for (const y of [0.31 * h, 0.6 * h, 0.915 * h]) s.rect(cx - halfAt(y) - 0.01, y, halfAt(y) * 2 + 0.02, 0.022);
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}

// ---- a single volcanic cone with a snow cap ----
export function peak(x, w, h, o = {}) {
  const { fill = '#6a7fa8', snow = '#f6f1e8', snowLine = 0.62, foot = null } = o;
  const x0 = x - w / 2, x1 = x + w / 2, hw = w / 2;
  const top = (u) => {
    const a = Math.abs(u - hw) / hw;
    return a < 0.07 ? h : Math.max(0.03, h * (1 - Math.pow((a - 0.07) / 0.93, 0.62)));
  };
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill; under(s, x0, w, top, -0.04, 120);
    if (foot) { c.fillStyle = foot; under(s, x0, w, (u) => Math.min(top(u), h * 0.3 + 0.03 * Math.sin(u * 9)), -0.04, 120); }
    if (snow) {
      c.save(); c.beginPath(); c.moveTo(x0, -0.04);
      for (let i = 0; i <= 120; i++) { const u = (w * i) / 120; c.lineTo(x0 + u, top(u)); }
      c.lineTo(x1, -0.04); c.closePath(); c.clip();
      c.fillStyle = snow; c.beginPath(); c.moveTo(x0, h + 0.1);
      for (let xx = x0, i = 0; xx <= x1 + 0.1; xx += 0.085, i++) c.lineTo(xx, h * snowLine + (i % 2 ? 0.1 : -0.07));
      c.lineTo(x1 + 0.1, h + 0.1); c.closePath(); c.fill(); c.restore();
    }
  };
  return block(x0, x1, top, paint);
}

// ---- a water tower: a tank on a braced frame ----
export function watertower(x, w, h, o = {}) {
  const { fill = '#8a8a8a', tank = '#a05a44', roofFill = '#6a4034' } = o;
  const x0 = x - w / 2, x1 = x + w / 2, cx = x, hw = w / 2, tk = h * 0.62;
  const top = (u) => {
    const a = Math.abs(u - hw) / hw;
    return a < 0.78 ? h + 0.08 * (1 - a / 0.78) : a <= 1 ? tk : 0;
  };
  const holes = [];
  for (const [a0, a1] of [[-0.9, -0.38], [-0.26, 0.26], [0.38, 0.9]]) holes.push([[cx + a0 * hw, 0.03], [cx + a1 * hw, 0.03], [cx + a1 * hw, tk - 0.03], [cx + a0 * hw, tk - 0.03]]);
  const paint = (s) => {
    const c = s.ctx, tw = w * 0.78, tx = x0 + hw * 0.11;
    c.fillStyle = fill; s.rect(x0, 0, w, tk);
    c.fillStyle = tank; s.rect(tx, tk, tw, h - tk);
    c.fillStyle = 'rgba(0,0,0,0.15)'; s.rect(tx + tw * 0.62, tk, tw * 0.38, h - tk);
    c.fillStyle = roofFill; under(s, tx, tw, (u) => h + 0.08 * (1 - Math.abs(u - tw / 2) / (tw / 2)), h - 0.004, 20);
    c.fillStyle = darken(tank, 0.3); s.rect(tx, tk + (h - tk) * 0.3, tw, 0.02); s.rect(tx, tk + (h - tk) * 0.7, tw, 0.02);
    c.strokeStyle = darken(fill, 0.35); c.lineWidth = 0.012;
    for (const [a0, a1] of [[-0.9, -0.38], [-0.26, 0.26], [0.38, 0.9]]) {
      const xa = cx + a0 * hw, xb = cx + a1 * hw;
      c.beginPath(); c.moveTo(xa, 0.03); c.lineTo(xb, tk - 0.03); c.moveTo(xb, 0.03); c.lineTo(xa, tk - 0.03); c.stroke();
    }
  };
  return block(x0, x1, top, paint, { holes: safeHoles(holes) });
}

// ---- a grandstand: rows of spectators under a roof with pennants ----
export function grandstand(x0, x1, h, o = {}) {
  const { fill = '#d9cdb4', roofFill = '#b8322a', flags = 3, lit = 0, seed = 1, rows } = o;
  return bld(x0, x1, h, { fill, roof: 'flat', roofFill, crowd: true, floors: rows ?? Math.max(2, Math.round((h - 0.15) / 0.24)), door: false, flags, lit, seed, band: darken(fill, 0.3) });
}
