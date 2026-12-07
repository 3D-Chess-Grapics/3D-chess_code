import test from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, squareCenter } from '../src/board.js';
import { Camera, MIN_DISTANCE, MAX_DISTANCE } from '../src/camera.js';
import { Controller } from '../src/controller.js';
import { transform } from '../src/math.js';
import { pickSquare } from '../src/picking.js';
import { initialPieces } from '../src/pieces.js';
import { moveError } from '../src/rules.js';
import { GameState } from '../src/state.js';

const sq = name => ({ row: Number(name[1]) - 1, col: 'abcdefgh'.indexOf(name[0]) });
const piece = (id, type, color, name) => ({ id, type, color, ...sq(name) });
const move = (game, from, to) => moveError(game, sq(from), sq(to));
const click = (controller, name, time) => controller.click(sq(name), time, 400);

test('64 alternating tiles and 32 pieces at standard start positions', () => {
  const board = createBoard({ createMesh: vertices => vertices });
  assert.equal(board.tiles.length, 64);
  assert.equal(board.tile.length, 18);
  assert.ok(board.tiles[0].color[0] < board.tiles[1].color[0]);
  assert.deepEqual(squareCenter(sq('a1')), [-3.5, 0, 3.5]);
  const game = new GameState();
  assert.equal(game.turn, 'white');
  const sides = ['white', 'black'];
  for (const [side, color] of sides.entries()) {
    const pieces = initialPieces().filter(p => p.color === color);
    assert.equal(pieces.length, 16);
    for (const [col, type] of ['rook','knight','bishop','queen','king','bishop','knight','rook'].entries()) {
      assert.equal(game.at({ row: side ? 7 : 0, col }).type, type);
      assert.equal(game.at({ row: side ? 6 : 1, col }).type, 'pawn');
    }
  }
});

test('perspective depth, consistent pixel scale and zoom clamps', () => {
  const camera = new Camera();
  camera.zoom(-10000);
  assert.equal(camera.distance, MIN_DISTANCE);
  camera.zoom(10000);
  assert.equal(camera.distance, MAX_DISTANCE);
  for (const aspect of [0.85, 1.75]) {
    camera.update(aspect);
    const screenSize = (point, viewport, axis) => {
      const p = transform(camera.projection, [...point, 1]);
      return p[axis] / p[3] * viewport;
    };
    for (const z of [-5, -12]) {
      assert.ok(Math.abs(screenSize([1,0,z], 600 * aspect, 0) - screenSize([0,1,z], 600, 1)) < 1e-4);
    }
    assert.ok(screenSize([1,0,-5], 600 * aspect, 0) > screenSize([1,0,-12], 600 * aspect, 0));
  }
});

test('ray casting finds each square at both views with zoom and CSS resizing', () => {
  const camera = new Camera();
  for (const side of ['white','black']) {
    camera.side = side;
    for (const distance of [12.3, 17, MAX_DISTANCE]) {
      camera.distance = distance;
      for (const [width,height] of [[1040,630],[360,400]]) {
        const bounds = { left: 23, top: 117, width, height };
        const pv = camera.update(width / height);
        const pick = world => {
          const [x,y,,w] = transform(pv, [...world,1]);
          return pickSquare(bounds.left + (x/w + 1) * width/2, bounds.top + (1 - y/w) * height/2, bounds, pv);
        };
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            assert.deepEqual(pick(squareCenter({row,col})), {row,col});
          }
        }
        assert.equal(pick([4.2,0,0]), null);
      }
    }
  }
});

test('all six movement rules, allied squares and blocking pieces', () => {
  const valid = { rook:['d7','a4'], bishop:['g7','a1'], queen:['d7','g7'], knight:['f5','e2'], king:['e5','c4'], pawn:['d5'] };
  const invalid = { rook:'e5', bishop:'d5', queen:'f5', knight:'d6', king:'d6', pawn:'e5' };
  for (const type of Object.keys(valid)) {
    const game = new GameState([piece('mover',type,'white','d4')]);
    for (const to of valid[type]) assert.equal(move(game, 'd4', to), null, type + ' ' + to);
    assert.ok(move(game, 'd4', invalid[type]), type);
  }
  const game = new GameState();
  assert.match(move(game, 'a1', 'a3'), /막혔/);
  assert.match(move(game, 'a1', 'a2'), /아군/);
  assert.match(move(game, 'a7', 'a6'), /차례/);
  assert.equal(move(game, 'b1', 'c3'), null);
  assert.equal(move(game, 'e2', 'e4'), null);
  const blocked = new GameState([
    piece('white-pawn','pawn','white','e2'),
    piece('block','pawn','black','e3'),
    piece('capture','pawn','black','d3')
  ]);
  assert.ok(move(blocked, 'e2', 'e4'));
  assert.ok(move(blocked, 'e2', 'e3'));
  assert.equal(move(blocked, 'e2', 'd3'), null);
  const black = new GameState([piece('black-pawn','pawn','black','d7')], 'black');
  assert.equal(move(black, 'd7', 'd5'), null);
  assert.ok(move(black, 'd7', 'd8'));
});

test('selection, lock, atomic turn change and piece removal', () => {
  const c = new Controller();
  click(c, 'e2', 0);
  click(c, 'd2', 1);
  assert.deepEqual(c.selected, sq('d2'));
  click(c, 'd2', 2);
  assert.equal(c.phase, 'IDLE');
  click(c, 'e2', 3);
  click(c, 'e4', 10);
  click(c, 'b1', 210);
  assert.equal(c.phase, 'ANIMATING');
  assert.deepEqual(c.advance(210).position, [0.5,0,1.5]);
  assert.ok(c.game.at(sq('e2')));
  assert.equal(c.game.at(sq('e4')), null);
  assert.equal(c.game.turn, 'white');
  c.advance(410);
  assert.equal(c.game.turn, 'black');
  click(c, 'd7', 420);
  click(c, 'd5', 430);
  c.advance(830);
  const captured = c.game.at(sq('d5')).id;
  click(c, 'e4', 840);
  click(c, 'd5', 850);
  c.advance(1100);
  assert.ok(c.game.pieces.has(captured));
  assert.equal(c.game.turn, 'white');
  c.advance(1250);
  assert.equal(c.game.turn, 'black');
  assert.equal(c.game.pieces.has(captured), false);
  assert.equal(c.game.pieces.size, 31);
  assert.equal(c.game.at(sq('e4')), null);
  assert.equal(c.game.at(sq('d5')).color, 'white');
  assert.equal(c.phase, 'IDLE');
});
