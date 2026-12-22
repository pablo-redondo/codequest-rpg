import { buildScene, type Block } from './iso';
import { IsoScene } from './IsoScene';

type Fills = [string, string, string];

const GLYPHS: Record<string, string[]> = {
  C: ['####', '#...', '#...', '#...', '####'],
  O: ['####', '#..#', '#..#', '#..#', '####'],
  D: ['###.', '#..#', '#..#', '#..#', '###.'],
  E: ['####', '#...', '###.', '#...', '####'],
  Q: ['####', '#..#', '#..#', '#.##', '####'],
  U: ['#..#', '#..#', '#..#', '#..#', '####'],
  S: ['####', '#...', '####', '...#', '####'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..'],
};

/** Frente blanco, canto claro y costado oscuro: legible sobre cualquier cielo. */
const WHITE: Fills = ['#c9b8ff', '#3a2496', '#ffffff'];
const GOLD: Fills = ['#ffe99a', '#8a3b12', '#ffc22e'];

const LINES: { text: string; x: number; y: number; col: number; fills: Fills[] }[] = [
  { text: 'CODE', x: 0, y: 6.6, col: 0, fills: [WHITE, WHITE, WHITE, WHITE] },
  { text: 'QUEST', x: 2.4, y: 0, col: 1.5, fills: [WHITE, WHITE, WHITE, WHITE, GOLD] },
];

function wordmarkBlocks(): Block[] {
  let order = 0;
  return LINES.flatMap(({ text, x, y, col, fills }) => {
    let cursor = col;
    return [...text].flatMap((letter, l) => {
      const glyph = GLYPHS[letter];
      const start = cursor;
      cursor += glyph[0].length + 1.2;
      const delay = order++ * 0.07;
      return glyph.flatMap((row, r) =>
        [...row].flatMap((cell, c) =>
          cell === '#'
            ? [{
                x, y: y + 4 - r, z: -(start + c), w: 1.5, h: 1, d: 1,
                color: '#ffffff',
                fills: fills[l],
                inner: [glyph[r - 1]?.[c] === '#', row[c - 1] === '#', false] as [boolean, boolean, boolean],
                cls: 'fx-drop',
                vars: { '--delay': `${(delay + (4 - r) * 0.05 + c * 0.015).toFixed(2)}s` },
              }]
            : [],
        ),
      );
    });
  });
}

const scene = buildScene(wordmarkBlocks(), '#1d1147');

export function Wordmark() {
  return <IsoScene scene={scene} className="wordmark" />;
}
