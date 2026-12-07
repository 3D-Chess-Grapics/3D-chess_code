import { createProgram } from './shaders.js';

export class Renderer {
  constructor(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true });
    if (!gl) throw new Error('이 브라우저에서 WebGL을 시작할 수 없습니다.');
    this.canvas = canvas;
    this.gl = gl;
    const program = createProgram(gl);
    gl.useProgram(program);
    this.position = gl.getAttribLocation(program, 'aPosition');
    this.mvp = gl.getUniformLocation(program, 'uMvp');
    this.color = gl.getUniformLocation(program, 'uColor');
    gl.enableVertexAttribArray(this.position);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.125, 0.17, 0.22, 1);
  }

  createMesh(vertices) {
    const { gl } = this;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    return { buffer, count: vertices.length / 3 };
  }

  beginFrame() {
    const { canvas, gl } = this;
    const bounds = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(bounds.width * dpr));
    const height = Math.max(1, Math.round(bounds.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    return width / height;
  }

  draw(mesh, mvp, color) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
    gl.vertexAttribPointer(this.position, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(this.mvp, false, mvp);
    gl.uniform3fv(this.color, color);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }
}
