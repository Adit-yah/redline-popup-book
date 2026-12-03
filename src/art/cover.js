// The covers: deep teal cloth, a tachometer on the front, the sources on the back.
import { C } from './draw.js';

function cloth(s, color) {
  const c = s.ctx;
  c.fillStyle = color; s.rect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
  c.strokeStyle = 'rgba(255,255,255,0.04)'; c.lineWidth = 0.004;
  for (let y = s.y0; y < s.y1; y += 0.018) { c.beginPath(); c.moveTo(s.x0, y); c.lineTo(s.x1, y); c.stroke(); }
  c.strokeStyle = 'rgba(0,0,0,0.1)';
  for (let x = s.x0; x < s.x1; x += 0.018) { c.beginPath(); c.moveTo(x, s.y0); c.lineTo(x, s.y1); c.stroke(); }
}

/** A tachometer face: the sweep ends in the red, and the needle sits in it. */
function dial(s, cx, cz, R) {
  const c = s.ctx, a0 = Math.PI * 0.75, sweep = Math.PI * 1.5, red = Math.PI * 1.85;
  c.save(); c.lineCap = 'butt';
  c.strokeStyle = C.paper; c.lineWidth = R * 0.11;
  c.beginPath(); c.arc(cx, cz, R, a0, red); c.stroke();
  c.strokeStyle = '#d8402a';
  c.beginPath(); c.arc(cx, cz, R, red, a0 + sweep); c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = a0 + (sweep * i) / 10, hot = a >= red - 1e-6;
    c.strokeStyle = hot ? '#d8402a' : C.paper; c.lineWidth = R * 0.03;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 1.12, cz + Math.sin(a) * R * 1.12); c.lineTo(cx + Math.cos(a) * R * 1.26, cz + Math.sin(a) * R * 1.26); c.stroke();
  }
  const na = Math.PI * 1.97;
  c.strokeStyle = '#d8402a'; c.lineWidth = R * 0.045; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - Math.cos(na) * R * 0.18, cz - Math.sin(na) * R * 0.18); c.lineTo(cx + Math.cos(na) * R * 0.9, cz + Math.sin(na) * R * 0.9); c.stroke();
  c.fillStyle = C.paper; c.beginPath(); c.arc(cx, cz, R * 0.13, 0, 6.2832); c.fill();
  c.fillStyle = '#d8402a'; c.beginPath(); c.arc(cx, cz, R * 0.055, 0, 6.2832); c.fill();
  c.restore();
}

/** Front cover, drawn in world (x, z) with x in [0, W]; the top of the cover is the far edge. */
export function drawFrontCover(s, W, H) {
  const c = s.ctx, z0 = -H / 2, cx = W / 2;
  cloth(s, '#0e3338');
  c.strokeStyle = 'rgba(224,176,96,0.8)'; c.lineWidth = 0.014; c.strokeRect(0.2, z0 + 0.2, W - 0.4, H - 0.4);
  c.strokeStyle = 'rgba(224,176,96,0.32)'; c.lineWidth = 0.005; c.strokeRect(0.26, z0 + 0.26, W - 0.52, H - 0.52);
  dial(s, cx, -0.72, 0.62);
  s.text('REDLINE', cx, 0.64, { size: 0.5, weight: 700, align: 'center', color: C.paper, spacing: 0.04 });
  s.text('A POP-UP BOOK OF 24 CLASSIC CARS', cx, 0.92, { size: 0.08, weight: 600, align: 'center', color: '#e0b060', spacing: 0.03 });
  c.fillStyle = 'rgba(224,176,96,0.7)'; s.rect(cx - 0.5, 1.34, 1.0, 0.008);
  s.text('1886 — 1988', cx, 1.56, { size: 0.085, weight: 600, align: 'center', color: 'rgba(244,233,211,0.8)', spacing: 0.04 });
}

/** Back cover, drawn in world (x, z) with x in [-W, 0]. */
export function drawBackCover(s, W, H) {
  const c = s.ctx, z0 = -H / 2, cx = -W / 2;
  cloth(s, '#0e3338');
  c.strokeStyle = 'rgba(224,176,96,0.6)'; c.lineWidth = 0.01; c.strokeRect(-W + 0.2, z0 + 0.2, W - 0.4, H - 0.4);
  dial(s, cx, -0.95, 0.3);
  s.text('REDLINE', cx, -0.25, { size: 0.2, weight: 700, align: 'center', color: C.paper, spacing: 0.04 });
  s.para('Twenty-four classics, drawn as cut paper and folded to stand.', cx, 0.05, 2.1, { size: 0.1, italic: true, align: 'center', color: 'rgba(244,233,211,0.85)', line: 1.35 });
  s.para('Original drawings with no logos or badges. Facts from Wikipedia (CC BY-SA). Textures from ambientCG and Poly Haven (CC0). Type: Barlow Condensed and Crimson Pro (SIL OFL).', cx, 0.6, 2.2, { size: 0.075, align: 'center', color: 'rgba(244,233,211,0.66)', line: 1.4 });
  s.text('BUILT WITH THREE.JS', cx, H / 2 - 0.4, { size: 0.06, weight: 600, align: 'center', color: 'rgba(224,176,96,0.75)', spacing: 0.03 });
}

/** Spine, drawn with u across the spine width and v along its length. */
export function drawSpine(s, W) {
  const c = s.ctx;
  cloth(s, '#0e3338');
  c.save();
  c.translate(W / 2, 0); c.rotate(-Math.PI / 2);
  s.text('REDLINE', 0, 0.012, { size: 0.09, weight: 700, align: 'center', baseline: 'middle', color: C.paper, spacing: 0.04 });
  c.restore();
}
