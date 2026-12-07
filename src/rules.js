import { BOARD_SIZE, inside, sameSquare } from './board.js';
import { GameState, oppositeSide } from './state.js';

function pathClear(game, from, to, dr, dc) {
  const stepRow = Math.sign(dr);
  const stepCol = Math.sign(dc);
  let row = from.row + stepRow;
  let col = from.col + stepCol;
  while (row !== to.row || col !== to.col) {
    if (game.at({ row, col })) return false;
    row += stepRow;
    col += stepCol;
  }
  return true;
}

function pawnMove(game, from, piece, target, dr, dc) {
  const direction = piece.color === 'white' ? 1 : -1;
  const home = piece.color === 'white' ? 1 : 6;
  if (Math.abs(dc) === 1 && dr === direction && target) return null;
  if (dc !== 0 || (dr !== direction && (from.row !== home || dr !== 2 * direction))) {
    return '폰의 이동 방향 또는 거리가 맞지 않습니다.';
  }
  if (target || (dr === 2 * direction && game.at({ row: from.row + direction, col: from.col }))) {
    return '폰의 전진 경로가 막혔습니다.';
  }
  return null;
}

function patternError(game, piece, from, to) {
  const dr = to.row - from.row;
  const dc = to.col - from.col;
  const rowDistance = Math.abs(dr);
  const colDistance = Math.abs(dc);
  const straight = dr === 0 || dc === 0;
  const diagonal = rowDistance === colDistance;

  switch (piece.type) {
    case 'knight': return rowDistance * colDistance === 2 ? null : '나이트는 L자로 이동합니다.';
    case 'king': return Math.max(rowDistance, colDistance) === 1 ? null : '킹은 한 칸씩 이동합니다.';
    case 'rook':
      if (!straight) return '룩은 직선으로 이동합니다.';
      break;
    case 'bishop':
      if (!diagonal) return '비숍은 대각선으로 이동합니다.';
      break;
    case 'queen':
      if (!straight && !diagonal) return '퀸은 직선 또는 대각선으로 이동합니다.';
      break;
    default: return '알 수 없는 기물입니다.';
  }
  return pathClear(game, from, to, dr, dc) ? null : '이동 경로가 다른 기물로 막혔습니다.';
}

function attackedBy(game, square, color) {
  for (const piece of game.pieces.values()) {
    if (piece.color !== color || sameSquare(piece, square)) continue;
    if (piece.type === 'pawn') {
      const direction = piece.color === 'white' ? 1 : -1;
      if (square.row - piece.row === direction && Math.abs(square.col - piece.col) === 1) return true;
    } else if (!patternError(game, piece, piece, square)) {
      return true;
    }
  }
  return false;
}

function checkedKing(game, color) {
  for (const piece of game.pieces.values()) {
    if (piece.type === 'king' && piece.color === color) {
      return attackedBy(game, piece, oppositeSide(color)) ? piece : null;
    }
  }
  return null;
}

// Returns a rejection reason, or null when the move leaves the mover's king safe.
export function moveError(game, from, to) {
  if (!inside(from) || !inside(to)) return '체스판 안의 칸을 선택하세요.';
  const piece = game.at(from);
  if (piece?.color !== game.turn) return '현재 차례의 기물을 선택하세요.';
  if (sameSquare(from, to)) return '출발 칸과 도착 칸이 같습니다.';
  const target = game.at(to);
  if (target?.color === piece.color) return '도착 칸에 아군 기물이 있습니다.';
  if (target?.type === 'king') return '상대 킹은 잡을 수 없습니다.';

  const error = piece.type === 'pawn'
    ? pawnMove(game, from, piece, target, to.row - from.row, to.col - from.col)
    : patternError(game, piece, from, to);
  if (error) return error;

  const next = new GameState(game.pieces.values(), game.turn);
  next.commit({ id: piece.id, from, to, captureId: target?.id ?? null });
  return checkedKing(next, piece.color) ? '이동 후 킹이 공격받습니다.' : null;
}

function hasLegalMove(game) {
  for (const piece of game.pieces.values()) {
    if (piece.color !== game.turn) continue;
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (!moveError(game, piece, { row, col })) return true;
      }
    }
  }
  return false;
}

export function positionStatus(game) {
  const king = checkedKing(game, game.turn);
  const canMove = hasLegalMove(game);
  if (!canMove) return { kind: king ? 'checkmate' : 'stalemate', king };
  return { kind: king ? 'check' : 'playing', king };
}
