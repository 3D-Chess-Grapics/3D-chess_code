import { inside, sameSquare } from './board.js';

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

// Returns a reason for rejection, or null for an allowed basic move.
export function moveError(game, from, to) {
  if (!inside(from) || !inside(to)) return '체스판 안의 칸을 선택하세요.';
  const piece = game.at(from);
  if (piece?.color !== game.turn) return '현재 차례의 기물을 선택하세요.';
  if (sameSquare(from, to)) return '출발 칸과 도착 칸이 같습니다.';
  const target = game.at(to);
  if (target?.color === piece.color) return '도착 칸에 아군 기물이 있습니다.';

  const dr = to.row - from.row;
  const dc = to.col - from.col;
  const rowDistance = Math.abs(dr);
  const colDistance = Math.abs(dc);
  const straight = dr === 0 || dc === 0;
  const diagonal = rowDistance === colDistance;

  switch (piece.type) {
    case 'pawn': return pawnMove(game, from, piece, target, dr, dc);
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
