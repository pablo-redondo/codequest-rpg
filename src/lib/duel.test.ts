import { describe, expect, it } from 'vitest';
import { challenges } from '../data/challenges';
import { DUELS } from '../data/duels';
import { VOICES } from '../data/voices';
import { SOLUTIONS } from '../test/solutions';
import { buildDuelCode, judge } from './duel';
import { runTestCases } from './sandbox';
import { tauntFor } from './taunt';
import { toCloneable } from './transfer';

/** Una entrada que desenmascara cada copia. */
const WITNESS: Record<string, string> = {
  'mercader-embrujado': '100, 0, 80',
  'duende-trastocado': '5, 0',
  'golem-de-piedra': '10, 15',
  'espectro-del-azar': '89.5',
  'hechicero-elemental': '"tierra"',
  'eco-del-bosque': '"leer"',
  'enjambre-de-slimes': '[3, 0, 4]',
  'guardianes-heridos': '[{ vida: -5 }]',
  'trol-tasador': '[-3, -1]',
  'golem-contable': '[5], 0',
  'espejo-distorsionado': '[2, 1, 3]',
  'aprendiz-distraido': '"Cura", -5',
  'espiritu-combinador': '5, x => x - 5',
  'espiritu-fractal': '60',
  'dragon-fractal': '7',
};

const challengeOf = (id: string) => challenges.find((c) => c.id === id)!;

function duel(id: string, input: string) {
  const challenge = challengeOf(id);
  const code = buildDuelCode(SOLUTIONS[id], DUELS[id].code, challenge.functionName, input);
  const result = toCloneable(runTestCases(code, 'duelo', [{ args: [], expected: null }]));
  return judge({ ...structuredClone(result), durationMs: 1 }, challenge.testCases);
}

describe('duelos', () => {
  it.each(challenges)('la copia de "$id" supera los cuatro casos y aun así se puede romper', (challenge) => {
    expect(runTestCases(DUELS[challenge.id].code, challenge.functionName, challenge.testCases).outcome).toBe('pass');
    expect(duel(challenge.id, WITNESS[challenge.id]).kind).toBe('broken');
  });

  it('una entrada con la que coinciden no rompe nada', () => {
    expect(duel('golem-de-piedra', '50, 30')).toMatchObject({ kind: 'same', mine: { value: 20 } });
  });

  it.each([
    ['golem-de-piedra', '1'],
    ['golem-de-piedra', '"a", 2'],
    ['golem-de-piedra', 'NaN, 2'],
    ['golem-de-piedra', '1, ,'],
    ['golem-de-piedra', '1 // 2'],
    ['guardianes-heridos', '[{ vida: "x" }]'],
    ['trol-tasador', '["oro"]'],
    ['dragon-fractal', '-1'],
    ['dragon-fractal', 'hola('],
  ])('%s rechaza la entrada %s sin contarla', (id, input) => {
    expect(duel(id, input).kind).toBe('invalid');
  });
});

describe('réplicas', () => {
  it('todos los enemigos tienen voz', () => {
    expect(challenges.filter((c) => !VOICES[c.id])).toEqual([]);
  });

  it.each([
    ['return undefined;', 'return'],
    ['return NaN;', 'NaN'],
    ['return a - b;', '-15'],
    ['return x;', 'explotado'],
    ['return [20, 0, 0][n++];', 'no ves'],
  ])('ante "%s" la réplica menciona "%s"', (body, clue) => {
    const golem = challengeOf('golem-de-piedra');
    const result = runTestCases(`let n = 0; function calcularDaño(a, b) { ${body} }`, golem.functionName, golem.testCases);
    expect(tauntFor(golem, { ...result, durationMs: 1 })).toContain(clue);
  });
});
