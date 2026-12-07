import { Renderer } from './renderer.js';
import { createBoard, drawBoard, squareName } from './board.js';
import { Camera, bindCameraControls } from './camera.js';
import { createPieceMeshes } from './meshes.js';
import { drawPieces, initialPieces } from './pieces.js';

import { bindBoardInput } from './input.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');

try {
  const renderer = new Renderer(canvas);
  const board = createBoard(renderer);
  const meshes = createPieceMeshes(renderer);
  const pieces = initialPieces();
  const camera = new Camera();
  let chosen = null;
  const draw = () => {
    const pv = camera.update(renderer.beginFrame());
    drawBoard(renderer, board, pv, chosen);
    drawPieces(renderer, meshes, pieces, pv);
    status.textContent = chosen ? '선택한 칸 ' + squareName(chosen) : '체스판의 칸을 클릭하세요.';
  };
  bindCameraControls(canvas, document.querySelectorAll('[data-view]'), camera, draw);
  bindBoardInput(canvas, camera, square => {
    chosen = square;
    draw();
  });
  new ResizeObserver(draw).observe(canvas);
  draw();
} catch (error) {
  status.textContent = error.message;
  console.error(error);
}
