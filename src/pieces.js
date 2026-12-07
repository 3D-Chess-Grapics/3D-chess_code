import { squareCenter } from './board.js';
import { model, multiply } from './math.js';

export function initialPieces() {
  const back = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  const pieces = [];
  for (const color of ['white', 'black']) {
    const backRow = color === 'white' ? 0 : 7;
    const pawnRow = color === 'white' ? 1 : 6;
    for (let col = 0; col < back.length; col++) {
      pieces.push({ id: color + '-back-' + col, type: back[col], color, row: backRow, col });
      pieces.push({ id: color + '-pawn-' + col, type: 'pawn', color, row: pawnRow, col });
    }
  }
  return pieces;
}

const colors = { white: [0.99, 0.91, 0.72], black: [0.38, 0.55, 0.68] };

export function drawPieces(renderer, meshes, pieces, pv, motion = null) {
  for (const piece of pieces) {
    const position = motion?.id === piece.id ? motion.position : squareCenter(piece);
    const facing = piece.color === 'white' ? 0 : Math.PI;
    const yaw = facing + (piece.type === 'knight' ? Math.PI / 4 : 0);
    const mvp = multiply(pv, model(...position, 1, 1, 1, yaw));
    for (const {mesh, shade} of meshes[piece.type]) {
      renderer.draw(mesh, mvp, colors[piece.color].map(channel => channel * shade));
    }
  }
}
