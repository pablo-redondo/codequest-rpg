/**
 * Motor isométrico mínimo: convierte cajas 3D en polígonos SVG.
 *
 * Ejes: `x` avanza hacia abajo-derecha, `z` hacia abajo-izquierda, `y` sube.
 * De cada bloque solo se ven tres caras: la de arriba, la izquierda (z máx) y
 * la derecha (x máx), que es la que recibe la luz.
 */
export const UNIT = 20;
const COS = Math.cos(Math.PI / 6);

export type Shape = 'box' | 'pyramid' | 'gable';

export interface Block {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  shape?: Shape;
  /** Clase CSS del grupo, para animarlo. */
  cls?: string;
  /** Variables CSS del grupo. */
  vars?: Record<string, string | number>;
  /** Caras [arriba, izquierda, derecha] pegadas a otro bloque: no se ven. */
  inner?: [boolean, boolean, boolean];
  /** Colores explícitos de las tres caras, en vez del sombreado automático. */
  fills?: [string, string, string];
  /** Se pinta encima de todo: para bloques que recorren la escena. */
  onTop?: boolean;
}

export interface Face {
  points: string;
  fill: string;
  inner?: boolean;
}

export interface RenderedBlock {
  faces: Face[];
  cls?: string;
  vars?: Record<string, string | number>;
}

export interface Scene {
  blocks: RenderedBlock[];
  viewBox: string;
}

type Point = [number, number];

export function project(x: number, y: number, z: number): Point {
  return [(x - z) * COS * UNIT, ((x + z) / 2 - y) * UNIT];
}

function parse(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

export function mix(a: string, b: string, amount: number): string {
  const from = parse(a);
  const to = parse(b);
  return `#${from
    .map((v, i) => Math.round(v + (to[i] - v) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
}

function corners(b: Block): [number, number, number][][] {
  const [x, y, z] = [b.x, b.y, b.z];
  const [X, Y, Z] = [x + b.w, y + b.h, z + b.d];
  const cx = x + b.w / 2;
  const cz = z + b.d / 2;

  // Orden de caras: [arriba, izquierda, derecha]
  if (b.shape === 'pyramid') {
    return [
      [],
      [[x, y, Z], [X, y, Z], [cx, Y, cz]],
      [[X, y, z], [X, y, Z], [cx, Y, cz]],
    ];
  }
  if (b.shape === 'gable') {
    return [
      [[x, y, z], [X, y, z], [X, Y, cz], [x, Y, cz]],
      [[x, y, Z], [X, y, Z], [X, Y, cz], [x, Y, cz]],
      [[X, y, z], [X, y, Z], [X, Y, cz]],
    ];
  }
  return [
    [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]],
    [[x, Y, Z], [X, Y, Z], [X, y, Z], [x, y, Z]],
    [[X, Y, z], [X, Y, Z], [X, y, Z], [X, y, z]],
  ];
}

/** `a` queda detrás de `b` si algún plano los separa en esa dirección. */
function isBehind(a: Block, b: Block): boolean {
  const e = 1e-6;
  return a.x + a.w <= b.x + e || a.z + a.d <= b.z + e || a.y + a.h <= b.y + e;
}

/**
 * Orden de pintado de atrás hacia delante (topológico). Si cada bloque está
 * detrás del otro por un eje distinto, no se solapan en pantalla y da igual.
 */
function paintOrder(blocks: Block[]): Block[] {
  const visited = new Set<number>();
  const out: Block[] = [];
  const visit = (i: number) => {
    if (visited.has(i)) return;
    visited.add(i);
    for (let j = 0; j < blocks.length; j++) {
      if (j !== i && isBehind(blocks[j], blocks[i]) && !isBehind(blocks[i], blocks[j])) visit(j);
    }
    out.push(blocks[i]);
  };
  blocks.forEach((_, i) => visit(i));
  return out;
}

/** `shade` tiñe las caras en sombra; `pad` es [arriba, lados, abajo] en unidades SVG. */
export function buildScene(blocks: Block[], shade: string, pad: [number, number, number] = [0, 0, 0]): Scene {
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];

  const ordered = [...paintOrder(blocks.filter((b) => !b.onTop)), ...blocks.filter((b) => b.onTop)];
  const rendered = ordered.map((block) => {
    const fills = block.fills ?? [mix(block.color, '#ffffff', 0.28), mix(block.color, shade, 0.42), block.color];
    const faces: Face[] = [];
    corners(block).forEach((face, i) => {
      if (face.length === 0) return;
      const points = face.map(([x, y, z]) => project(x, y, z));
      for (const [px, py] of points) {
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
      }
      faces.push({ points: points.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' '), fill: fills[i], inner: block.inner?.[i] });
    });
    return { faces, cls: block.cls, vars: block.vars };
  });

  const [top, side, bottom] = pad;
  return {
    blocks: rendered,
    viewBox: [minX - side, minY - top, maxX - minX + side * 2, maxY - minY + top + bottom]
      .map((n) => n.toFixed(1))
      .join(' '),
  };
}
