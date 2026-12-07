import { transform } from './math.js';

export function createCoordinates(layer) {
  const files = [...'abcdefgh'];
  const ranks = Array.from({ length: 8 }, (_, i) => String(i + 1));
  const labels = [...files, ...ranks].map(text => {
    const span = document.createElement('span');
    span.textContent = text;
    layer.append(span);
    return span;
  });

  return (pv, side) => {
    const sign = side === 'white' ? 1 : -1;
    for (const [index, label] of labels.entries()) {
      const isFile = index < files.length;
      const x = isFile ? index - 3.5 : -4.55 * sign;
      const z = isFile ? 4.36 * sign : 3.5 - (index - files.length);
      const [cx, cy, , w] = transform(pv, [x, 0, z, 1]);
      label.style.left = ((cx / w + 1) * 50) + '%';
      label.style.top = ((1 - cy / w) * 50) + '%';
    }
  };
}
