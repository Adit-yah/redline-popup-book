// More stand-up pieces: structures, vehicles and landmarks.
import { lighten, darken, poly, rpoly, circle, ellipse } from './draw.js';
import { bar, ribbon, ringPath } from './cars/kit.js';
import { cutPiece } from './cut.js';

const TAU = Math.PI * 2;

// ---- a ridge tent ----
export function tent(o = {}) {
  const { fill = '#e6dcc2', door = '#5a4a3a', stripe = null } = o;
  return cutPiece('tent:' + JSON.stringify(o), 0.98, 0.64, (P) => {
    const c = P.c, lo = darken(fill, 0.2);
    P.shape(poly([[-0.46, 0], [0.46, 0], [0, 0.61]]), fill);
    P.shape(bar(0, 0.6, 0, 0.635, 0.016), '#5a4636');
    P.fill(poly([[0, 0.61], [0.46, 0], [0.16, 0]]), lo, 0.6);
    P.fill(poly([[-0.13, 0], [0.13, 0], [0, 0.4]]), door);
    P.fill(poly([[-0.13, 0], [-0.02, 0], [0, 0.4]]), darken(door, 0.3));
    if (stripe) {
      c.save(); c.beginPath(); c.moveTo(-0.46, 0); c.lineTo(0.46, 0); c.lineTo(0, 0.61); c.closePath(); c.clip();
      c.fillStyle = stripe; c.fillRect(-0.5, 0.5, 1, 0.05); c.restore();
    }
  });
}

// ---- a windsock ----
export function windsock(o = {}) {
  const { color = '#e86a2a', pole = '#d8d4c8' } = o;
  return cutPiece('windsock:' + JSON.stringify(o), 0.86, 1.0, (P) => {
    P.shape(rpoly([[-0.33, 0], [-0.3, 0], [-0.3, 0.93], [-0.33, 0.93]]), pole);
    P.shape(circle(-0.315, 0.935, 0.022), pole);
    const bands = 5;
    for (let i = 0; i < bands; i++) {
      const t0 = i / bands, t1 = (i + 1) / bands;
      const xa = -0.3 + 0.7 * t0, xb = -0.3 + 0.7 * t1, ya = 0.9 - 0.12 * t0, yb = 0.9 - 0.12 * t1;
      const ra = 0.085 * (1 - 0.55 * t0), rb = 0.085 * (1 - 0.55 * t1);
      P.shape(poly([[xa, ya - ra], [xb + 0.004, yb - rb], [xb + 0.004, yb + rb], [xa, ya + ra]]), i % 2 ? '#f3ead8' : color);
    }
    P.shape(rpoly([[-0.315, 0.8], [-0.285, 0.8], [-0.285, 1.0], [-0.315, 1.0]], 0.01), '#5a5a5a');
    P.fill(poly([[-0.3, 0.815], [0.4, 0.695], [0.4, 0.715], [-0.3, 0.835]]), 'rgba(0,0,0,0.12)');
  });
}

// ---- a petrol pump ----
export function gaspump(o = {}) {
  const { color = '#b8322a', cream = '#f3ead8' } = o;
  return cutPiece('pump:' + JSON.stringify(o), 0.44, 0.74, (P) => {
    const lo = darken(color, 0.25), hi = lighten(color, 0.2);
    P.shape(rpoly([[-0.15, 0], [0.15, 0], [0.15, 0.05], [-0.15, 0.05]], 0.01), '#3a3532');
    P.shape(rpoly([[-0.115, 0.05], [0.115, 0.05], [0.115, 0.6, 0.06], [-0.115, 0.6, 0.06]]), color);
    P.shape(rpoly([[-0.1, 0.6], [0.1, 0.6], [0.07, 0.69, 0.03], [-0.07, 0.69, 0.03]]), cream);
    P.shape(circle(0, 0.71, 0.025), cream);
    P.shape(ribbon([[0.115, 0.4], [0.175, 0.36], [0.185, 0.16], [0.15, 0.1], [0.165, 0.3], [0.19, 0.46]], 0.022), '#2a2624');
    P.shape(rpoly([[0.17, 0.44], [0.21, 0.44], [0.21, 0.56], [0.17, 0.56]], 0.01), '#8a8a8a');
    P.fill(rpoly([[-0.09, 0.1], [0.09, 0.1], [0.09, 0.3], [-0.09, 0.3]], 0.01), cream);
    P.fill(rpoly([[-0.07, 0.13], [0.07, 0.13], [0.07, 0.27], [-0.07, 0.27]], 0.008), '#2a3a3a');
    P.fill(circle(0, 0.46, 0.07), cream); P.fill(circle(0, 0.46, 0.058), '#fbf6ea');
    P.fill(bar(0, 0.46, 0.035, 0.495, 0.008), '#b8322a');
    P.fill(rpoly([[0.06, 0.06], [0.115, 0.06], [0.115, 0.6], [0.06, 0.6]]), lo, 0.35);
    P.fill(rpoly([[-0.115, 0.06], [-0.095, 0.06], [-0.095, 0.58], [-0.115, 0.58]]), hi, 0.6);
  });
}

// ---- a roadside billboard ----
export function billboard(o = {}) {
  const { fill = '#f3ead8', accent = '#b8322a', text = 'EAT', textColor = '#2a1c14', frame = '#5a4636', lit = false, h = 1.06 } = o;
  return cutPiece('board:' + JSON.stringify(o), 1.32, h, (P) => {
    const c = P.c;
    for (const x of [-0.42, 0.42]) P.shape(rpoly([[x - 0.03, 0], [x + 0.03, 0], [x + 0.03, 0.5], [x - 0.03, 0.5]]), frame);
    P.shape(bar(-0.42, 0.1, 0.42, 0.42, 0.02), frame);
    P.shape(rpoly([[-0.63, 0.46], [0.63, 0.46], [0.63, h - 0.03], [-0.63, h - 0.03]], 0.02), frame);
    P.fill(rpoly([[-0.59, 0.5], [0.59, 0.5], [0.59, h - 0.07], [-0.59, h - 0.07]], 0.012), fill);
    if (P.mask) return;
    c.save(); c.beginPath(); c.rect(-0.59, 0.5, 1.18, h - 0.57); c.clip();
    c.fillStyle = accent; c.fillRect(-0.59, 0.5, 1.18, 0.09);
    c.fillStyle = lighten(accent, 0.25); c.beginPath(); c.arc(-0.4, h - 0.2, 0.1, 0, TAU); c.fill();
    c.restore();
    const size = Math.min(0.26, (0.8 * 0.26) / (text.length * 0.17));
    P.text(text, 0.1, 0.79, { size, weight: 700, align: 'center', baseline: 'middle', color: textColor, spacing: 0.01, glow: lit ? { color: accent, blur: 0.06 } : null });
  });
}

// ---- a pillar box ----
export function pillarbox(o = {}) {
  const { color = '#b8322a' } = o;
  return cutPiece('pillar:' + JSON.stringify(o), 0.3, 0.54, (P) => {
    const lo = darken(color, 0.25), hi = lighten(color, 0.2);
    P.shape(rpoly([[-0.105, 0], [0.105, 0], [0.105, 0.045], [-0.105, 0.045]], 0.008), '#2a2624');
    P.shape(rpoly([[-0.085, 0.045], [0.085, 0.045], [0.085, 0.42], [-0.085, 0.42]]), color);
    P.shape(rpoly([[-0.1, 0.42], [0.1, 0.42], [0.1, 0.455], [-0.1, 0.455]], 0.01), lo);
    P.shape(rpoly([[-0.09, 0.455], [0.09, 0.455], [0.06, 0.515, 0.04], [-0.06, 0.515, 0.04]]), color);
    P.fill(rpoly([[-0.06, 0.33], [0.06, 0.33], [0.06, 0.37], [-0.06, 0.37]], 0.008), '#1a1210');
    P.fill(rpoly([[-0.05, 0.15], [0.05, 0.15], [0.05, 0.28], [-0.05, 0.28]], 0.006), '#f3ead8');
    P.fill(rpoly([[0.05, 0.05], [0.085, 0.05], [0.085, 0.42], [0.05, 0.42]]), lo, 0.4);
    P.fill(rpoly([[-0.085, 0.05], [-0.065, 0.05], [-0.065, 0.42], [-0.085, 0.42]]), hi, 0.5);
  });
}

// ---- a double-decker bus ----
export function bus(o = {}) {
  const { color = '#b8322a', cream = '#f3ead8' } = o;
  return cutPiece('bus:' + JSON.stringify(o), 1.3, 0.8, (P) => {
    const c = P.c, lo = darken(color, 0.25), hi = lighten(color, 0.2), glass = '#2c5560';
    for (const x of [-0.38, 0.38]) P.shape(circle(x, 0.09, 0.09), '#241f1d');
    P.shape(rpoly([[-0.62, 0.07], [0.62, 0.07], [0.62, 0.74, 0.07], [-0.62, 0.74, 0.07]]), color);
    P.shape(rpoly([[-0.6, 0.4], [0.6, 0.4], [0.6, 0.445], [-0.6, 0.445]]), cream);
    if (P.mask) return;
    for (let i = 0; i < 6; i++) {
      const x = -0.56 + i * 0.19;
      P.fill(rpoly([[x, 0.52], [x + 0.155, 0.52], [x + 0.155, 0.67], [x, 0.67]], 0.012), glass);
      P.fill(rpoly([[x, 0.6], [x + 0.155, 0.6], [x + 0.155, 0.67], [x, 0.67]], 0.012), 'rgba(255,255,255,0.14)');
    }
    for (let i = 0; i < 3; i++) { const x = -0.56 + i * 0.19; P.fill(rpoly([[x, 0.24], [x + 0.155, 0.24], [x + 0.155, 0.37], [x, 0.37]], 0.012), glass); }
    P.fill(rpoly([[0.04, 0.12], [0.2, 0.12], [0.2, 0.37], [0.04, 0.37]], 0.01), '#3a2a26');
    P.fill(rpoly([[0.055, 0.2], [0.185, 0.2], [0.185, 0.36], [0.055, 0.36]], 0.008), glass);
    P.fill(rpoly([[0.3, 0.24], [0.44, 0.24], [0.44, 0.37], [0.3, 0.37]], 0.012), glass);
    P.fill(rpoly([[0.47, 0.22], [0.6, 0.22], [0.6, 0.44], [0.47, 0.44]], 0.012), glass);
    P.fill(circle(0.6, 0.19, 0.022), '#ffe9a8');
    P.fill(rpoly([[0.5, 0.07], [0.62, 0.07], [0.62, 0.11], [0.5, 0.11]]), '#8a8a8a');
    for (const x of [-0.38, 0.38]) { P.fill(circle(x, 0.09, 0.045), '#c9c2b0'); P.fill(circle(x, 0.09, 0.018), '#3a3532'); }
    P.fill(rpoly([[-0.62, 0.1], [-0.58, 0.1], [-0.58, 0.7], [-0.62, 0.7]]), hi, 0.5);
    P.fill(rpoly([[-0.6, 0.7], [0.6, 0.7], [0.6, 0.74], [-0.6, 0.74]]), lo, 0.4);
  });
}

// ---- a start gantry with lights ----
export function gantry(o = {}) {
  const { color = '#3a3a40', lights = '#ff5a4a' } = o;
  return cutPiece('gantry:' + JSON.stringify(o), 1.74, 1.02, (P) => {
    const c = P.c;
    for (const x of [-0.78, 0.78]) {
      P.shape(rpoly([[x - 0.035, 0], [x + 0.035, 0], [x + 0.03, 0.96], [x - 0.03, 0.96]]), color);
      P.shape(rpoly([[x - 0.07, 0], [x + 0.07, 0], [x + 0.07, 0.05], [x - 0.07, 0.05]], 0.01), color);
    }
    P.shape(rpoly([[-0.84, 0.76], [0.84, 0.76], [0.84, 0.96], [-0.84, 0.96]], 0.012), color);
    if (P.mask) return;
    const n = 14, t = 1.68 / n;
    c.fillStyle = '#f3ead8';
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(-0.84 + i * t, 0.86 + j * 0.05, t, 0.05);
    for (let i = 0; i < 5; i++) {
      const x = -0.5 + i * 0.25;
      c.fillStyle = '#1a1210'; c.beginPath(); c.arc(x, 0.81, 0.032, 0, TAU); c.fill();
      c.fillStyle = i % 2 ? lights : '#ffb04a'; c.beginPath(); c.arc(x, 0.81, 0.02, 0, TAU); c.fill();
    }
  });
}

// ---- a stack of tyres ----
export function tyres(o = {}) {
  const { color = '#2a2624', paint = null } = o;
  return cutPiece('tyres:' + JSON.stringify(o), 0.64, 0.36, (P) => {
    for (let i = 0; i < 4; i++) {
      const y = 0.02 + i * 0.08, dx = i % 2 ? 0.02 : -0.02;
      P.shape(rpoly([[-0.27 + dx, y], [0.27 + dx, y], [0.27 + dx, y + 0.085], [-0.27 + dx, y + 0.085]], 0.035), paint && i % 2 ? paint : color);
      P.fill(rpoly([[-0.2 + dx, y + 0.05], [0.2 + dx, y + 0.05], [0.2 + dx, y + 0.068], [-0.2 + dx, y + 0.068]], 0.008), 'rgba(255,255,255,0.12)');
    }
  });
}

// ---- a sailing boat ----
export function boat(o = {}) {
  const { hull = '#b8322a', sail = '#f6eedc', flip = false } = o;
  return cutPiece('boat:' + JSON.stringify(o), 0.88, 0.92, (P) => {
    const c = P.c;
    if (flip) { c.save(); c.scale(-1, 1); }
    P.shape(poly([[-0.36, 0.14], [0.4, 0.14], [0.3, 0], [-0.28, 0]]), hull);
    P.shape(bar(0.02, 0.14, 0.02, 0.88, 0.022), '#5a4636');
    P.shape(poly([[0.045, 0.85], [0.045, 0.2], [0.38, 0.2]]), sail);
    P.shape(poly([[-0.005, 0.78], [-0.005, 0.2], [-0.32, 0.2]]), sail);
    P.shape(poly([[0.02, 0.88], [0.12, 0.86], [0.02, 0.84]]), '#e0a030');
    P.fill(rpoly([[-0.33, 0.1], [0.37, 0.1], [0.385, 0.14], [-0.36, 0.14]]), lighten(hull, 0.25));
    P.fill(poly([[0.045, 0.85], [0.38, 0.2], [0.2, 0.2]]), darken(sail, 0.12), 0.6);
    P.fill(poly([[-0.28, 0], [0.3, 0], [0.33, 0.05], [-0.31, 0.05]]), darken(hull, 0.3));
    if (flip) c.restore();
  });
}

// ---- a shrine gate ----
export function torii(o = {}) {
  const { color = '#c8402a', cap = '#2a2422' } = o;
  return cutPiece('torii:' + JSON.stringify(o), 1.04, 0.96, (P) => {
    const lo = darken(color, 0.25), hi = lighten(color, 0.2);
    for (const sx of [-1, 1]) {
      P.shape(poly([[sx * 0.27, 0], [sx * 0.36, 0], [sx * 0.33, 0.8], [sx * 0.25, 0.8]]), color);
      P.shape(rpoly([[sx * 0.25, 0], [sx * 0.38, 0], [sx * 0.38, 0.06], [sx * 0.25, 0.06]], 0.01), cap);
    }
    P.shape(rpoly([[-0.4, 0.6], [0.4, 0.6], [0.4, 0.67], [-0.4, 0.67]]), color);
    P.shape(rpoly([[-0.035, 0.67], [0.035, 0.67], [0.035, 0.8], [-0.035, 0.8]]), color);
    const p = new Path2D();
    p.moveTo(-0.5, 0.9); p.quadraticCurveTo(0, 0.79, 0.5, 0.9); p.lineTo(0.49, 0.945); p.quadraticCurveTo(0, 0.85, -0.49, 0.945); p.closePath();
    P.shape(p, cap);
    P.shape(rpoly([[-0.44, 0.78], [0.44, 0.78], [0.44, 0.82], [-0.44, 0.82]]), color);
    P.fill(rpoly([[-0.33, 0.1], [-0.3, 0.1], [-0.28, 0.76], [-0.31, 0.76]]), hi, 0.6);
    P.fill(rpoly([[0.31, 0.1], [0.34, 0.1], [0.32, 0.76], [0.29, 0.76]]), lo, 0.5);
  });
}

// ---- a stone lantern ----
export function lantern(o = {}) {
  const { fill = '#9a958c', glow = '#ffe2a0' } = o;
  const piece = cutPiece('lantern:' + JSON.stringify(o), 0.44, 0.64, (P) => {
    const lo = darken(fill, 0.25), hi = lighten(fill, 0.2);
    P.shape(poly([[-0.13, 0], [0.13, 0], [0.09, 0.07], [-0.09, 0.07]]), fill);
    P.shape(rpoly([[-0.045, 0.07], [0.045, 0.07], [0.045, 0.3], [-0.045, 0.3]]), fill);
    P.shape(rpoly([[-0.11, 0.3], [0.11, 0.3], [0.11, 0.345], [-0.11, 0.345]], 0.008), lo);
    P.shape(rpoly([[-0.085, 0.345], [0.085, 0.345], [0.085, 0.47], [-0.085, 0.47]]), fill);
    const p = new Path2D();
    p.moveTo(-0.2, 0.5); p.quadraticCurveTo(-0.1, 0.47, 0, 0.56); p.quadraticCurveTo(0.1, 0.47, 0.2, 0.5); p.lineTo(0.17, 0.47); p.lineTo(-0.17, 0.47); p.closePath();
    P.shape(p, lo);
    P.shape(circle(0, 0.585, 0.035), fill);
    P.fill(rpoly([[-0.05, 0.365], [0.05, 0.365], [0.05, 0.45], [-0.05, 0.45]], 0.008), glow);
    P.fill(rpoly([[-0.004, 0.365], [0.004, 0.365], [0.004, 0.45], [-0.004, 0.45]]), lo);
    P.fill(rpoly([[-0.05, 0.405], [0.05, 0.405], [0.05, 0.413], [-0.05, 0.413]]), lo);
    P.fill(rpoly([[0.01, 0.07], [0.045, 0.07], [0.045, 0.3], [0.01, 0.3]]), lo, 0.4);
    P.fill(rpoly([[-0.045, 0.07], [-0.025, 0.07], [-0.025, 0.3], [-0.045, 0.3]]), hi, 0.6);
  });
  return { ...piece, glows: [{ x: 0, y: 0.41, w: 0.6, h: 0.6, color: glow, opacity: 0.45 }] };
}

// ---- a parasol ----
export function parasol(o = {}) {
  const { color = '#b8322a', cream = '#f3ead8' } = o;
  return cutPiece('parasol:' + JSON.stringify(o), 1.02, 0.74, (P) => {
    const c = P.c, top = 0.71, edge = 0.47, R = 0.49;
    P.shape(rpoly([[-0.014, 0], [0.014, 0], [0.014, 0.7], [-0.014, 0.7]]), '#d8d4c8');
    const dome = new Path2D();
    dome.moveTo(-R, edge); dome.quadraticCurveTo(-R * 0.55, top - 0.02, 0, top); dome.quadraticCurveTo(R * 0.55, top - 0.02, R, edge); dome.closePath();
    P.shape(dome, cream);
    for (let i = 0; i < 8; i++) { const x = -R + 0.03 + i * ((2 * R - 0.06) / 7); P.shape(circle(x, edge - 0.012, 0.024), i % 2 ? cream : color); }
    P.shape(circle(0, top + 0.012, 0.02), '#e0a030');
    if (P.mask) return;
    c.save(); c.clip(dome); c.fillStyle = color;
    for (const [a, b] of [[-0.49, -0.3], [-0.12, 0.12], [0.3, 0.49]]) { c.beginPath(); c.moveTo(0, top); c.lineTo(a, edge - 0.02); c.lineTo(b, edge - 0.02); c.closePath(); c.fill(); }
    c.restore();
  });
}

// ---- a beach hut ----
export function beachhut(o = {}) {
  const { color = '#2f6a8a', cream = '#f3ead8' } = o;
  return cutPiece('hut:' + JSON.stringify(o), 0.56, 0.74, (P) => {
    const c = P.c, lo = darken(color, 0.25);
    P.shape(rpoly([[-0.21, 0], [0.21, 0], [0.21, 0.5], [-0.21, 0.5]]), cream);
    P.shape(poly([[-0.26, 0.48], [0.26, 0.48], [0, 0.7]]), lo);
    P.shape(bar(0, 0.68, 0, 0.735, 0.014), '#5a4636');
    if (P.mask) return;
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? cream : color; c.fillRect(-0.21 + i * 0.084, 0, 0.084, 0.5); }
    c.fillStyle = cream; c.fillRect(-0.075, 0, 0.15, 0.36);
    c.fillStyle = color; c.fillRect(-0.06, 0, 0.12, 0.34);
    c.fillStyle = '#e0a030'; c.beginPath(); c.arc(0.045, 0.17, 0.012, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-0.21, 0, 0.42, 0.035);
    c.fillStyle = lighten(lo, 0.15); c.beginPath(); c.moveTo(-0.26, 0.48); c.lineTo(0.26, 0.48); c.lineTo(0.22, 0.52); c.lineTo(-0.22, 0.52); c.closePath(); c.fill();
  });
}

// ---- an advertising column ----
export function kiosk(o = {}) {
  const { fill = '#2f4a44', poster = '#f3ead8' } = o;
  return cutPiece('kiosk:' + JSON.stringify(o), 0.46, 0.96, (P) => {
    const c = P.c, lo = darken(fill, 0.3), hi = lighten(fill, 0.22);
    P.shape(rpoly([[-0.18, 0], [0.18, 0], [0.18, 0.09], [-0.18, 0.09]], 0.01), lo);
    P.shape(rpoly([[-0.145, 0.09], [0.145, 0.09], [0.145, 0.7], [-0.145, 0.7]]), fill);
    P.shape(rpoly([[-0.18, 0.7], [0.18, 0.7], [0.18, 0.76], [-0.18, 0.76]], 0.01), lo);
    const d = new Path2D(); d.moveTo(-0.15, 0.76); d.quadraticCurveTo(-0.15, 0.9, 0, 0.92); d.quadraticCurveTo(0.15, 0.9, 0.15, 0.76); d.closePath();
    P.shape(d, fill);
    P.shape(bar(0, 0.9, 0, 0.95, 0.02), lo);
    if (P.mask) return;
    const cols = ['#e0a030', '#b8322a', '#2f6a8a'];
    for (let i = 0; i < 3; i++) {
      const x = -0.12 + i * 0.083;
      c.fillStyle = poster; c.fillRect(x, 0.3, 0.07, 0.3);
      c.fillStyle = cols[i]; c.fillRect(x + 0.008, 0.42, 0.054, 0.1);
      c.fillStyle = '#3a3532'; c.fillRect(x + 0.008, 0.5, 0.054, 0.012); c.fillRect(x + 0.008, 0.525, 0.036, 0.012); c.fillRect(x + 0.008, 0.335, 0.054, 0.05);
    }
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0.08, 0.09, 0.065, 0.61);
    c.fillStyle = hi; c.fillRect(-0.145, 0.09, 0.03, 0.61);
    c.fillStyle = hi; c.beginPath(); c.ellipse(-0.06, 0.83, 0.04, 0.035, -0.5, 0, TAU); c.fill();
  });
}

// ---- a fountain ----
export function fountain(o = {}) {
  const { fill = '#b9b0a2', water = '#9bd8e8' } = o;
  return cutPiece('fountain:' + JSON.stringify(o), 0.9, 0.62, (P) => {
    const lo = darken(fill, 0.25), hi = lighten(fill, 0.2);
    P.shape(poly([[-0.42, 0], [0.42, 0], [0.36, 0.15], [-0.36, 0.15]]), fill);
    P.shape(rpoly([[-0.045, 0.15], [0.045, 0.15], [0.04, 0.38], [-0.04, 0.38]]), fill);
    P.shape(poly([[-0.19, 0.38], [0.19, 0.38], [0.12, 0.44], [-0.12, 0.44]]), lo);
    P.shape(rpoly([[-0.025, 0.44], [0.025, 0.44], [0.02, 0.54], [-0.02, 0.54]]), fill);
    for (const sx of [-1, 1]) {
      P.shape(ribbon([[0, 0.58], [sx * 0.12, 0.5], [sx * 0.2, 0.3], [sx * 0.22, 0.17]], 0.03), water);
      P.shape(ribbon([[sx * 0.1, 0.44], [sx * 0.22, 0.36], [sx * 0.3, 0.17]], 0.028), water);
    }
    P.shape(circle(0, 0.585, 0.03), water);
    P.fill(rpoly([[-0.4, 0], [0.4, 0], [0.37, 0.03], [-0.37, 0.03]]), lo);
    P.fill(rpoly([[-0.36, 0.13], [0.36, 0.13], [0.345, 0.155], [-0.345, 0.155]]), water);
    P.fill(rpoly([[-0.19, 0.385], [0.19, 0.385], [0.18, 0.4], [-0.18, 0.4]]), hi);
  });
}

// ---- a big wheel ----
export function ferris(o = {}) {
  const { rim = '#d8d4c8', cab = ['#b8322a', '#e0a030', '#2f6a8a', '#f3ead8'], n = 10 } = o;
  return cutPiece('ferris:' + JSON.stringify(o), 1.56, 1.68, (P) => {
    const cy = 0.92, R = 0.62, lo = darken(rim, 0.3);
    P.shape(bar(-0.38, 0, 0, cy, 0.045), lo); P.shape(bar(0.38, 0, 0, cy, 0.045), lo);
    P.shape(rpoly([[-0.46, 0], [0.46, 0], [0.46, 0.045], [-0.46, 0.045]], 0.01), lo);
    P.shape(ringPath(0, cy, R, 0.04), rim);
    P.shape(ringPath(0, cy, R * 0.55, 0.016), rim);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.157; P.shape(bar(0, cy, Math.cos(a) * R, cy + Math.sin(a) * R, 0.018), rim); }
    P.shape(circle(0, cy, 0.07), lo);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.157, x = Math.cos(a) * (R + 0.02), y = cy + Math.sin(a) * (R + 0.02);
      P.shape(rpoly([[x - 0.05, y - 0.075], [x + 0.05, y - 0.075], [x + 0.05, y + 0.01], [x - 0.05, y + 0.01]], 0.02), cab[i % cab.length]);
    }
    P.fill(circle(0, cy, 0.03), '#e0a030');
  });
}

// ---- a parked light aircraft ----
export function plane(o = {}) {
  const { fill = '#6f7a52', glass = '#9bd8c8', flip = false } = o;
  return cutPiece('plane:' + JSON.stringify(o), 1.52, 0.62, (P) => {
    const c = P.c, lo = darken(fill, 0.28), hi = lighten(fill, 0.18);
    if (flip) { c.save(); c.scale(-1, 1); }
    P.shape(circle(-0.02, 0.07, 0.07), '#241f1d'); P.shape(circle(0.56, 0.05, 0.05), '#241f1d');
    P.shape(bar(-0.02, 0.07, 0.02, 0.24, 0.03), lo); P.shape(bar(0.56, 0.05, 0.54, 0.2, 0.024), lo);
    P.shape(rpoly([[-0.7, 0.26], [-0.2, 0.2], [0.42, 0.18], [0.62, 0.26], [0.62, 0.36], [0.4, 0.42], [-0.1, 0.4], [-0.7, 0.32]], 0.04), fill);
    P.shape(poly([[-0.7, 0.3], [-0.58, 0.3], [-0.66, 0.56], [-0.74, 0.56]]), fill);
    P.shape(rpoly([[-0.74, 0.27], [-0.5, 0.27], [-0.5, 0.31], [-0.74, 0.31]], 0.01), lo);
    P.shape(rpoly([[-0.12, 0.3], [0.26, 0.3], [0.26, 0.35], [-0.12, 0.35]], 0.02), lo);
    P.shape(rpoly([[0.02, 0.4], [0.3, 0.4], [0.24, 0.5, 0.03], [0.08, 0.5, 0.03]]), glass);
    P.shape(rpoly([[0.63, 0.1], [0.66, 0.1], [0.66, 0.54], [0.63, 0.54]], 0.012), '#3a3532');
    P.shape(circle(0.645, 0.32, 0.035), '#8a8a8a');
    P.fill(rpoly([[-0.5, 0.22], [0.5, 0.2], [0.5, 0.235], [-0.5, 0.255]]), hi, 0.7);
    P.fill(rpoly([[0.3, 0.19], [0.62, 0.26], [0.62, 0.3], [0.3, 0.24]]), lo, 0.6);
    P.fill(circle(-0.02, 0.07, 0.03), '#c9c2b0'); P.fill(circle(0.56, 0.05, 0.02), '#c9c2b0');
    P.fill(rpoly([[0.09, 0.42], [0.2, 0.42], [0.18, 0.48], [0.1, 0.48]], 0.01), 'rgba(255,255,255,0.3)');
    if (flip) c.restore();
  });
}
