export const SHAPES = [
  {
    id: 'single',
    cells: [[0, 0]],
    color: '#ffd166'
  },
  {
    id: 'square2',
    cells: [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1]
    ],
    color: '#06d6a0'
  },
  {
    id: 'line3h',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0]
    ],
    color: '#118ab2'
  },
  {
    id: 'line4h',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0]
    ],
    color: '#8338ec'
  },
  {
    id: 'line4v',
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3]
    ],
    color: '#3a86ff'
  },
  {
    id: 'l3',
    cells: [
      [0, 0],
      [0, 1],
      [1, 1]
    ],
    color: '#ef476f'
  },
  {
    id: 'l4',
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2]
    ],
    color: '#f78c6b'
  },
  {
    id: 't4',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1]
    ],
    color: '#8ecae6'
  },
  {
    id: 'z4',
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1]
    ],
    color: '#ffafcc'
  }
];

export function randomShape() {
  const randomIndex = Math.floor(Math.random() * SHAPES.length);
  const base = SHAPES[randomIndex];
  return {
    ...base,
    token: `${base.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`
  };
}

export function generateRack(size = 3) {
  return Array.from({ length: size }, () => randomShape());
}
