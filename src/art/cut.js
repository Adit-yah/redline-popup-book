// A stand-up cut to its own outline: painted once as artwork, once as a mask, then traced.
import { makeSurface } from './draw.js';
import { Ink } from './cars/kit.js';
import { tracePiece } from '../lib/trace.js';

const cache = new Map();

/**
 * paint(P) draws a piece in its own coordinates: x in [-w/2, w/2], y in [0, h].
 * P.shape() is the paper, P.fill() is print only and P.erase() cuts a hole.
 * The same paint runs for the artwork and for the mask, so the knife follows the drawing.
 */
export function cutPiece(key, w, h, paint, { step = 0.006, tol = 0.002 } = {}) {
  let piece = cache.get(key);
  if (piece) return piece;
  const bounds = { x0: -w / 2, y0: 0, x1: w / 2, y1: h };
  const mask = makeSurface(bounds.x0, 0, bounds.x1, h, { ppu: 200 });
  mask.begin();
  paint(new Ink(mask, { mask: true }));
  const cut = tracePiece(mask.canvas, bounds, { step, tol });
  piece = { w, h, outline: cut.outer, holes: cut.holes, paint, draw: (s) => { paint(new Ink(s)); s.grain(0.09); } };
  cache.set(key, piece);
  return piece;
}

/** The same piece at another size: the cut line and the artwork are both scaled. */
export function scaled(piece, k) {
  if (!k || k === 1) return piece;
  const sc = (loop) => loop && loop.map((p) => [p[0] * k, p[1] * k]);
  return {
    ...piece, w: piece.w * k, h: piece.h * k, outline: sc(piece.outline), holes: piece.holes.map(sc),
    draw: (s) => { const c = s.ctx; c.save(); c.scale(k, k); piece.paint(new Ink(s)); c.restore(); s.grain(0.09); },
  };
}
