import { BOARD_SIZE, inside } from './board.js';
import { initialPieces } from './pieces.js';

export const sideName = color => color === 'white' ? '백' : '흑';
export const oppositeSide = color => color === 'white' ? 'black' : 'white';

export class GameState {
  constructor(pieces = initialPieces(), turn = 'white') {
    this.board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
    this.pieces = new Map();
    this.turn = turn;
    for (const piece of pieces) {
      this.board[piece.row][piece.col] = piece.id;
      this.pieces.set(piece.id, { ...piece });
    }
  }

  at(square) {
    if (!inside(square)) return null;
    return this.pieces.get(this.board[square.row][square.col]) ?? null;
  }

  commit({ id, from, to, captureId }) {
    const piece = this.at(from);
    const occupant = this.at(to);
    if (!piece || piece.id !== id || piece.color !== this.turn ||
        !inside(to) || (occupant?.id ?? null) !== captureId ||
        occupant?.color === piece.color || occupant?.type === 'king') return false;

    this.board[from.row][from.col] = null;
    this.board[to.row][to.col] = id;
    Object.assign(piece, to);
    if (captureId) this.pieces.delete(captureId);
    this.turn = oppositeSide(this.turn);
    return true;
  }
}
