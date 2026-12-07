import { model, multiply } from './math.js';

export const BOARD_SIZE = 8;
export const BOARD_Y = 0;
export const squareCenter = ({ row, col }) => [col - 3.5, BOARD_Y, 3.5 - row];
export const squareName = ({ row, col }) => 'abcdefgh'[col] + (row + 1);
export const inside = ({ row, col }) =>
  Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
export const sameSquare = (a, b) => a.row === b.row && a.col === b.col;

export function createBoard(renderer) {
  const tile = renderer.createMesh([
    -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0, -0.5,
    -0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5
  ]);
  const edge = renderer.createMesh([
    -0.5, 0, 0, 0.5, 0, 0, 0.5, -1, 0,
    -0.5, 0, 0, 0.5, -1, 0, -0.5, -1, 0
  ]);
  const side = renderer.createMesh([
    0, 0, -0.5, 0, 0, 0.5, 0, -1, 0.5,
    0, 0, -0.5, 0, -1, 0.5, 0, -1, -0.5
  ]);
  const tiles = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const color = (row + col) % 2 === 0 ? [0.28, 0.36, 0.42] : [0.79, 0.72, 0.58];
      tiles.push({ matrix: model(...squareCenter({ row, col })), color });
    }
  }
  return { tile, edge, side, tiles };
}

export function drawBoard(renderer, board, pv, selected = null, checked = null) {
  const draw = (mesh, matrix, color) => renderer.draw(mesh, multiply(pv, matrix), color);
  for (const z of [-4.14, 4.14]) draw(board.edge, model(0, 0, z, 8.28, 0.32, 1), [0.27, 0.19, 0.13]);
  for (const x of [-4.14, 4.14]) draw(board.side, model(x, 0, 0, 1, 0.32, 8.28), [0.20, 0.14, 0.10]);
  draw(board.tile, model(0, -0.006, 0, 8.28, 1, 8.28), [0.43, 0.31, 0.20]);
  for (const { matrix, color } of board.tiles) draw(board.tile, matrix, color);
  function outline(square, color) {
    const [x, y, z] = squareCenter(square);
    for (const offset of [-0.45, 0.45]) {
      draw(board.tile, model(x + offset, y + 0.012, z, 0.07, 1, 0.97), color);
      draw(board.tile, model(x, y + 0.012, z + offset, 0.83, 1, 0.07), color);
    }
  }
  if (selected && (!checked || !sameSquare(selected, checked))) outline(selected, [1, 0.79, 0.35]);
  if (checked) outline(checked, [1, 0.34, 0.27]);
}
