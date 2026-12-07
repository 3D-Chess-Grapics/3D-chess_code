// Column-major matrices for WebGL. multiply(a, b) applies b first.
export function multiply(a, b) {
  const result = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 4; k++) result[col * 4 + row] += a[k * 4 + row] * b[col * 4 + k];
    }
  }
  return result;
}

export function model(x, y, z, sx = 1, sy = 1, sz = 1) {
  return new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1]);
}

export function perspective(fov, aspect, near, far) {
  const scale = 1 / Math.tan(fov / 2);
  return new Float32Array([
    scale / aspect, 0, 0, 0, 0, scale, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, 2 * far * near / (near - far), 0
  ]);
}

export const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
export const subtract = (a, b) => a.map((value, index) => value - b[index]);
export const normalize = v => v.map(value => value / Math.hypot(...v));
export const cross = ([ax, ay, az], [bx, by, bz]) =>
  [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

export function lookAt(eye, target) {
  const z = normalize(subtract(eye, target));
  const x = normalize(cross([0, 1, 0], z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
  ]);
}
