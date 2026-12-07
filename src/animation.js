import { squareCenter } from './board.js';

export const MOVE_DURATION = 460;

export function sampleMove(move, now) {
  const from = squareCenter(move.from);
  const to = squareCenter(move.to);
  const progress = Math.max(0, Math.min(1, (now - move.start) / move.duration));
  const position = from.map((value, i) => (1 - progress) * value + progress * to[i]);
  return { id: move.id, position, done: progress === 1 };
}
