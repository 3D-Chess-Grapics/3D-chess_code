// Mesh groups carry slightly different solid colors so edges read clearly
// without requiring textures or an external 3D model.
function lathe(profile, segments = 24) {
  const groups = [[], [], [], []];
  const point = ([y, radius], angle) => [radius * Math.cos(angle), y, radius * Math.sin(angle)];
  for (let i = 0; i < segments; i++) {
    const angle = i * 2 * Math.PI / segments;
    const next = (i + 1) * 2 * Math.PI / segments;
    const lighting = Math.cos((angle + next) / 2 - 1.9);
    const group = groups[Math.min(3, Math.floor((lighting + 1) * 2))];
    for (let j = 1; j < profile.length; j++) {
      const a = point(profile[j - 1], angle);
      const b = point(profile[j - 1], next);
      const c = point(profile[j], next);
      const d = point(profile[j], angle);
      group.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return groups.map((vertices, index) => ({ vertices, shade: [0.65, 0.76, 0.89, 1][index] }));
}

function box(x, y, z, width, height, depth) {
  const vertices = [];
  const points = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]
    .map(([a,b,c]) => [x + (a - 0.5) * width, y + b * height, z + (c - 0.5) * depth]);
  for (const face of [[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[3,2,6,7],[0,1,5,4]]) {
    const [a,b,c,d] = face.map(index => points[index]);
    vertices.push(...a,...b,...c,...a,...c,...d);
  }
  return { vertices, shade: 0.94 };
}

function knightHead() {
  // Side outline in (Z, Y), extruded along X.
  const outline = [[-0.14,0.3],[0.19,0.36],[0.2,0.82],[0.11,1.02],[-0.15,0.91],[-0.31,0.72],[-0.29,0.62],[-0.15,0.59]];
  const verticesAt = x => outline.map(([z,y]) => [x,y,z]);
  const left = verticesAt(-0.145);
  const right = verticesAt(0.145);
  const sides = [];
  const rim = [];
  for (let i = 1; i < outline.length - 1; i++) {
    const a = (i + 2) % outline.length;
    const b = (i + 3) % outline.length;
    sides.push(...left[2], ...left[a], ...left[b], ...right[2], ...right[a], ...right[b]);
  }
  for (let i = 0; i < outline.length; i++) {
    const n = (i + 1) % outline.length;
    rim.push(...left[i], ...right[i], ...right[n], ...left[i], ...right[n], ...left[n]);
  }
  return [{vertices:sides,shade:0.86}, {vertices:rim,shade:0.98}];
}

const base = [[0,0.31],[0.055,0.35],[0.12,0.34],[0.16,0.28],[0.22,0.24]];
const pawn = [...base,[0.32,0.13],[0.53,0.105],[0.55,0.18],[0.6,0.15],[0.62,0.10],
  [0.65,0.16],[0.72,0.177],[0.8,0.145],[0.855,0.075],[0.865,0]];
const rook = [...base,[0.32,0.22],[0.72,0.20],[0.76,0.29],[0.92,0.29],[0.92,0]];
const bishop = [...base,[0.34,0.13],[0.7,0.11],[0.74,0.21],[0.8,0.14],
  [0.87,0.195],[1.00,0.14],[1.14,0.03],[1.17,0]];
const queen = [...base,[0.37,0.16],[0.88,0.12],[0.92,0.21],[0.99,0.18],[1.14,0.27],[1.16,0]];
const king = [...base,[0.34,0.18],[0.86,0.13],[0.9,0.24],[0.97,0.21],[1.08,0.18],[1.12,0.10],[1.12,0]];

export function createPieceMeshes(renderer) {
  const rookTop = Array.from({length: 4}, (_, index) => {
    const angle = Math.PI * index / 2 + Math.PI / 4;
    return box(Math.cos(angle) * 0.212, 0.91, Math.sin(angle) * 0.212, 0.16, 0.12, 0.16);
  });
  const crown = Array.from({length: 6}, (_, index) => {
    const angle = Math.PI * index / 3;
    return box(Math.cos(angle) * 0.208, 1.14, Math.sin(angle) * 0.208, 0.085, 0.14, 0.085);
  });
  const types = {
    pawn: lathe(pawn),
    rook: [...lathe(rook), ...rookTop],
    knight: [...lathe([...base,[0.28,0.22],[0.34,0.18],[0.34,0]]), ...knightHead()],
    bishop: [...lathe(bishop), box(-0.015, 1.14, 0, 0.085, 0.07, 0.085)],
    queen: [...lathe(queen), ...crown],
    king: [...lathe(king), box(0, 1.1, 0, 0.105, 0.35, 0.11), box(0, 1.26, 0, 0.32, 0.095, 0.11)]
  };
  return Object.fromEntries(Object.entries(types).map(([type, groups]) =>
    [type, groups.map(({ vertices, shade }) => ({mesh: renderer.createMesh(vertices), shade}))]));
}
