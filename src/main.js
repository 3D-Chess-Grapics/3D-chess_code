import { MOVE_DURATION } from './animation.js';
import { createBoard, drawBoard } from './board.js';
import { Camera, bindCameraControls } from './camera.js';
import { createCoordinates } from './coordinates.js';
import { Controller } from './controller.js';
import { bindBoardInput } from './input.js';
import { createPieceMeshes } from './meshes.js';
import { drawPieces } from './pieces.js';
import { Renderer } from './renderer.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');

try {
  const renderer = new Renderer(canvas);
  const board = createBoard(renderer);
  const meshes = createPieceMeshes(renderer);
  const camera = new Camera();
  const controller = new Controller();
  const drawCoordinates = createCoordinates(document.querySelector('.coordinates'));
  let frame = null;

  function redraw(time = performance.now()) {
    const motion = controller.advance(time);
    const pv = camera.update(renderer.beginFrame());
    drawBoard(renderer, board, pv, controller.selected, controller.position.king);
    drawPieces(renderer, meshes, controller.pieces, pv, motion);
    drawCoordinates(pv, camera.side);
    const message = controller.status;
    if (status.textContent !== message) status.textContent = message;
    status.dataset.position = controller.position.kind;
    canvas.dataset.phase = controller.phase;
    if (controller.pending && frame === null) frame = requestAnimationFrame(tick);
  }

  function tick(time) {
    frame = null;
    redraw(time);
  }

  bindCameraControls(canvas, document.querySelectorAll('[data-view]'), camera, () => redraw());
  bindBoardInput(canvas, camera, square => {
    controller.click(square, performance.now(), MOVE_DURATION);
    redraw();
  });
  new ResizeObserver(() => redraw()).observe(canvas);
  redraw();
} catch (error) {
  status.textContent = error.message;
  console.error(error);
}
