// The table top (Poly Haven wood_table_001, CC0) and the paper grain (ambientCG Paper001, CC0).
import * as THREE from 'three';

/** The wood, tiled across the table. ready resolves once the image is in (false if it failed). */
export function tableTexture(url) {
  let done;
  const ready = new Promise((r) => { done = r; });
  const t = new THREE.TextureLoader().load(url, () => done(true), undefined, () => done(false));
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  t.anisotropy = 8;
  return { texture: t, ready };
}

/**
 * The grain image as a small tile of mid-grey fibres. Overlay blending leaves mid-grey alone, so normalising
 * the image this way adds texture without shifting the printed colours.
 */
export function grainCanvas(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const n = 256, c = document.createElement('canvas');
      c.width = c.height = n;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n), px = d.data;
      let sum = 0;
      for (let i = 0; i < px.length; i += 4) sum += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      const mean = sum / (px.length / 4) || 128;
      for (let i = 0; i < px.length; i += 4) {
        const v = Math.max(0, Math.min(255, 128 + (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2] - mean) * 2.2));
        px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      resolve(c);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}
