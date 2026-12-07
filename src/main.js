import { Renderer } from './renderer.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');
try {
  const renderer = new Renderer(canvas);
  const triangle = renderer.createMesh([-0.53, -0.46, 0, 0.53, -0.46, 0, 0, 0.58, 0]);
  const draw = () => {
    const aspect = renderer.beginFrame();
    renderer.draw(triangle, [
      1 / aspect, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ], [0.89, 0.73, 0.43]);
  };
  new ResizeObserver(draw).observe(canvas);
  draw();
  status.textContent = '삼각형 출력 · WebGL 및 깊이 검사 활성화';
} catch (error) {
  status.textContent = error.message;
  console.error(error);
}
