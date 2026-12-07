import { sampleMove } from './animation.js';
import { sameSquare, squareName } from './board.js';
import { initialPieces } from './pieces.js';

export class Controller {
  pieces = initialPieces();
  selected = null;
  pending = null;
  message = '시험할 기물을 선택하세요.';

  get phase() {
    if (this.pending) return 'ANIMATING';
    return this.selected ? 'SELECTED' : 'IDLE';
  }

  click(square, now, duration) {
    if (!square || this.pending) return;
    if (this.selected && sameSquare(this.selected, square)) {
      this.selected = null;
      this.message = '선택을 취소했습니다.';
      return;
    }
    const piece = this.pieces.find(candidate => sameSquare(candidate, square));
    if (piece) {
      this.selected = square;
      this.message = squareName(square) + ' 선택 · 도착 칸을 클릭하세요.';
      return;
    }
    if (this.selected) {
      const { id } = this.pieces.find(candidate => sameSquare(candidate, this.selected));
      this.pending = { id, from: this.selected, to: square, start: now, duration };
      this.message = squareName(this.selected) + ' → ' + squareName(square) + ' 이동 중';
    }
  }

  advance(now) {
    if (!this.pending) return null;
    const motion = sampleMove(this.pending, now);
    if (!motion.done) return motion;
    const { id, from, to } = this.pending;
    Object.assign(this.pieces.find(piece => piece.id === id), to);
    this.pending = null;
    this.selected = null;
    this.message = squareName(from) + ' → ' + squareName(to) + ' 이동 완료';
    return null;
  }
}
