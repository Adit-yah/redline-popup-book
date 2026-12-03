// The book: 24 spreads, one car each. A spread is two printed pages, a sky arch, a wall of blocks, the car and its stand-ups.
import { C, FONT, card, pageSurface, rrect } from './draw.js';
import { skyWall, sceneWall, ground } from './scene.js';
import { makeCar } from './cars/kit.js';
import { CARS } from './cars/index.js';
import { scaled } from './cut.js';
import * as A from './props.js';
import * as B from './props2.js';
import { SCENES1 } from './scenes1.js';
import { SCENES2 } from './scenes2.js';
import { SCENES3 } from './scenes3.js';
import { SCENES4 } from './scenes4.js';

const PROPS = { ...A, ...B };
export const SPREADS = [...SCENES1, ...SCENES2, ...SCENES3, ...SCENES4];
export const LABELS = ['Cover', ...SPREADS.map((s, i) => String(i + 1)), 'Back'];
export const TITLES = SPREADS.map((s) => s.heading);

const CLOTH = '#0e3338', PAPER = '#f4e9d3';
const CARD = { x: -1.62, z: 1.5, w: 1.62, h: 0.9 };

// a car's sheets are traced once and reused if its spread is rebuilt
const cars = new Map();
const carOf = (k) => { let c = cars.get(k); if (!c) { c = makeCar(CARS[k]); cars.set(k, c); } return c; };

/** A small number plate printed at the foot of a page. */
function plate(s, x, text) {
  const c = s.ctx, w = 0.3, h = 0.15;
  c.fillStyle = 'rgba(14,51,56,0.92)'; c.fill(rrect(x - w / 2, 1.53, w, h, 0.03));
  c.strokeStyle = 'rgba(251,243,226,0.55)'; c.lineWidth = 0.005; c.stroke(rrect(x - w / 2 + 0.015, 1.545, w - 0.03, h - 0.03, 0.02));
  s.text(text, x, 1.607, { size: 0.085, weight: 600, align: 'center', baseline: 'middle', color: C.cream });
}

/** The place, printed on a dark ticket so that it reads on any ground. */
function place(s, text) {
  const c = s.ctx, xr = 2.43, size = 0.062, pad = 0.16;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = '600 ' + (size * s.scale) + 'px ' + FONT.display;
  if ('letterSpacing' in c) c.letterSpacing = (0.02 * s.scale) + 'px';
  const w = c.measureText(text).width / s.scale;
  c.restore();
  c.fillStyle = 'rgba(14,51,56,0.92)'; c.fill(rrect(xr - w - pad, 1.53, w + pad, 0.15, 0.03));
  s.text(text, xr - pad / 2, 1.607, { size, weight: 600, align: 'right', baseline: 'middle', spacing: 0.02, color: C.cream });
}

function credits(s) {
  const c = s.ctx, x = 0.32, z = 0.98, w = 1.56, h = 0.74;
  c.fillStyle = 'rgba(251,243,226,0.94)'; c.fill(rrect(x, z, w, h, 0.03));
  c.strokeStyle = 'rgba(14,51,56,0.55)'; c.lineWidth = 0.006; c.stroke(rrect(x + 0.03, z + 0.03, w - 0.06, h - 0.06, 0.02));
  s.text('SOURCES', x + 0.09, z + 0.15, { size: 0.07, weight: 700, color: C.red, spacing: 0.026 });
  const lines = [
    'Facts: Wikipedia contributors (CC BY-SA 4.0)',
    'Paper grain: ambientCG Paper001 (CC0)',
    'Table: Poly Haven wood_table_001 (CC0)',
    'Type: Barlow Condensed, Crimson Pro (OFL)',
    'Drawings: original, made for this book',
  ];
  lines.forEach((t, i) => s.text(t, x + 0.09, z + 0.275 + i * 0.088, { size: 0.058, font: 'body', color: '#3d2a20' }));
}

/** Keyline, page numbers and the place, printed over the ground. */
function furniture(sL, sR, k) {
  const last = k === SPREADS.length - 1;
  for (const [s, a, b] of [[sL, -2.9, 0], [sR, 0, 2.9]]) {
    const c = s.ctx;
    c.strokeStyle = 'rgba(251,243,226,0.5)'; c.lineWidth = 0.008;
    c.strokeRect(a + 0.1, -1.7, b - a - 0.2, 3.4);
  }
  if (k > 0) plate(sL, -2.64, String(2 * k));
  if (!last) {
    plate(sR, 2.64, String(2 * k + 1));
    place(sR, SPREADS[k].place);
  } else credits(sR);
}

/** Paint and raise spread k. Returns false if it was already built. */
export function buildSpread(book, k) {
  const sp = SPREADS[k], last = k === SPREADS.length - 1, { pageW: W, pageH: H, coverW } = book;
  const half = { z0: -H / 2, z1: H / 2 };
  // the first and last spreads show the inside covers, which are a little larger than the pages
  const sL = pageSurface({ x0: k === 0 ? -coverW : -W, x1: 0, ...half }, { x0: -W, x1: 0, ...half });
  const sR = pageSurface({ x0: 0, x1: last ? coverW : W, ...half }, { x0: 0, x1: W, ...half });
  sL.beginPage(CLOTH, PAPER); sR.beginPage(CLOTH, PAPER);
  ground(sL, sp.ground); ground(sR, sp.ground);
  furniture(sL, sR, k);
  sL.endPage(); sR.endPage();
  sL.grain(0.1); sR.grain(0.1);
  return book.buildSpread(k, (api, setPages) => {
    setPages(sL.canvas, sR.canvas);
    api.wall(skyWall(sp.sky));
    api.wall(sceneWall(sp.wall));
    const car = carOf(k);
    // open-wheel cars that draw their wheels on the front sheet set back: false
    if (CARS[k].back !== false) api.wall(car.wall('back'));
    api.wall(car.wall('body'));
    for (const [name, opts, x, z, o = {}] of sp.props) {
      const piece = scaled(PROPS[name](opts), o.s);
      api.standup({ page: x < 0 ? 'L' : 'R', x, z, w: piece.w, h: piece.h, outline: piece.outline, holes: piece.holes, draw: piece.draw, glows: piece.glows, lean: o.lean, strut: o.strut });
    }
    api.standup({ page: 'L', ...CARD, profile: () => CARD.h, lean: 0.42, strut: false, draw: (s) => card(s, CARD.w, CARD.h, { kicker: sp.kicker, heading: sp.heading, body: sp.body }) });
  });
}
