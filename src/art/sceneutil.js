// Helpers shared by the scene data files.

/** A start gantry for the scene wall: posts, a centre post on the crease, and a chequered beam with lights. */
export function gantryBlock(x0, x1, h, o = {}) {
  const { fill = '#3a3a40', post = 0.12, beam = 0.32, lights = '#ff5a4a', checker = '#f3ead8' } = o;
  const w = x1 - x0, cx = (x0 + x1) / 2, yb = h - beam;
  const top = (x) => (x >= x0 && x <= x1 ? h : 0);
  const holes = [
    [[x0 + post, 0.03], [cx - post / 2, 0.03], [cx - post / 2, yb - 0.02], [x0 + post, yb - 0.02]],
    [[cx + post / 2, 0.03], [x1 - post, 0.03], [x1 - post, yb - 0.02], [cx + post / 2, yb - 0.02]],
  ];
  const paint = (s) => {
    const c = s.ctx;
    c.fillStyle = fill;
    s.rect(x0, 0, post, h); s.rect(x1 - post, 0, post, h); s.rect(cx - post / 2, 0, post, h);
    s.rect(x0, yb, w, beam);
    const n = Math.round(w / 0.1), t = w / n;
    c.fillStyle = checker;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) s.rect(x0 + i * t, yb + beam * 0.5 + j * beam * 0.25, t, beam * 0.25);
    for (let i = 0; i < 6; i++) {
      const x = x0 + (w * (i + 0.5)) / 6;
      if (Math.abs(x - cx) < post) continue;
      c.fillStyle = '#1a1210'; c.beginPath(); c.arc(x, yb + beam * 0.26, beam * 0.17, 0, 6.2832); c.fill();
      c.fillStyle = i % 2 ? lights : '#ffb04a'; c.beginPath(); c.arc(x, yb + beam * 0.26, beam * 0.11, 0, 6.2832); c.fill();
    }
  };
  return { x0, x1, top, paint, holes };
}
