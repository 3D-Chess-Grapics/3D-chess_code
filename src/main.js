import { Renderer } from './renderer.js';
import { createBoard, drawBoard } from './board.js';
import { lookAt, multiply, perspective } from './math.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');
try {
  const renderer = new Renderer(canvas);
  const board = createBoard(renderer);

  const draw = () => {
    const aspect = renderer.beginFrame();
    const pv = multiply(perspective(Math.PI / 4, aspect, 0.1, 100), lookAt([0, 8.6, 10.9], [0, 0.15, 0]));
    drawBoard(renderer, board, pv);
  
  };
  new ResizeObserver(draw).observe(canvas);
  draw();
  status.textContent = '64칸 · a1은 백 시점 왼쪽 아래의 어두운 칸';
} catch (error) {
  status.textContent = error.message;
  console.error(error);
}
