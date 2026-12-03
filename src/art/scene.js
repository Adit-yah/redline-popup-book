// The layers behind the car: a sky arch, a scene wall built from blocks, and the ground printed on the pages.
import { C, rng, lighten, darken, mix, stars, hills, rrect } from './draw.js';
import { safeHoles } from './blocks.js';

const D = Math.PI / 180;
const TAU = Math.PI * 2;

export const SKY = {
  dawn: { top: '#5b6fa8', mid: '#f0a27c', low: '#ffe2a6', sun: '#fff4d2', glow: '#ffb878' },
  morning: { top: '#6c9cc4', mid: '#bfd9df', low: '#fbe9c0', sun: '#fff8de', glow: '#ffe6a8' },
  noon: { top: '#4f8fc4', mid: '#9fcbe2', low: '#eaf1dc', sun: '#fffbe8', glow: '#fff0c0' },
  afternoon: { top: '#5a8cbc', mid: '#efc88e', low: '#ffe3a2', sun: '#fff2c8', glow: '#ffc878' },
  golden: { top: '#6a7fb5', mid: '#f5b060', low: '#ffe08a', sun: '#fff0b8', glow: '#ffb050' },
  sunset: { top: '#3d4a8a', mid: '#e8704a', low: '#ffc060', sun: '#ffe9a8', glow: '#ff9a4a' },
  dusk: { top: '#1f2452', mid: '#7a3f78', low: '#f08a4a', sun: '#ffd9a0', glow: '#ff8a5a' },
  night: { top: '#0e1230', mid: '#2a2a5a', low: '#6a4a7a', sun: '#f6f0dc', glow: '#b0a0e0' },
};

/** A tall arch of sky at the back of the spread. */
export function skyWall(o = {}) {
  const { sky = 'sunset', half = 2.7, height = 3.0, apexZ = -1.25, alpha = 100, arch = 0.1, sun = { x: 0.45, y: 2.35, r: 0.3 },
    clouds = [], stars: n = 0, far = [], birds = 0, seed = 1, rays = false } = o;
  const p = typeof sky === 'string' ? SKY[sky] : sky;
  const profile = (x) => height - arch * x * x;
  const draw = (s) => {
    const c = s.ctx, r = rng(seed);
    c.fillStyle = s.vgrad(0, height, [[0, p.low], [0.42, p.mid], [1, p.top]]);
    s.rect(-half, 0, half * 2, height);
    if (sun) {
      const g = c.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, sun.r * 5.5);
      g.addColorStop(0, p.glow); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.save(); c.globalAlpha = 0.6; c.fillStyle = g; s.rect(-half, 0, half * 2, height); c.restore();
      if (rays) {
        c.save(); c.globalAlpha = 0.09; c.fillStyle = p.sun;
        for (let i = 0; i < 12; i++) {
          const a0 = (i / 12) * TAU, a1 = a0 + TAU / 24;
          c.beginPath(); c.moveTo(sun.x, sun.y); c.lineTo(sun.x + Math.cos(a0) * 6, sun.y + Math.sin(a0) * 6); c.lineTo(sun.x + Math.cos(a1) * 6, sun.y + Math.sin(a1) * 6); c.closePath(); c.fill();
        }
        c.restore();
      }
      c.fillStyle = p.sun; c.beginPath(); c.arc(sun.x, sun.y, sun.r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.012; c.beginPath(); c.arc(sun.x, sun.y, sun.r * 0.82, 0, TAU); c.stroke();
    }
    if (n) stars(s, -half, height * 0.45, half, height - 0.1, n, seed + 3, '#ffffff');
    for (const cl of clouds) {
      const col = cl.color || lighten(p.mid, 0.35);
      c.save(); c.globalAlpha = cl.alpha ?? 0.85; c.fillStyle = col;
      c.fill(rrect(cl.x - cl.w / 2, cl.y, cl.w, cl.h, cl.h / 2));
      c.fill(rrect(cl.x - cl.w * 0.32, cl.y + cl.h * 0.55, cl.w * 0.55, cl.h * 0.8, cl.h * 0.4));
      c.fill(rrect(cl.x - cl.w * 0.45, cl.y - cl.h * 0.45, cl.w * 0.4, cl.h * 0.7, cl.h * 0.35));
      c.restore();
    }
    far.forEach((f, i) => hills(s, -half, half, (x) => f.base + f.amp * (0.6 * Math.sin(x * f.freq + i * 1.7) + 0.4 * Math.sin(x * f.freq * 2.6 + i)), f.color, -0.04));
    if (birds) {
      c.strokeStyle = 'rgba(40,30,40,0.7)'; c.lineWidth = 0.012; c.lineCap = 'round';
      for (let i = 0; i < birds; i++) {
        const x = -half * 0.8 + r() * half * 1.6, y = height * 0.62 + r() * height * 0.25, k = 0.7 + r() * 0.6;
        c.beginPath(); c.moveTo(x - 0.05 * k, y); c.quadraticCurveTo(x - 0.025 * k, y + 0.03 * k, x, y); c.quadraticCurveTo(x + 0.025 * k, y + 0.03 * k, x + 0.05 * k, y); c.stroke();
      }
    }
  };
  return {
    alpha: alpha * D, gamma: 90 * D, half, height, apexZ, profile, draw, ppu: 256,
    glows: sun ? [{ x: sun.x, y: sun.y, w: sun.r * 7, h: sun.r * 7, color: p.glow, opacity: 0.3, both: sun.x === 0 }] : [],
  };
}

/** A wall of blocks in front of the sky. */
export function sceneWall({ blocks, half = 2.6, height = 1.95, apexZ = -0.6, alpha = 97, ground = '#7f7458', haze = null, glows = [] }) {
  const tops = blocks.map((b) => b.top);
  const profile = (x) => {
    let t = 0;
    for (const f of tops) t = Math.max(t, f(x));
    return Math.min(height, t);
  };
  return {
    alpha: alpha * D, gamma: 90 * D, half, height, apexZ, profile, holes: safeHoles(blocks.flatMap((b) => b.holes || [])), glows, ppu: 256,
    draw: (s) => {
      const c = s.ctx;
      for (const b of blocks) b.paint(s);
      c.fillStyle = ground; s.rect(-half, -0.035, half * 2, 0.05);
      if (haze) { c.save(); c.globalAlpha = haze[1]; c.fillStyle = haze[0]; s.rect(-half, -0.035, half * 2, height + 0.035); c.restore(); }
    },
  };
}

function texture(s, kind, x0, x1, z0, z1, base, r) {
  const c = s.ctx, W = x1 - x0, H = z1 - z0, hi = lighten(base, 0.22), lo = darken(base, 0.2);
  if (kind === 'grass') {
    c.lineWidth = 0.008; c.lineCap = 'round';
    for (let i = 0; i < W * H * 26; i++) {
      const x = x0 + r() * W, z = z0 + r() * H;
      c.strokeStyle = r() < 0.5 ? hi : lo; c.globalAlpha = 0.3 + r() * 0.4;
      c.beginPath(); c.moveTo(x, z); c.lineTo(x - 0.012, z - 0.035); c.moveTo(x, z); c.lineTo(x + 0.004, z - 0.045); c.moveTo(x, z); c.lineTo(x + 0.016, z - 0.03); c.stroke();
    }
    c.globalAlpha = 1;
  } else if (kind === 'pavement') {
    c.strokeStyle = 'rgba(0,0,0,0.1)'; c.lineWidth = 0.006;
    for (let x = Math.ceil(x0 / 0.3) * 0.3; x < x1; x += 0.3) { c.beginPath(); c.moveTo(x, z0); c.lineTo(x, z1); c.stroke(); }
    for (let z = Math.ceil(z0 / 0.3) * 0.3; z < z1; z += 0.3) { c.beginPath(); c.moveTo(x0, z); c.lineTo(x1, z); c.stroke(); }
    for (let i = 0; i < W * H * 3; i++) {
      c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
      c.fillRect(x0 + Math.floor((r() * W) / 0.3) * 0.3, z0 + Math.floor((r() * H) / 0.3) * 0.3, 0.3, 0.3);
    }
  } else if (kind === 'cobble') {
    c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 0.006;
    for (let z = Math.ceil(z0 / 0.09) * 0.09, j = 0; z < z1; z += 0.09, j++) {
      for (let x = Math.ceil(x0 / 0.13) * 0.13 - (j % 2) * 0.065; x < x1; x += 0.13) { c.beginPath(); c.ellipse(x + 0.065, z + 0.045, 0.056, 0.038, 0, 0, TAU); c.stroke(); }
    }
  } else if (kind === 'sand') {
    for (let i = 0; i < W * H * 40; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(90,60,30,0.14)'; c.fillRect(x0 + r() * W, z0 + r() * H, 0.012, 0.008); }
    c.strokeStyle = 'rgba(120,80,40,0.12)'; c.lineWidth = 0.01;
    for (let i = 0; i < W * H * 2.5; i++) { const x = x0 + r() * W, z = z0 + r() * H, l = 0.2 + r() * 0.4; c.beginPath(); c.moveTo(x, z); c.quadraticCurveTo(x + l / 2, z - 0.03, x + l, z); c.stroke(); }
  } else if (kind === 'water') {
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 0.01;
    for (let i = 0; i < W * H * 7; i++) { const x = x0 + r() * W, z = z0 + r() * H, l = 0.08 + r() * 0.2; c.beginPath(); c.moveTo(x, z); c.quadraticCurveTo(x + l / 2, z - 0.02, x + l, z); c.stroke(); }
  } else if (kind === 'concrete') {
    c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 0.008;
    for (let x = Math.ceil(x0 / 0.9) * 0.9; x < x1; x += 0.9) { c.beginPath(); c.moveTo(x, z0); c.lineTo(x, z1); c.stroke(); }
    for (let z = Math.ceil(z0 / 0.9) * 0.9; z < z1; z += 0.9) { c.beginPath(); c.moveTo(x0, z); c.lineTo(x1, z); c.stroke(); }
    for (let i = 0; i < W * H * 14; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'; c.fillRect(x0 + r() * W, z0 + r() * H, 0.014, 0.01); }
  } else if (kind === 'field') {
    c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 0.012;
    for (let z = Math.ceil(z0 / 0.11) * 0.11; z < z1; z += 0.11) { c.beginPath(); c.moveTo(x0, z); c.lineTo(x1, z); c.stroke(); }
  } else if (kind === 'dirt') {
    for (let i = 0; i < W * H * 30; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'; c.fillRect(x0 + r() * W, z0 + r() * H, 0.012 + r() * 0.012, 0.008); }
  }
}

/**
 * The printed ground of one page, in world (x, z). The road runs across the spread under the car.
 * farKind / nearKind: grass | pavement | cobble | sand | water | concrete | field | dirt | none
 * roadKind: asphalt | dirt | cobble;  line: dash | edge | none;  kerb: a colour for red-and-white kerbs
 */
export function ground(s, g = {}) {
  const { far = '#93a06a', near = '#b3a878', road = '#5a5550', farKind = 'grass', nearKind = 'grass', roadKind = 'asphalt', line = 'dash', lineColor = '#efe4c6', kerb = null, seed = 3, R0 = -0.42, R1 = 0.42 } = g;
  const c = s.ctx, { x0, x1 } = s, W = x1 - x0, r = rng(seed);
  c.fillStyle = s.vgrad(-1.8, 1.8, [[0, far], [0.45, mix(far, near, 0.35)], [0.6, mix(far, near, 0.6)], [1, near]]);
  c.fillRect(x0, -1.8, W, 3.6);
  texture(s, farKind, x0, x1, -1.8, R0, far, r);
  texture(s, nearKind, x0, x1, R1, 1.8, near, r);
  c.fillStyle = road; c.fillRect(x0, R0, W, R1 - R0);
  if (roadKind === 'cobble') texture(s, 'cobble', x0, x1, R0, R1, road, r);
  else if (roadKind === 'dirt') {
    c.fillStyle = lighten(road, 0.16); c.fillRect(x0, -0.2, W, 0.1); c.fillRect(x0, 0.1, W, 0.1);
    c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x0, -0.21, W, 0.012); c.fillRect(x0, 0.2, W, 0.012);
    texture(s, 'dirt', x0, x1, R0, R1, road, r);
  } else {
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(x0, R0, W, 0.05); c.fillRect(x0, R1 - 0.05, W, 0.05);
    for (let i = 0; i < W * 30; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'; c.fillRect(x0 + r() * W, R0 + r() * (R1 - R0), 0.014, 0.01); }
    if (line === 'dash') {
      c.fillStyle = lineColor;
      for (let k = Math.floor(x0 / 0.6); k * 0.6 < x1; k++) { const a = Math.max(x0, k * 0.6 + 0.12); c.fillRect(a, -0.014, Math.min(0.3, x1 - a), 0.028); }
    }
    if (line === 'edge') { c.fillStyle = '#f3ead8'; c.fillRect(x0, R0 + 0.07, W, 0.02); c.fillRect(x0, R1 - 0.09, W, 0.02); }
  }
  if (kerb) {
    for (let k = Math.floor(x0 / 0.24); k * 0.24 < x1; k++) {
      const a = Math.max(x0, k * 0.24), b = Math.min(x1, k * 0.24 + 0.24);
      if (b <= a) continue;
      c.fillStyle = k % 2 ? '#f3ead8' : kerb;
      c.fillRect(a, R0 - 0.06, b - a, 0.06); c.fillRect(a, R1, b - a, 0.06);
    }
  }
}
