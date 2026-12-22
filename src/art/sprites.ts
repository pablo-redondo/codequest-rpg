/**
 * Criaturas como dibujos ASCII. Cada capa es una rejilla vista de frente que
 * se extruye `d` bloques hacia el jugador a partir de la profundidad `x`.
 * `.` es hueco; el resto de letras se busca en `colors`.
 */
export interface SpriteLayer {
  x: number;
  d: number;
  /** Desplazamiento [columnas, filas] respecto a la capa principal. */
  at?: [number, number];
  rows: string[];
}

export interface Sprite {
  colors: Record<string, string>;
  layers: SpriteLayer[];
}

const INK = '#1a1230';

export const SPRITES: Record<string, Sprite> = {
  'golem-de-piedra': {
    colors: { g: '#a9b4c6', d: '#77839b', e: '#ffd23f', m: '#5fbf6a' },
    layers: [
      { x: 0, d: 3, rows: ['...ggg...', '..ggggg..', '..gegeg..', '..ggggg..', 'mmgggggmm', 'ggggggggg', 'gg.ggg.gg', 'gg.ggg.gg', 'dd.ggg.dd', '..gg.gg..', '..dd.dd..'] },
      { x: 3, d: 1, rows: ['', '..ddddd..', '', '....d....', '', '..ggggg..', '...ddd...'] },
    ],
  },
  'espectro-del-azar': {
    colors: { w: '#fff8ec', k: '#e8344e', v: '#a57bff' },
    layers: [
      { x: 0, d: 7, rows: ['wwwwwww', 'wkwwwkw', 'wwwwwww', 'wwwkwww', 'wwwwwww', 'wkwwwkw', 'wwwwwww'] },
      { x: 2, d: 3, at: [0, 7], rows: ['.vvvvv.', '.vv.vv.', '..v..v.'] },
    ],
  },
  'hechicero-elemental': {
    colors: { f: '#ff5a2b', y: '#ffc02e', k: INK, r: '#6b2fb3', b: '#ffd23f', h: '#4dc7f5' },
    layers: [
      { x: 0, d: 3, rows: ['....f....', '...ff....', '...fff.f.', '.f.fyff..', '..fyyyff.', '.ffykykf.', '.ffyyyff.', '..rrrrr..', '.rrrbrrr.', '.rrrrrrr.', '.rrrrrrr.', 'rrrrrrrrr'] },
      { x: 3, d: 1, rows: ['', '', '', '', '', '', '', '', 'rr.....rr', 'hh.....ff'] },
    ],
  },
  'eco-del-bosque': {
    colors: { l: '#3fae5a', a: '#8fd94f', k: INK, t: '#a9693a', r: '#ff6b7d' },
    layers: [
      { x: 0, d: 4, rows: ['....aa...', '...aaa...', '.lllllll.', 'lllllllll', 'llklllkll', 'llllklkll', '.lllllll.', '...ttt...', '.t.ttt.t.', '..ttttt..', '...t.t...', '..tt.tt..'] },
      { x: 4, d: 1, rows: ['', '', '..aa.....', '.......r.', '', '.r.......'] },
    ],
  },
  'enjambre-de-slimes': {
    colors: { g: '#45d07a', l: '#b9ffcf', k: INK, y: '#ffd23f', p: '#ff7fb0' },
    layers: [
      { x: 0, d: 5, rows: ['....ggg....', '..ggggggg..', '..glggggg..', '.ggkgggkgg.', '.gggkkkggg.', '.ggggggggg.', 'ggggggggggg'] },
      { x: 7, d: 3, at: [-2, 3], rows: ['.yyy.', 'ykyky', 'yyyyy', 'yyyyy'] },
      { x: 6, d: 3, at: [8, 4], rows: ['.ppp.', 'pkpkp', 'ppppp'] },
    ],
  },
  'guardianes-heridos': {
    colors: { s: '#c3cede', k: INK, r: '#e8344e', b: '#2f7de0', o: '#ffb52e', w: '#fff8ec' },
    layers: [
      { x: 0, d: 2, rows: ['..r.....b...', '.sss...sss..', '.sss...sss..', '.kkk...kkk..', '.sss...sss..', 'rrrrr.bbbbb.', 'srrrs.sbbbs.', '.rrr...bbb..', '.s.s...s.s..', '.s.s...s.s..'] },
      { x: 2, d: 1, rows: ['', '', '', '', '', 'ooo...ooo...', 'owo...owo...', 'ooo...ooo...', '.o.....o....'] },
    ],
  },
  'mercader-embrujado': {
    colors: { h: '#8a2347', y: '#ffc93c', w: '#f3f0ff', k: INK, s: '#b57a45' },
    layers: [
      { x: 0, d: 4, rows: ['...hhh...', '...hhh...', '...yyy...', '.hhhhhhh.', '..wwwww..', '.wwkwkww.', '.wwwwwww.', '.wwwkwww.', 'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '.ww.ww.w.', '..w..w...'] },
      { x: 4, d: 2, at: [5, 8], rows: ['.yy.', 'ssss', 'ssss'] },
    ],
  },
  'duende-trastocado': {
    colors: { r: '#e8344e', g: '#7ccf4a', k: INK, n: '#5da834', b: '#3569d4', o: '#6b3b22', y: '#ffd23f' },
    layers: [
      { x: 0, d: 3, rows: ['.....rr..', '...rrr...', '..rrrrr..', '.ggggggg.', 'ggkgggkgg', 'g.ggggg.g', '..gkkkg..', '..bbbbb..', '.gbbybbg.', '.gbbbbbg.', '..bb.bb..', '..oo.oo..'] },
      { x: 3, d: 1, rows: ['', '', '', '', '....n....', '....n....', '', '', '', '', '..oo.oo..', '..oo.oo..'] },
    ],
  },
  'trol-tasador': {
    colors: { m: '#e2622b', g: '#6fa3a8', k: INK, w: '#fff8ec', t: '#8a5a34', y: '#ffd23f' },
    layers: [
      { x: 0, d: 4, rows: ['...mmmm...', '..gggggg..', '..gkggkg..', '..gggggg..', '..gkkkkg..', '.gggggggg.', 'ggttttttgg', 'gg.tttt.gg', 'gg.tttt.gg', '...tttt...', '..gg..gg..', '..gg..gg..'] },
      { x: 4, d: 1, rows: ['', '', '....gg....', '', '..w....w..', '', '', '.yyy......', 'yyyyy.....', 'yyyyy.....', '.yyy......'] },
    ],
  },
  'golem-contable': {
    colors: { b: '#b8713a', k: INK, r: '#e8344e', s: '#e9d6bd', y: '#ffd23f', c: '#2fb7c9' },
    layers: [
      { x: 0, d: 2, rows: ['..bbbbb..', '..bkbkb..', '..bbbbb..', 'bbbbbbbbb', 'bsssssssb', 'bbbbbbbbb', 'bsssssssb', 'bbbbbbbbb', 'bsssssssb', 'bbbbbbbbb', '.bb...bb.', '.bb...bb.'] },
      { x: 2, d: 1, rows: ['', '', '', '', '.rrr...r.', '', '.y...yyy.', '', '.cc..ccc.'] },
    ],
  },
  'espejo-distorsionado': {
    colors: { y: '#ffc22e', c: '#8fdcf2', w: '#eefcff', k: INK, d: '#c4841a' },
    layers: [
      { x: 0, d: 2, rows: ['....y....', '..yyyyy..', '.yycccyy.', '.ycccwcy.', '.yckckcy.', '.ycccccy.', '.yckkkcy.', '.ycwcccy.', '.yycccyy.', '..yyyyy..', '....d....', '..ddddd..'] },
      { x: 2, d: 1, rows: ['', '..yyyyy..', '.y.....y.', '.y.....y.', '.y.....y.', '.y.....y.', '.y.....y.', '.y.....y.', '.y.....y.', '..yyyyy..', '', '..ddddd..'] },
    ],
  },
  'aprendiz-distraido': {
    colors: { p: '#3d5be0', y: '#ffd23f', s: '#f2b58c', k: INK, h: '#8a4a25', o: '#4a2a1a', w: '#fff8ec', r: '#e8344e' },
    layers: [
      { x: 0, d: 3, rows: ['......p..', '....ppp..', '...pppp..', '..ppyyp..', '.ppppppp.', '..hsssh..', '..sksks..', '..sssss..', '.ppwwwpp.', '.ppppppp.', 'spppppppp', '.ppppppp.', '.ppppppp.', '..oo.oo..'] },
      { x: 3, d: 1, rows: ['', '', '', '', 'ppppppppp', '', '', '', '', '', '..rrwrr..', '..rrwrr..'] },
    ],
  },
  'espiritu-combinador': {
    colors: { y: '#ffd23f', k: INK, o: '#ff8a3c', w: '#fff8ec', c: '#4dc7f5' },
    layers: [
      { x: 0, d: 3, rows: ['.....y.....', '....yyy....', '....yyy....', 'yyyyyyyyyyy', '.yyykykyyy.', '..yyyyyyy..', '..yyykyyy..', '.yyyyyyyyy.', '.yyy...yyy.', '.y.......y.'] },
      { x: 3, d: 1, rows: ['', '', '.....w.....', '....www....', '..o.....o..'] },
      { x: 5, d: 2, at: [-2, 7], rows: ['cc', 'cc'] },
      { x: 5, d: 2, at: [11, 0], rows: ['oo', 'oo'] },
    ],
  },
  'espiritu-fractal': {
    colors: { v: '#9d7bff', e: '#7ef7e1', c: '#c9b5ff' },
    layers: [
      { x: 0, d: 3, rows: ['vvvvvvvvv', 'v.vv.vv.v', 'vvvvvvvvv', 'vvv...vvv', 'v.v.e.v.v', 'vvv...vvv', 'vvvvvvvvv', 'v.vv.vv.v', 'vvvvvvvvv'] },
      { x: 5, d: 1, at: [3, 3], rows: ['ccc', 'cec', 'ccc'] },
    ],
  },
  'dragon-fractal': {
    colors: { r: '#ff4d6a', k: '#fff3a8', y: '#ffd23f', o: '#ffb27a', w: '#a83cff', v: '#7b2be0' },
    layers: [
      { x: -2, d: 1, at: [-5, 1], rows: ['.w.................w.', 'www...............www', 'wvww.............wwvw', 'wvwvww.........wwvwvw', 'wvwvwvww.....wwvwvwvw', '.vwvwvww.....wwvwvwv.', '...wvwww.....wwwvw...', '.....www.....www.....'] },
      { x: 0, d: 4, rows: ['.y.......y.', '.yy.....yy.', '..rrrrrrr..', '..rkrrrkr..', '..rrrrrrr..', '...rrrrr...', '..rrrrrrr..', '.rrooooorr.', '.rrooooorr.', '..rooooor..', '..rrr.rrr..', '..yyy.yyy..'] },
      { x: 4, d: 2, rows: ['', '', '', '', '...rrrrr...', '...ryryr...'] },
    ],
  },
  maestro: {
    colors: { p: '#1f7a8c', y: '#ffd23f', s: '#f2b58c', k: INK, w: '#fff8ec', t: '#8a5a34', c: '#7ef7e1' },
    layers: [
      { x: 0, d: 3, rows: ['....p....', '...pp....', '...ppp...', '..ppppp..', '..yyyyy..', '.ppppppp.', '..sksks..', '..wwwww..', '..wwwww..', '.ppwwwpp.', '.pppwppp.', 'spppppppp', '.ppppppp.', '.ppppppp.', '.ppppppp.'] },
      { x: 3, d: 1, rows: ['', '', '', '', '', 'ppppppppp', '', '..wwwww..', '...www...', '....w....'] },
      { x: 3, d: 1, at: [9, 3], rows: ['c', 't', 't', 't', 't', 't', 't', 't', 't', 't', 't', 't'] },
    ],
  },
  scroll: {
    colors: { w: '#fff1cf', d: '#d9a441', r: '#e8344e', k: '#a8823f' },
    layers: [
      { x: 0, d: 1, rows: ['.wwwww.', '.wkkkw.', '.wwwww.', '.wkkww.', '.wwwww.'] },
      { x: 0, d: 2, at: [-1, -1], rows: ['ddddddddd'] },
      { x: 0, d: 2, at: [-1, 5], rows: ['ddddddddd'] },
      { x: 1, d: 1, at: [4, 4], rows: ['r'] },
    ],
  },
};
