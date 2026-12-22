import type { Block, Shape } from './iso';
import { UNIT } from './iso';
import { atmosphereOf, type Atmosphere } from '../data/atmospheres';

type Extra = Pick<Block, 'cls' | 'vars' | 'onTop'> & { shape?: Shape };

const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, extra: Extra = {}): Block => ({
  x, y, z, w, h, d, color, ...extra,
});

/** Isla flotante de 8x8: suelo en y=0, tierra colgando por debajo. */
function island(a: Atmosphere): Block[] {
  return [
    box(0, -0.6, 0, 8, 0.6, 8, a.ground),
    box(0, -1.7, 0, 8, 1.1, 8, a.soil),
    box(1, -3, 0.6, 6, 1.3, 6.4, a.soil),
    box(2, -4.2, 2, 4, 1.2, 4, a.soil),
    box(3, -5.2, 3.4, 1.6, 1, 1.6, a.soil),
  ];
}

function tree(x: number, z: number, h: number, color: string): Block[] {
  return [
    box(x + 0.35, 0, z + 0.35, 0.3, 0.5, 0.3, '#8a5a34'),
    box(x, 0.5, z, 1, h * 0.6, 1, color, { shape: 'pyramid' }),
    box(x + 0.12, 0.5 + h * 0.6, z + 0.12, 0.76, h * 0.5, 0.76, color, { shape: 'pyramid' }),
  ];
}

/** Variables: cajas abiertas, y sobre cada una el valor que guarda. */
function variables(): Block[] {
  const crate = (x: number, z: number, wood: string, value: string, delay: number): Block[] => [
    box(x, 0, z, 1.7, 1.2, 1.7, wood),
    box(x + 0.2, 1.2, z + 0.2, 1.3, 0.02, 1.3, '#5b1a36'),
    box(x + 0.4, 1.7, z + 0.4, 0.9, 0.9, 0.9, value, { cls: 'fx-hover', vars: { '--delay': `${delay}s` } }),
  ];
  const house = (x: number, z: number, w: number, h: number, wall: string, roof: string): Block[] => [
    box(x, 0, z, w, h, w, wall),
    box(x - 0.2, h, z - 0.2, w + 0.4, 1.3, w + 0.4, roof, { shape: 'gable' }),
    box(x + w, 0, z + w / 2 - 0.35, 0.04, 1, 0.7, '#5b1a36'),
    box(x + 0.5, h * 0.5, z + w, 0.5, 0.5, 0.04, '#ffe9a8'),
  ];
  return [
    ...house(0.7, 0.8, 2.3, 2, '#fff3e2', '#e8344e'),
    ...house(0.8, 4.4, 1.9, 1.5, '#ffe1cf', '#2f8fd6'),
    ...crate(5.4, 0.8, '#c9793f', '#2fb7c9', 0),
    ...crate(5.4, 3.3, '#c9793f', '#ffc22e', 0.7),
    ...crate(5.4, 5.8, '#c9793f', '#8a4fe0', 1.4),
  ];
}

/** Condicionales: un camino que se bifurca en dos puertas; solo pasa una. */
function conditionals(): Block[] {
  const path = '#f7e7bd';
  const gate = (z: number, door: string, lamp: string, cls: string): Block[] => [
    box(1.2, 0, z, 0.7, 2.4, 0.55, '#fff8ec'),
    box(1.2, 0, z + 1.75, 0.7, 2.4, 0.55, '#fff8ec'),
    box(1.1, 2.4, z - 0.15, 0.9, 0.6, 2.6, lamp),
    box(1.45, 0.05, z + 0.56, 0.2, 2.2, 1.18, door, { cls }),
  ];
  return [
    box(5.2, 0, 3.4, 2.8, 0.08, 1.2, path),
    box(4, 0, 1.4, 1.2, 0.08, 5.2, path),
    box(0, 0, 1.4, 4, 0.08, 1.2, path),
    box(0, 0, 5.4, 4, 0.08, 1.2, path),
    ...gate(0.85, '#e8344e', '#e8344e', 'fx-gate'),
    ...gate(4.85, '#2f7de0', '#2f7de0', 'fx-gate fx-gate-b'),
    ...tree(6.4, 0.6, 2.6, '#1f8a5b'),
    ...tree(5.4, 6.5, 2.2, '#2aa36b'),
    ...tree(2.6, 3.5, 1.8, '#1f8a5b'),
    ...tree(6.8, 5.6, 1.6, '#1f8a5b'),
    box(6.3, 0.08, 3.65, 0.7, 0.7, 0.7, '#ff8a3c', { cls: 'fx-hop' }),
  ];
}

/** Bucles: un circuito cerrado que un cubo recorre sin parar. */
function loops(): Block[] {
  const track = '#fff8ec';
  const step = 5.4 * UNIT;
  const runner = {
    onTop: true,
    cls: 'fx-lap',
    vars: {
      '--ax': `${(step * 0.866).toFixed(1)}px`,
      '--ay': `${(step / 2).toFixed(1)}px`,
    },
  };
  return [
    box(0.6, 0, 0.6, 6.8, 0.35, 1.3, track),
    box(0.6, 0, 6.1, 6.8, 0.35, 1.3, track),
    box(0.6, 0, 1.9, 1.3, 0.35, 4.2, track),
    box(6.1, 0, 1.9, 1.3, 0.35, 4.2, track),
    box(1.9, 0, 1.9, 4.2, 0.12, 4.2, '#1f9ad6'),
    box(3.1, 0.12, 3.1, 1.8, 0.3, 1.8, '#4fc07a'),
    box(3.85, 0.42, 3.85, 0.3, 1, 0.3, '#a9693a'),
    box(3.2, 1.4, 3.2, 1.6, 0.5, 1.6, '#3fae5a'),
    box(3.5, 1.9, 3.5, 1, 0.4, 1, '#5cc977'),
    box(0.75, 0.35, 0.75, 1, 1, 1, '#ff4d6a', runner),
  ];
}

/** Arrays: puestos en fila, uno por índice, y un cursor que los recorre. */
function arrays(): Block[] {
  const awnings = ['#e8344e', '#fff3df', '#2fb7c9', '#fff3df', '#8a4fe0'];
  const goods = ['#ffd23f', '#5fbf6a', '#ff8a3c', '#ff7fb0', '#4dc7f5'];
  const stalls = awnings.flatMap((color, i): Block[] => {
    const z = 6.45 - i * 1.55;
    return [
      box(2.4, 0, z, 1.5, 0.9, 1.4, '#a85a32'),
      box(2.4, 0.9, z, 0.2, 1.5, 1.4, '#7a3a22'),
      box(2.2, 2.4, z, 2, 0.35, 1.4, color),
      box(3, 0.9, z + 0.4, 0.6, 0.25 + (i % 3) * 0.25, 0.6, goods[i]),
      box(4.7, 0, z + 0.2, 1, 0.12, 1, '#fff3df'),
    ];
  });
  const hop = 1.55 * UNIT;
  return [
    ...stalls,
    box(4.85, 0.5, 6.8, 0.7, 0.7, 0.7, '#2b1055', {
      cls: 'fx-index',
      vars: { '--sx': `${(hop * 0.866).toFixed(1)}px`, '--sy': `${(-hop / 2).toFixed(1)}px` },
    }),
  ];
}

/** Funciones: entra un cubo en la máquina y sale convertido en otra cosa. */
function functions(): Block[] {
  const travel = { '--tx': `${(2.6 * UNIT * 0.866).toFixed(1)}px`, '--ty': `${(1.3 * UNIT).toFixed(1)}px` };
  return [
    box(0, 0, 3.2, 8, 0.4, 1.6, '#3a1d5c'),
    box(0, 0.4, 3.35, 8, 0.06, 1.3, '#ffe1ef'),
    box(0.3, 0.46, 3.6, 0.8, 0.8, 0.8, '#ffd23f', { cls: 'fx-input', vars: travel }),
    box(2.6, 0, 2.2, 2.8, 3, 3.6, '#ffb52e'),
    box(2.9, 3, 2.5, 2.2, 0.5, 3, '#ff7a3c'),
    box(3.2, 3.5, 2.9, 0.7, 1.4, 0.7, '#5a2b8c'),
    box(5.4, 0.46, 3.3, 0.05, 1.3, 1.4, '#35083a'),
    box(5.4, 2.05, 2.7, 0.06, 0.5, 0.5, '#7ef7e1', { cls: 'fx-blink' }),
    box(5.4, 2.05, 3.5, 0.06, 0.5, 0.5, '#e8344e', { cls: 'fx-blink fx-blink-b' }),
    box(3, 1.1, 5.8, 1.9, 1, 0.06, '#7ef7e1'),
    box(5.5, 0.46, 3.6, 0.8, 0.8, 0.8, '#4dc7f5', { cls: 'fx-output', vars: { '--tx': `${(1.6 * UNIT * 0.866).toFixed(1)}px`, '--ty': `${(0.8 * UNIT).toFixed(1)}px` } }),
    box(0.6, 0, 0.5, 1.4, 1.4, 1.4, '#ff9fc4'),
    box(5.9, 0, 0.6, 1.2, 0.8, 1.2, '#ffd08a'),
    box(6.1, 0.8, 0.8, 0.8, 0.8, 0.8, '#ff7a3c'),
    box(0.8, 0, 6.2, 1.1, 1.1, 1.1, '#ffd08a'),
  ];
}

/** Recursión: la torre se construye llamándose a sí misma, cada vez menor. */
function tower(x: number, y: number, z: number, size: number, depth: number): Block[] {
  if (depth === 0) {
    return [box(x + size * 0.2, y, z + size * 0.2, size * 0.6, size * 1.1, size * 0.6, '#ffd23f', { cls: 'fx-blink' })];
  }
  const h = size * 0.62;
  const tone = ['#ff7fb0', '#b48bff', '#7d6bff', '#efeaff'][depth % 4];
  const inset = size * 0.17;
  return [
    box(x, y, z, size, h, size, tone),
    box(x - size * 0.05, y + h, z - size * 0.05, size * 1.1, size * 0.08, size * 1.1, '#fff8ec'),
    box(x + size, y, z + size * 0.36, 0.03, h * 0.6, size * 0.28, '#ffd23f'),
    box(x + size * 0.36, y, z + size, size * 0.28, h * 0.6, 0.03, '#ffd23f'),
    ...tower(x + inset, y + h + size * 0.08, z + inset, size - inset * 2, depth - 1),
  ];
}

function recursion(): Block[] {
  return [
    ...tower(1.2, 0, 1.2, 4.4, 5),
    ...tower(6.2, 0, 0.7, 1.2, 3),
    ...tower(0.7, 0, 6.2, 1.2, 3),
    ...tower(6.3, 0, 6.3, 0.9, 2),
  ];
}

const BUILDERS: Record<string, () => Block[]> = {
  aldea: variables,
  logica: conditionals,
  bucles: loops,
  mercado: arrays,
  gremio: functions,
  recursion,
};

export function dioramaBlocks(zoneId: string): Block[] {
  return [...island(atmosphereOf(zoneId)), ...(BUILDERS[zoneId] ?? variables)()];
}

/** Trozo de suelo donde se planta el enemigo en combate. */
export function pedestalBlocks(zoneId: string): Block[] {
  const a = atmosphereOf(zoneId);
  return [
    box(0, -0.6, 0, 9, 0.6, 11, a.ground),
    box(0, -1.7, 0, 9, 1.1, 11, a.soil),
    box(1.2, -2.8, 1.2, 6.4, 1.1, 8.6, a.soil),
    box(2.4, -3.7, 3, 4, 0.9, 5, a.soil),
  ];
}
