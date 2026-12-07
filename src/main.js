import { Renderer } from './renderer.js';
import { createBoard, drawBoard } from './board.js';
import { Camera, bindCameraControls } from './camera.js';
import { createPieceMeshes } from './meshes.js';
import { drawPieces, initialPieces } from './pieces.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');

try {
  const renderer = new Renderer(canvas);
  const board = createBoard(renderer);
  const meshes = createPieceMeshes(renderer);
  const pieces = initialPieces();
  const camera = new Camera();
  const draw = () => {
    const pv = camera.update(renderer.beginFrame());
    drawBoard(renderer, board, pv);
    drawPieces(renderer, meshes, pieces, pv);
    status.textContent = (camera.side === 'white' ? '백' : '흑') + ' 시점 · 카메라 거리 ' + camera.distance.toFixed(1);
  };
  bindCameraControls(canvas, document.querySelectorAll('[data-view]'), camera, draw);
  new ResizeObserver(draw).observe(canvas);
  draw();
} catch (error) {
  status.textContent = error.message;
  console.error(error);
}
