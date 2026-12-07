import { BOARD_Y, inside } from './board.js';
import { inverse, normalize, subtract, transform } from './math.js';

export function pickSquare(clientX, clientY, bounds, pv) {
  if (!bounds.width || !bounds.height) return null;
  const u = (clientX - bounds.left) / bounds.width;
  const v = (clientY - bounds.top) / bounds.height;
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return null;
  const x = 2 * u - 1;
  const y = 1 - 2 * v;
  const unproject = inverse(pv);
  if (!unproject) return null;

  const world = z => {
    const [wx, wy, wz, w] = transform(unproject, [x, y, z, 1]);
    return [wx / w, wy / w, wz / w];
  };
  const near = world(-1);
  const far = world(1);
  const direction = normalize(subtract(far, near));
  if (Math.abs(direction[1]) < 1e-8) return null;

  const t = (BOARD_Y - near[1]) / direction[1];
  if (t < 0) return null;
  const boardX = near[0] + t * direction[0];
  const boardZ = near[2] + t * direction[2];
  const square = { row: Math.floor(4 - boardZ), col: Math.floor(boardX + 4) };
  return inside(square) ? square : null;
}
