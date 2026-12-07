import { sampleMove } from './animation.js';
import { sameSquare, squareName } from './board.js';
import { moveError } from './rules.js';
import { GameState, sideName } from './state.js';

export class Controller {
  game = new GameState();
  selected = null;
  pending = null;
  message = '움직일 백 기물을 선택하세요.';

  get phase() {
    if (this.pending) return 'ANIMATING';
    return this.selected ? 'SELECTED' : 'IDLE';
  }

  get pieces() {
    return this.game.pieces.values();
  }

  get turnLabel() {
    return sideName(this.game.turn) + ' 차례';
  }

  click(square, now, duration) {
    if (!square || this.pending) return;
    if (this.selected && sameSquare(this.selected, square)) {
      this.selected = null;
      this.message = '선택을 취소했습니다.';
      return;
    }
    const target = this.game.at(square);
    if (target?.color === this.game.turn) {
      this.selected = square;
      this.message = squareName(square) + ' 선택 · 도착 칸을 클릭하세요.';
      return;
    }
    if (!this.selected) {
      this.message = '현재 차례의 기물을 선택하세요.';
      return;
    }
    const error = moveError(this.game, this.selected, square);
    if (error) {
      this.message = error;
      return;
    }
    this.pending = {
      id: this.game.at(this.selected).id,
      captureId: target?.id ?? null,
      from: this.selected,
      to: square,
      start: now,
      duration
    };
    this.message = squareName(this.selected) + ' → ' + squareName(square) + ' 이동 중';
  }

  advance(now) {
    if (!this.pending) return null;
    const motion = sampleMove(this.pending, now);
    if (!motion.done) return motion;
    const { from, to, captureId } = this.pending;
    const committed = this.game.commit(this.pending);
    this.pending = null;
    this.selected = null;
    this.message = committed
      ? squareName(from) + ' → ' + squareName(to) + (captureId ? ' 잡기 완료' : ' 이동 완료')
      : '보드 상태가 바뀌어 이동을 취소했습니다.';
    return null;
  }
}
