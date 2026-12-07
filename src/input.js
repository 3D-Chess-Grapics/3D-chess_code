import { pickSquare } from './picking.js';

export function bindBoardInput(canvas, camera, onSquare) {
  canvas.addEventListener('click', event => {
    if (event.button !== 0) return;
    const bounds = canvas.getBoundingClientRect();
    onSquare(pickSquare(event.clientX, event.clientY, bounds, camera.pv));
  });
}
