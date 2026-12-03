// Stand-up pieces: people, plants and street furniture. Each one is cut to its own outline (see cut.js).
import { rng, lighten, darken, poly, rpoly, circle, ellipse } from './draw.js';
import { bar, ribbon } from './cars/kit.js';
import { cutPiece } from './cut.js';

const TAU = Math.PI * 2;

// ---- a figure ----
// hat: top | bowler | cap | beret | helmet | sun;  arm: down | up | wave | hip;  hold: flag | camera | bag
export function figure(o = {}) {
  const { coat = '#3d4f6b', legs = '#2a2f3a', skin = '#e9c4a0', hair = '#3a2a20', hat = null, hatColor = '#2a2422', arm = 'down', skirt = false, scarf = null, hold = null, flip = false } = o;
  return cutPiece('figure:' + JSON.stringify(o), 0.4, 0.72, (P) => {
    const c = P.c;
    if (flip) { c.save(); c.scale(-1, 1); }
    P.shape(rpoly([[-0.055, 0], [0.055, 0], [0.05, 0.32], [-0.05, 0.32]], 0.012), legs);
    if (skirt) P.shape(rpoly([[-0.11, 0.16], [0.11, 0.16], [0.06, 0.36], [-0.06, 0.36]], 0.02), legs);
    P.shape(rpoly([[-0.085, 0.28], [0.085, 0.28], [0.075, 0.53, 0.03], [-0.075, 0.53, 0.03]], 0.02), coat);
    if (arm === 'up') { P.shape(bar(0.07, 0.48, 0.15, 0.63, 0.045), coat); P.shape(bar(-0.07, 0.48, -0.105, 0.31, 0.045), coat); }
    else if (arm === 'wave') { P.shape(bar(0.07, 0.48, 0.16, 0.56, 0.045), coat); P.shape(bar(-0.07, 0.48, -0.105, 0.31, 0.045), coat); }
    else if (arm === 'hip') { P.shape(bar(0.07, 0.48, 0.135, 0.4, 0.045), coat); P.shape(bar(0.135, 0.4, 0.07, 0.33, 0.04), coat); P.shape(bar(-0.07, 0.48, -0.105, 0.31, 0.045), coat); }
    else { P.shape(bar(-0.075, 0.48, -0.105, 0.31, 0.045), coat); P.shape(bar(0.075, 0.48, 0.105, 0.31, 0.045), coat); }
    P.shape(rpoly([[-0.022, 0.5], [0.022, 0.5], [0.022, 0.56], [-0.022, 0.56]]), skin);
    P.shape(circle(0, 0.59, 0.058), skin);
    if (!hat || hat === 'beret' || hat === 'cap') P.shape(rpoly([[-0.06, 0.6], [0.06, 0.6], [0.05, 0.66, 0.03], [-0.05, 0.66, 0.03]], 0.02), hair);
    if (skirt) P.shape(rpoly([[-0.066, 0.55], [-0.03, 0.55], [-0.03, 0.66], [-0.066, 0.66]], 0.02), hair);
    if (hat === 'top') {
      P.shape(rpoly([[-0.062, 0.625], [0.062, 0.625], [0.056, 0.715], [-0.056, 0.715]]), hatColor);
      P.shape(rpoly([[-0.09, 0.615], [0.09, 0.615], [0.09, 0.635], [-0.09, 0.635]], 0.006), hatColor);
    } else if (hat === 'bowler') {
      P.shape(rpoly([[-0.062, 0.625], [0.062, 0.625], [0.062, 0.68, 0.05], [-0.062, 0.68, 0.05]]), hatColor);
      P.shape(rpoly([[-0.085, 0.615], [0.085, 0.615], [0.085, 0.632], [-0.085, 0.632]], 0.006), hatColor);
    } else if (hat === 'cap') {
      P.shape(rpoly([[-0.062, 0.62], [0.062, 0.62], [0.055, 0.675, 0.03], [-0.055, 0.675, 0.03]], 0.02), hatColor);
      P.shape(rpoly([[0.02, 0.615], [0.1, 0.615], [0.1, 0.632], [0.02, 0.632]], 0.006), hatColor);
    } else if (hat === 'beret') P.shape(ellipse(-0.01, 0.655, 0.07, 0.026, 0.15), hatColor);
    else if (hat === 'helmet') P.shape(rpoly([[-0.07, 0.585], [0.07, 0.585], [0.07, 0.66, 0.06], [-0.07, 0.66, 0.06]], 0.02), hatColor);
    else if (hat === 'sun') {
      P.shape(rpoly([[-0.11, 0.635], [0.11, 0.635], [0.11, 0.65], [-0.11, 0.65]], 0.006), hatColor);
      P.shape(rpoly([[-0.055, 0.64], [0.055, 0.64], [0.05, 0.7, 0.03], [-0.05, 0.7, 0.03]], 0.02), hatColor);
    }
    if (hold === 'flag') {
      P.shape(bar(0.135, 0.6, 0.14, 0.715, 0.012), '#3a3532');
      P.shape(poly([[0.14, 0.715], [0.195, 0.685], [0.14, 0.655]]), '#e0a030');
    } else if (hold === 'camera') P.shape(rpoly([[0.1, 0.5], [0.18, 0.5], [0.18, 0.56], [0.1, 0.56]], 0.008), '#2a2624');
    else if (hold === 'bag') P.shape(rpoly([[-0.16, 0.26], [-0.09, 0.26], [-0.09, 0.36], [-0.16, 0.36]], 0.01), '#8a5a34');
    if (scarf) P.fill(rpoly([[-0.05, 0.5], [0.05, 0.5], [0.05, 0.535], [-0.05, 0.535]], 0.01), scarf);
    P.fill(circle(0.022, 0.595, 0.007), '#2a1c14');
    P.fill(rpoly([[-0.012, 0], [0.012, 0], [0.012, 0.3], [-0.012, 0.3]]), darken(legs, 0.3));
    P.fill(rpoly([[-0.085, 0.28], [0.085, 0.28], [0.08, 0.31], [-0.08, 0.31]]), darken(coat, 0.25));
    P.fill(circle(0, 0.46, 0.008), lighten(coat, 0.3)); P.fill(circle(0, 0.4, 0.008), lighten(coat, 0.3));
    if (flip) c.restore();
  });
}

// ---- street lamps ----
// kind: gas | street | paris | modern
export function lamp(o = {}) {
  const { kind = 'street', color = '#262a2e', glow = '#ffe2a0', h = 1.05 } = o;
  const w = kind === 'paris' ? 0.6 : 0.4, x = kind === 'paris' ? 0 : -0.08;
  const piece = cutPiece('lamp:' + JSON.stringify(o), w, h, (P) => {
    P.shape(rpoly([[x - 0.035, 0], [x + 0.035, 0], [x + 0.022, 0.12], [x - 0.022, 0.12]], 0.008), color);
    P.shape(rpoly([[x - 0.014, 0.1], [x + 0.014, 0.1], [x + 0.011, h - 0.2], [x - 0.011, h - 0.2]]), color);
    if (kind === 'gas') {
      P.shape(poly([[x - 0.03, h - 0.22], [x + 0.03, h - 0.22], [x + 0.055, h - 0.07], [x - 0.055, h - 0.07]]), glow);
      P.shape(poly([[x - 0.065, h - 0.075], [x + 0.065, h - 0.075], [x, h - 0.005]]), color);
      P.shape(bar(x - 0.05, h - 0.24, x + 0.05, h - 0.24, 0.016), color);
      P.fill(circle(x, h - 0.012, 0.012), color);
    } else if (kind === 'street') {
      P.shape(ribbon([[x, h - 0.2], [x, h - 0.08], [x + 0.05, h - 0.03], [x + 0.14, h - 0.03]], 0.022), color);
      P.shape(rpoly([[x + 0.09, h - 0.12], [x + 0.19, h - 0.12], [x + 0.17, h - 0.035], [x + 0.11, h - 0.035]], 0.01), color);
      P.shape(rpoly([[x + 0.105, h - 0.2], [x + 0.175, h - 0.2], [x + 0.185, h - 0.115], [x + 0.095, h - 0.115]], 0.012), glow);
    } else if (kind === 'paris') {
      for (const s of [-1, 1]) {
        P.shape(ribbon([[x, h - 0.3], [x + s * 0.08, h - 0.24], [x + s * 0.2, h - 0.26]], 0.02), color);
        P.shape(rpoly([[x + s * 0.2 - 0.04, h - 0.36], [x + s * 0.2 + 0.04, h - 0.36], [x + s * 0.2 + 0.055, h - 0.25], [x + s * 0.2 - 0.055, h - 0.25]], 0.012), glow);
        P.shape(poly([[x + s * 0.2 - 0.06, h - 0.255], [x + s * 0.2 + 0.06, h - 0.255], [x + s * 0.2, h - 0.19]]), color);
      }
      P.shape(circle(x, h - 0.14, 0.03), color);
      P.shape(bar(x, h - 0.2, x, h - 0.16, 0.02), color);
    } else {
      P.shape(bar(x, h - 0.03, x + 0.22, h - 0.03, 0.024), color);
      P.shape(rpoly([[x + 0.12, h - 0.065], [x + 0.24, h - 0.065], [x + 0.24, h - 0.04], [x + 0.12, h - 0.04]], 0.008), glow);
      P.shape(bar(x, 0.1, x, h - 0.02, 0.022), color);
    }
    P.fill(rpoly([[x - 0.006, 0.12], [x - 0.001, 0.12], [x - 0.001, h - 0.22], [x - 0.006, h - 0.22]]), lighten(color, 0.25));
  });
  const g = { w: 0.8, h: 0.8, color: glow, opacity: 0.5 };
  const glows = kind === 'gas' ? [{ ...g, x, y: h - 0.145 }]
    : kind === 'street' ? [{ ...g, x: x + 0.14, y: h - 0.16 }]
      : kind === 'paris' ? [{ ...g, x: -0.2, y: h - 0.3 }, { ...g, x: 0.2, y: h - 0.3 }]
        : [{ ...g, x: x + 0.18, y: h - 0.06 }];
  return { ...piece, glows };
}

// ---- a fingerpost ----
// boards: [[y, direction (1 right, -1 left), colour, optional word], ...]
export function signpost(o = {}) {
  const { color = '#6a5a48', boards = [[0.6, 1, '#f3ead8'], [0.47, -1, '#e0a030']], h = 0.74 } = o;
  return cutPiece('sign:' + JSON.stringify(o), 0.7, h, (P) => {
    P.shape(rpoly([[-0.02, 0], [0.02, 0], [0.016, h - 0.02], [-0.016, h - 0.02]]), color);
    P.shape(circle(0, h - 0.02, 0.024), color);
    for (const [y, dir, col, text] of boards) {
      const a = dir > 0 ? 0.02 : -0.3, b = dir > 0 ? 0.3 : -0.02, tip = dir > 0 ? 0.33 : -0.33;
      P.shape(poly([[a, y - 0.04], [b, y - 0.04], [tip, y], [b, y + 0.04], [a, y + 0.04]]), col);
      P.fill(rpoly([[Math.min(a, b), y - 0.04], [Math.max(a, b), y - 0.04], [Math.max(a, b), y - 0.028], [Math.min(a, b), y - 0.028]]), darken(col, 0.2));
      if (text) P.text(text, (a + b) / 2, y + 0.002, { size: 0.05, weight: 600, align: 'center', baseline: 'middle', color: '#2a1c14', spacing: 0.006 });
    }
  });
}

// ---- a broad-leaved tree ----
export function tree(o = {}) {
  const { fill = '#5d8a4a', trunk = '#6a4a34', h = 1.3 } = o;
  return cutPiece('tree:' + JSON.stringify(o), 1.0, h, (P) => {
    const c = P.c, hi = lighten(fill, 0.18), lo = darken(fill, 0.2);
    c.save(); c.scale(1, h / 1.3);
    P.shape(poly([[-0.06, 0], [0.06, 0], [0.04, 0.62], [-0.04, 0.62]]), trunk);
    P.shape(bar(0, 0.5, -0.16, 0.7, 0.035), trunk); P.shape(bar(0, 0.46, 0.15, 0.66, 0.035), trunk);
    for (const [x, y, r] of [[0, 0.86, 0.36], [-0.24, 0.76, 0.22], [0.25, 0.78, 0.23], [-0.1, 1.04, 0.2], [0.13, 1.0, 0.21]]) P.shape(circle(x, y, r), fill);
    P.fill(circle(0.12, 0.72, 0.2), lo, 0.6); P.fill(circle(-0.2, 0.66, 0.13), lo, 0.5);
    for (const [x, y, r] of [[-0.14, 0.98, 0.12], [0.02, 1.08, 0.1], [-0.28, 0.82, 0.1], [0.2, 0.92, 0.09]]) P.fill(circle(x, y, r), hi, 0.75);
    P.fill(rpoly([[-0.03, 0.05], [-0.012, 0.05], [-0.012, 0.5], [-0.03, 0.5]]), lighten(trunk, 0.2));
    c.restore();
  });
}

// ---- a conifer ----
export function pine(o = {}) {
  const { fill = '#3f6a48', trunk = '#5a4030', snow = false, h = 1.3 } = o;
  return cutPiece('pine:' + JSON.stringify(o), 0.74, h, (P) => {
    const c = P.c, hi = lighten(fill, 0.2), lo = darken(fill, 0.22);
    c.save(); c.scale(1, h / 1.3);
    P.shape(rpoly([[-0.045, 0], [0.045, 0], [0.035, 0.3], [-0.035, 0.3]]), trunk);
    const tiers = [[0.16, 0.34, 0.6], [0.42, 0.28, 0.86], [0.68, 0.21, 1.08], [0.92, 0.14, 1.28]];
    for (const [y0, hw, y1] of tiers) P.shape(poly([[-hw, y0], [hw, y0], [0.012, y1], [-0.012, y1]]), fill);
    for (const [y0, hw, y1] of tiers) {
      P.fill(poly([[0, y0], [hw, y0], [0.012, y1]]), lo, 0.7);
      P.fill(poly([[-hw, y0], [-hw * 0.55, y0], [-0.012, y1]]), hi, 0.8);
      if (snow) P.fill(poly([[-hw * 0.5, (y0 + y1) / 2 + 0.02], [hw * 0.5, (y0 + y1) / 2 + 0.02], [0.012, y1], [-0.012, y1]]), '#f6f1e8', 0.9);
    }
    c.restore();
  });
}

// ---- a poplar or a cypress ----
export function poplar(o = {}) {
  const { fill = '#5f8a4a', trunk = '#5a4030', kind = 'poplar', h = 1.3 } = o;
  const R = kind === 'cypress' ? 0.11 : 0.15;
  return cutPiece('poplar:' + JSON.stringify(o), 0.36, h, (P) => {
    const c = P.c, hi = lighten(fill, 0.2), lo = darken(fill, 0.22);
    c.save(); c.scale(1, h / 1.3);
    P.shape(rpoly([[-0.03, 0], [0.03, 0], [0.024, 0.3], [-0.024, 0.3]]), trunk);
    P.shape(ellipse(0, 0.76, R, 0.52), fill);
    P.fill(poly([[0.02, 0.3], [R * 0.92, 0.6], [R * 0.7, 1.1], [0.02, 1.27]]), lo, 0.55);
    P.fill(ellipse(-R * 0.4, 0.9, R * 0.22, 0.3), hi, 0.7);
    c.restore();
  });
}

// ---- a palm ----
export function palm(o = {}) {
  const { fill = '#4f8a4a', trunk = '#8a6a48', h = 1.3 } = o;
  return cutPiece('palm:' + JSON.stringify(o), 1.0, h, (P) => {
    const c = P.c, lo = darken(fill, 0.22);
    c.save(); c.scale(1, h / 1.3);
    P.shape(poly([[-0.045, 0], [0.05, 0], [0.085, 0.45], [0.1, 0.95], [0.05, 0.95], [0.035, 0.45]]), trunk);
    for (let i = 0; i < 9; i++) P.fill(rpoly([[-0.04 + i * 0.006, 0.06 + i * 0.1], [0.05 + i * 0.006, 0.06 + i * 0.1], [0.05 + i * 0.006, 0.075 + i * 0.1], [-0.04 + i * 0.006, 0.075 + i * 0.1]]), darken(trunk, 0.25));
    const tx = 0.075, ty = 0.96;
    for (const [ex, ey] of [[-0.44, 0.72], [-0.4, 0.98], [-0.22, 1.2], [0.12, 1.27], [0.38, 1.14], [0.46, 0.86], [0.36, 0.62]]) {
      const mx = (tx + ex) / 2, my = Math.max(ty, ey) + 0.1;
      const p = new Path2D();
      p.moveTo(tx, ty - 0.02); p.quadraticCurveTo(mx, my + 0.05, ex, ey); p.quadraticCurveTo(mx, my - 0.07, tx, ty - 0.02); p.closePath();
      P.shape(p, fill);
      const rib = new Path2D(); rib.moveTo(tx, ty - 0.02); rib.quadraticCurveTo(mx, my - 0.01, ex, ey);
      P.stroke(rib, lo, 0.008);
    }
    P.shape(circle(0.06, 0.93, 0.045), fill);
    P.shape(circle(0.11, 0.91, 0.04), lo);
    c.restore();
  });
}

// ---- a low bush ----
export function bush(o = {}) {
  const { fill = '#5d8a4a', flowers = null } = o;
  return cutPiece('bush:' + JSON.stringify(o), 0.64, 0.34, (P) => {
    const hi = lighten(fill, 0.2), lo = darken(fill, 0.22);
    for (const [x, y, r] of [[-0.19, 0.11, 0.11], [0, 0.16, 0.16], [0.2, 0.12, 0.12], [-0.08, 0.1, 0.1], [0.1, 0.09, 0.09]]) P.shape(circle(x, y, r), fill);
    P.fill(circle(0.1, 0.1, 0.1), lo, 0.6); P.fill(circle(-0.1, 0.2, 0.07), hi, 0.7); P.fill(circle(0.04, 0.25, 0.05), hi, 0.7);
    if (flowers) for (const [x, y] of [[-0.2, 0.14], [-0.04, 0.24], [0.14, 0.2], [0.24, 0.1], [-0.1, 0.1]]) P.fill(circle(x, y, 0.016), flowers);
  });
}

// ---- a rock ----
export function rock(o = {}) {
  const { fill = '#8a7f76' } = o;
  return cutPiece('rock:' + JSON.stringify(o), 0.64, 0.32, (P) => {
    P.shape(rpoly([[-0.3, 0], [0.3, 0], [0.26, 0.12], [0.1, 0.28], [-0.08, 0.3], [-0.24, 0.16]], 0.03), fill);
    P.fill(poly([[-0.08, 0.3], [0.1, 0.28], [0.02, 0.14], [-0.1, 0.16]]), lighten(fill, 0.22));
    P.fill(poly([[0.1, 0.28], [0.26, 0.12], [0.3, 0], [0.08, 0], [0.02, 0.14]]), darken(fill, 0.2));
  });
}

// ---- a haystack ----
export function haystack(o = {}) {
  const { fill = '#d9b45a' } = o;
  return cutPiece('hay:' + JSON.stringify(o), 0.66, 0.48, (P) => {
    const c = P.c;
    const p = new Path2D(); p.moveTo(-0.3, 0); p.bezierCurveTo(-0.32, 0.3, -0.14, 0.45, 0, 0.45); p.bezierCurveTo(0.14, 0.45, 0.32, 0.3, 0.3, 0); p.closePath();
    P.shape(p, fill);
    if (P.mask) return;
    c.save(); c.clip(p);
    c.strokeStyle = darken(fill, 0.22); c.lineWidth = 0.008;
    for (let i = 0; i < 26; i++) { const x = -0.28 + (i / 25) * 0.56; c.beginPath(); c.moveTo(x, 0.02); c.quadraticCurveTo(x * 0.9, 0.25, x * 0.35, 0.43); c.stroke(); }
    c.fillStyle = lighten(fill, 0.25); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-0.1, 0.3, 0.1, 0.08, 0.5, 0, TAU); c.fill();
    c.restore();
  });
}

// ---- a sheep ----
export function sheep(o = {}) {
  const { fill = '#f1ead8', face = '#3a3532', flip = false } = o;
  return cutPiece('sheep:' + JSON.stringify(o), 0.5, 0.34, (P) => {
    const c = P.c;
    if (flip) { c.save(); c.scale(-1, 1); }
    for (const x of [-0.1, -0.04, 0.06, 0.12]) P.shape(rpoly([[x - 0.014, 0], [x + 0.014, 0], [x + 0.014, 0.14], [x - 0.014, 0.14]]), face);
    for (const [x, y, r] of [[-0.1, 0.19, 0.085], [0, 0.22, 0.1], [0.1, 0.19, 0.085], [-0.04, 0.15, 0.08], [0.06, 0.15, 0.08]]) P.shape(circle(x, y, r), fill);
    P.shape(ellipse(0.19, 0.2, 0.05, 0.065, -0.35), face);
    P.shape(ellipse(0.14, 0.25, 0.03, 0.014, 0.5), face);
    P.fill(circle(0.205, 0.215, 0.008), '#f3ead8');
    P.fill(circle(-0.03, 0.2, 0.06), darken(fill, 0.1), 0.6);
    if (flip) c.restore();
  });
}

// ---- a fence ----
export function fence(o = {}) {
  const { color = '#8a6a48', kind = 'rail', w = 1.2, h = 0.36 } = o;
  return cutPiece('fence:' + JSON.stringify(o), w, h, (P) => {
    const lo = darken(color, 0.25), hi = lighten(color, 0.18);
    if (kind === 'picket') {
      const n = Math.round(w / 0.09), t = w / n;
      for (let i = 0; i < n; i++) { const x = -w / 2 + t * (i + 0.5); P.shape(poly([[x - t * 0.3, 0], [x + t * 0.3, 0], [x + t * 0.3, h - 0.06], [x, h - 0.005], [x - t * 0.3, h - 0.06]]), color); }
      P.shape(rpoly([[-w / 2 + 0.01, 0.08], [w / 2 - 0.01, 0.08], [w / 2 - 0.01, 0.12], [-w / 2 + 0.01, 0.12]]), lo);
      P.shape(rpoly([[-w / 2 + 0.01, h - 0.15], [w / 2 - 0.01, h - 0.15], [w / 2 - 0.01, h - 0.11], [-w / 2 + 0.01, h - 0.11]]), lo);
      return;
    }
    const n = Math.max(2, Math.round(w / 0.3)), t = (w - 0.06) / n;
    P.shape(rpoly([[-w / 2 + 0.01, 0.2], [w / 2 - 0.01, 0.2], [w / 2 - 0.01, 0.25], [-w / 2 + 0.01, 0.25]]), color);
    P.shape(rpoly([[-w / 2 + 0.01, 0.08], [w / 2 - 0.01, 0.08], [w / 2 - 0.01, 0.13], [-w / 2 + 0.01, 0.13]]), color);
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + 0.03 + t * i;
      P.shape(rpoly([[x - 0.03, 0], [x + 0.03, 0], [x + 0.026, h - 0.02], [x, h], [x - 0.026, h - 0.02]]), lo);
      P.fill(rpoly([[x - 0.022, 0.02], [x - 0.01, 0.02], [x - 0.01, h - 0.04], [x - 0.022, h - 0.04]]), hi);
    }
  });
}

// ---- a farm gate ----
export function gate(o = {}) {
  const { color = '#8a6a48' } = o;
  return cutPiece('gate:' + JSON.stringify(o), 0.98, 0.82, (P) => {
    const lo = darken(color, 0.22), hi = lighten(color, 0.18);
    for (const x of [-0.44, 0.44]) {
      P.shape(rpoly([[x - 0.045, 0], [x + 0.045, 0], [x + 0.04, 0.78], [x - 0.04, 0.78]], 0.01), lo);
      P.shape(poly([[x - 0.055, 0.77], [x + 0.055, 0.77], [x, 0.815]]), lo);
    }
    for (let i = 0; i < 5; i++) {
      const y = 0.1 + i * 0.13;
      P.shape(rpoly([[-0.4, y], [0.4, y], [0.4, y + 0.045], [-0.4, y + 0.045]]), color);
      P.fill(rpoly([[-0.4, y + 0.034], [0.4, y + 0.034], [0.4, y + 0.045], [-0.4, y + 0.045]]), hi);
    }
    P.shape(bar(-0.38, 0.12, 0.38, 0.64, 0.04), lo);
  });
}

// ---- a dry-stone wall ----
export function stonewall(o = {}) {
  const { fill = '#9a8f84', w = 1.2, h = 0.3, seed = 4 } = o;
  return cutPiece('stonewall:' + JSON.stringify(o), w, h, (P) => {
    const c = P.c, r = rng(seed), top = (x) => h - 0.03 + 0.03 * Math.sin(x * 17 + seed) * Math.sin(x * 5.3);
    const p = new Path2D(); p.moveTo(-w / 2 + 0.01, 0); p.lineTo(-w / 2 + 0.01, top(-w / 2));
    for (let i = 0; i <= 40; i++) { const x = -w / 2 + 0.01 + ((w - 0.02) * i) / 40; p.lineTo(x, top(x)); }
    p.lineTo(w / 2 - 0.01, 0); p.closePath();
    P.shape(p, fill);
    if (P.mask) return;
    c.save(); c.clip(p);
    for (let y = 0, j = 0; y < h; y += 0.07, j++) {
      for (let x = -w / 2 - (j % 2) * 0.06; x < w / 2; x += 0.12) {
        c.fillStyle = r() < 0.5 ? lighten(fill, 0.12) : darken(fill, 0.12);
        c.beginPath(); c.ellipse(x + 0.06 + (r() - 0.5) * 0.02, y + 0.035, 0.055, 0.03, 0, 0, TAU); c.fill();
      }
    }
    c.restore();
  });
}

// ---- a cactus ----
export function cactus(o = {}) {
  const { fill = '#5f8a4f' } = o;
  return cutPiece('cactus:' + JSON.stringify(o), 0.58, 0.98, (P) => {
    const hi = lighten(fill, 0.2), lo = darken(fill, 0.22);
    P.shape(rpoly([[-0.065, 0], [0.065, 0], [0.065, 0.95, 0.065], [-0.065, 0.95, 0.065]]), fill);
    P.shape(ribbon([[-0.07, 0.4], [-0.2, 0.4], [-0.2, 0.66]], 0.09), fill);
    P.shape(ribbon([[0.07, 0.28], [0.21, 0.28], [0.21, 0.5]], 0.09), fill);
    for (const x of [-0.035, 0, 0.035]) P.fill(rpoly([[x - 0.006, 0.03], [x + 0.006, 0.03], [x + 0.006, 0.92], [x - 0.006, 0.92]]), x < 0 ? hi : lo, 0.7);
    P.fill(circle(-0.01, 0.95, 0.02), '#e86a8a'); P.fill(circle(-0.2, 0.715, 0.018), '#e86a8a');
  });
}

// ---- a telegraph pole ----
export function pole(o = {}) {
  const { color = '#5a4636' } = o;
  return cutPiece('pole:' + JSON.stringify(o), 0.42, 1.32, (P) => {
    P.shape(rpoly([[-0.022, 0], [0.022, 0], [0.016, 1.3], [-0.016, 1.3]]), color);
    P.shape(rpoly([[-0.19, 1.13], [0.19, 1.13], [0.19, 1.165], [-0.19, 1.165]]), color);
    P.shape(rpoly([[-0.13, 0.99], [0.13, 0.99], [0.13, 1.02], [-0.13, 1.02]]), color);
    P.shape(bar(0, 1.06, 0.1, 1.13, 0.014), color); P.shape(bar(0, 1.06, -0.1, 1.13, 0.014), color);
    for (const x of [-0.16, -0.08, 0.08, 0.16]) P.shape(rpoly([[x - 0.012, 1.165], [x + 0.012, 1.165], [x + 0.012, 1.2], [x - 0.012, 1.2]], 0.006), '#9ac0c0');
    for (const x of [-0.1, 0.1]) P.shape(rpoly([[x - 0.012, 1.02], [x + 0.012, 1.02], [x + 0.012, 1.055], [x - 0.012, 1.055]], 0.006), '#9ac0c0');
    P.fill(rpoly([[-0.014, 0.02], [-0.006, 0.02], [-0.006, 1.28], [-0.014, 1.28]]), lighten(color, 0.25));
  });
}

// ---- a flag on a pole ----
// pattern: plain | check | stripe | cross
export function flag(o = {}) {
  const { color = '#b8322a', pattern = 'plain', pole = '#d8d4c8', h = 1.16 } = o;
  return cutPiece('flag:' + JSON.stringify(o), 0.6, h, (P) => {
    const c = P.c, px = -0.24, top = h - 0.04, y0 = top - 0.3, y1 = top - 0.04, x1 = 0.27;
    P.shape(rpoly([[px - 0.014, 0], [px + 0.014, 0], [px + 0.01, top], [px - 0.01, top]]), pole);
    P.shape(circle(px, top + 0.012, 0.022), '#e0a030');
    const p = new Path2D();
    p.moveTo(px + 0.01, y1); p.lineTo(x1, y1 - 0.015);
    p.quadraticCurveTo(x1 - 0.12, y1 - 0.05, x1 - 0.02, (y0 + y1) / 2 + 0.01);
    p.quadraticCurveTo(x1 - 0.14, y0 - 0.03, px + 0.01, y0); p.closePath();
    P.shape(p, color);
    if (P.mask) return;
    c.save(); c.clip(p);
    if (pattern === 'check') {
      const n = 4, t = (x1 - px) / n, v = (y1 - y0) / n;
      c.fillStyle = '#1a1210';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) c.fillRect(px + i * t, y0 + j * v - 0.02, t, v);
    } else if (pattern === 'stripe') { c.fillStyle = '#f3ead8'; c.fillRect(px, (y0 + y1) / 2 - 0.035, x1 - px, 0.07); }
    else if (pattern === 'cross') { c.fillStyle = '#f3ead8'; c.fillRect(px, (y0 + y1) / 2 - 0.03, x1 - px, 0.06); c.fillRect((px + x1) / 2 - 0.03, y0, 0.06, y1 - y0); }
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(px + (x1 - px) * 0.55, y0 - 0.05, (x1 - px) * 0.2, y1 - y0 + 0.1);
    c.restore();
  });
}

// ---- a traffic cone ----
export function cone(o = {}) {
  const { color = '#e86a2a' } = o;
  return cutPiece('cone:' + JSON.stringify(o), 0.26, 0.3, (P) => {
    P.shape(rpoly([[-0.12, 0], [0.12, 0], [0.12, 0.035], [-0.12, 0.035]], 0.01), darken(color, 0.2));
    P.shape(poly([[-0.085, 0.03], [0.085, 0.03], [0.03, 0.285], [-0.03, 0.285]]), color);
    P.fill(poly([[-0.066, 0.115], [0.066, 0.115], [0.052, 0.185], [-0.052, 0.185]]), '#f3ead8');
  });
}

// ---- crates and a barrel ----
export function crate(o = {}) {
  const { color = '#a8825a' } = o;
  return cutPiece('crate:' + JSON.stringify(o), 0.68, 0.46, (P) => {
    const c = P.c, lo = darken(color, 0.25), hi = lighten(color, 0.18);
    P.shape(rpoly([[-0.31, 0], [0.13, 0], [0.13, 0.27], [-0.31, 0.27]], 0.008), color);
    P.shape(rpoly([[-0.24, 0.27], [-0.02, 0.27], [-0.02, 0.44], [-0.24, 0.44]], 0.008), lighten(color, 0.06));
    P.shape(rpoly([[0.1, 0], [0.3, 0], [0.31, 0.15], [0.3, 0.3], [0.1, 0.3]], 0.03), darken(color, 0.1));
    if (P.mask) return;
    for (const [x0, y0, x1, y1] of [[-0.31, 0, 0.13, 0.27], [-0.24, 0.27, -0.02, 0.44]]) {
      c.strokeStyle = lo; c.lineWidth = 0.014; c.strokeRect(x0 + 0.012, y0 + 0.012, x1 - x0 - 0.024, y1 - y0 - 0.024);
      c.beginPath(); c.moveTo(x0 + 0.012, y0 + 0.012); c.lineTo(x1 - 0.012, y1 - 0.012); c.stroke();
      c.strokeStyle = hi; c.lineWidth = 0.006; c.beginPath(); c.moveTo(x0 + 0.03, y0 + 0.03); c.lineTo(x1 - 0.03, y1 - 0.03); c.stroke();
    }
    c.fillStyle = '#4a4a4a'; c.fillRect(0.1, 0.07, 0.2, 0.022); c.fillRect(0.1, 0.2, 0.2, 0.022);
  });
}
