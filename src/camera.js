import { lookAt, multiply, normalize, perspective } from './math.js';

export const MIN_DISTANCE = 8.7;
export const MAX_DISTANCE = 23;
const DEFAULT_DISTANCE = 12.3;
const TARGET = [0, -0.28, 0];
const WHITE_DIRECTION = normalize([2.4, 9.6, 11.4]);

export class Camera {
  side = 'white';
  distance = DEFAULT_DISTANCE;

  zoom(deltaY) {
    this.distance = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, this.distance * Math.exp(deltaY * 0.0015)));
  }

  update(aspect) {
    const sign = this.side === 'white' ? 1 : -1;
    const fitDistance = this.distance * Math.max(1, 1.25 / aspect);
    const eye = [
      TARGET[0] + sign * WHITE_DIRECTION[0] * fitDistance,
      TARGET[1] + WHITE_DIRECTION[1] * fitDistance,
      TARGET[2] + sign * WHITE_DIRECTION[2] * fitDistance
    ];
    this.view = lookAt(eye, TARGET);
    this.projection = perspective(Math.PI / 4, aspect, 0.1, 100);
    this.pv = multiply(this.projection, this.view);
    return this.pv;
  }
}

export function bindCameraControls(canvas, buttons, camera, redraw) {
  for (const button of buttons) {
    button.addEventListener('click', () => {
      camera.side = button.dataset.view;
      for (const control of buttons) control.setAttribute('aria-pressed', String(control === button));
      redraw();
    });
  }
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1);
    camera.zoom(pixels);
    redraw();
  }, { passive: false });
}
