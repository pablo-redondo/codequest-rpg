import { useMemo } from 'react';
import { buildScene, type Block, type Scene } from './iso';
import { IsoScene } from './IsoScene';
import { SPRITES } from './sprites';

interface Cell {
  col: number;
  row: number;
  x: number;
  d: number;
  color: string;
}

function cellsOf(id: string): Cell[] {
  const sprite = SPRITES[id] ?? SPRITES['golem-de-piedra'];
  return sprite.layers.flatMap((layer) =>
    layer.rows.flatMap((line, r) =>
      [...line].flatMap((char, c) =>
        char === '.'
          ? []
          : [{ col: c + (layer.at?.[0] ?? 0), row: r + (layer.at?.[1] ?? 0), x: layer.x, d: layer.d, color: sprite.colors[char] }],
      ),
    ),
  );
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/**
 * Reparte los bloques en `count` trozos de tamaño parecido, partiendo siempre
 * por el lado más largo. Cada trozo es un caso de prueba del reto.
 */
function split(cells: Cell[], count: number): Cell[][] {
  if (count <= 1) return [cells];
  const spread = (key: 'col' | 'row') =>
    Math.max(...cells.map((c) => c[key])) - Math.min(...cells.map((c) => c[key]));
  const key = spread('col') >= spread('row') ? 'col' : 'row';
  const cut = median(cells.map((c) => c[key]));
  const half = Math.ceil(count / 2);
  return [
    ...split(cells.filter((c) => c[key] < cut), half),
    ...split(cells.filter((c) => c[key] >= cut), count - half),
  ];
}

const cache = new Map<string, Scene>();

function creatureScene(id: string, pieces: number, shade: string): Scene {
  const key = `${id}/${pieces}/${shade}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const cells = cellsOf(id);
  const cols = cells.map((c) => c.col);
  const rows = cells.map((c) => c.row);
  const midCol = (Math.min(...cols) + Math.max(...cols)) / 2;
  const midRow = (Math.min(...rows) + Math.max(...rows)) / 2;

  const blocks: Block[] = split(cells, pieces).flatMap((piece, p) => {
    // Las caras entre bloques del mismo trozo solo asoman cuando se rompe.
    const covered = (cell: Cell, dRow: number, dCol: number) =>
      piece.some(
        (o) => o.row === cell.row + dRow && o.col === cell.col + dCol && o.x <= cell.x && o.x + o.d >= cell.x + cell.d,
      );
    return piece.map((cell, i) => {
      // Ruido determinista: que no salgan todos los bloques a la vez.
      const noise = ((cell.col * 37 + cell.row * 71 + i * 13) % 17) / 17;
      return {
        x: cell.x,
        y: -cell.row,
        z: -cell.col,
        w: cell.d,
        h: 1,
        d: 1,
        color: cell.color,
        inner: [
          covered(cell, -1, 0),
          covered(cell, 0, -1),
          piece.some((o) => o.row === cell.row && o.col === cell.col && o.x === cell.x + cell.d),
        ] as [boolean, boolean, boolean],
        cls: `piece piece-${p}`,
        vars: {
          '--dx': `${((cell.col - midCol) * 26 + (noise - 0.5) * 90).toFixed(0)}px`,
          '--dy': `${((cell.row - midRow) * 14 - 60 - noise * 90).toFixed(0)}px`,
          '--delay': `${(noise * 0.18).toFixed(2)}s`,
        },
      };
    });
  });
  const scene = buildScene(blocks, shade);
  cache.set(key, scene);
  return scene;
}

interface CreatureProps {
  id: string;
  shade: string;
  className?: string;
  /** Nº de trozos rompibles (= casos de prueba). */
  pieces?: number;
  /** Índices de los trozos ya reventados. */
  broken?: number[];
  /** Trozo resaltado al pasar por su caso de prueba. */
  highlighted?: number | null;
}

export function Creature({ id, shade, className = '', pieces = 1, broken = [], highlighted = null }: CreatureProps) {
  const scene = useMemo(() => creatureScene(id, pieces, shade), [id, pieces, shade]);
  const classes = [
    'creature',
    className,
    ...broken.map((i) => `broken-${i}`),
    highlighted === null ? '' : `lit lit-${highlighted}`,
  ];
  return <IsoScene scene={scene} className={classes.join(' ')} />;
}
