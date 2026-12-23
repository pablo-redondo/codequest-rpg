import type { ChallengeResult, CodeChallenge, TestCase } from '../types/challenge';
import { DUELS } from '../data/duels';
import { runChallenge } from './codeRunner';
import { deepEqual } from './sandbox';

/** Lo que hace cada código con la entrada elegida. */
type Outcome = { value: unknown } | { error: string };

export type DuelVerdict =
  /** La entrada no vale para este reto: no cuenta como intento. */
  | { kind: 'invalid'; message: string }
  | { kind: 'same' | 'broken'; mine: Outcome; theirs: Outcome };

const FUNCTION_ARG = '__function';

/**
 * Junta los dos códigos en uno que el sandbox normal puede ejecutar. Cada uno
 * vive en su propio ámbito y recibe argumentos recién creados, por si alguno
 * los modifica.
 */
export function buildDuelCode(mine: string, theirs: string, functionName: string, input: string): string {
  return `
const mine = (() => { ${mine}
return ${functionName}; })();
const theirs = (() => { ${theirs}
return ${functionName}; })();
const args = () => [${input}
];
const run = (f) => { try { return { value: f(...args()) }; } catch (e) { return { error: String(e) }; } };
function duelo() {
  return {
    args: args().map((a) => (typeof a === 'function' ? '${FUNCTION_ARG}' : a)),
    mine: run(mine),
    theirs: run(theirs),
  };
}`;
}

function kindOf(value: unknown): string {
  if (typeof value === 'function' || value === FUNCTION_ARG) return 'function';
  if (Array.isArray(value)) return 'array';
  if (value === null) return 'null';
  if (typeof value === 'number' && !Number.isFinite(value)) return 'NaN';
  if (typeof value === 'object') {
    return `{${Object.entries(value).map(([key, v]) => `${key}:${kindOf(v)}`).sort().join()}}`;
  }
  return typeof value;
}

const NAMES: Record<string, string> = {
  number: 'un número',
  string: 'un texto entre comillas',
  array: 'una lista entre corchetes',
  function: 'una función, como x => x * 3',
};

/** Solo valen entradas con la misma forma que las de los casos del reto. */
export function checkArgs(args: unknown[], testCases: TestCase[]): string | null {
  const lengths = testCases.map((t) => t.args.length);
  const [min, max] = [Math.min(...lengths), Math.max(...lengths)];
  if (args.length < min || args.length > max) {
    return `Aquí ${max === 1 ? 'va 1 valor' : `van ${min === max ? max : `${min} o ${max}`} valores separados por comas`}.`;
  }
  for (const [i, arg] of args.entries()) {
    const samples = testCases.filter((t) => i < t.args.length).map((t) => t.args[i]);
    const expected = kindOf(samples[0]);
    if (kindOf(arg) !== expected) return `El valor ${i + 1} tiene que ser ${NAMES[expected] ?? 'como los del reto'}.`;
    if (Array.isArray(arg)) {
      const allowed = new Set(samples.flatMap((s) => (s as unknown[]).map(kindOf)));
      if (!arg.every((item) => allowed.has(kindOf(item)))) return 'La lista tiene que llevar lo mismo que las del reto.';
    }
  }
  return null;
}

export function judge(result: ChallengeResult, testCases: TestCase[]): DuelVerdict {
  if (result.outcome === 'timeout') return { kind: 'invalid', message: 'Con esa entrada el combate no termina nunca. Prueba otra.' };

  const actual = result.cases[0]?.actual as { args?: unknown[]; mine: Outcome; theirs: Outcome } | string | undefined;
  if (!actual || typeof actual === 'string' || !Array.isArray(actual.args)) {
    return { kind: 'invalid', message: 'No entiendo esa entrada. Escríbela como en JavaScript.' };
  }
  const problem = checkArgs(actual.args, testCases);
  if (problem) return { kind: 'invalid', message: problem };

  const { mine, theirs } = actual;
  // El código del jugador es el juez: si él también revienta, no hay duelo.
  if ('error' in mine) return { kind: 'invalid', message: 'Con esa entrada tu propio código también falla. Prueba otra.' };
  const same = 'value' in theirs && deepEqual(mine.value, theirs.value);
  return { kind: same ? 'same' : 'broken', mine, theirs };
}

export async function fightDuel(challenge: CodeChallenge, playerCode: string, input: string): Promise<DuelVerdict> {
  if (input.trim() === '') return { kind: 'invalid', message: 'Escribe los valores que quieres probar.' };
  const code = buildDuelCode(playerCode, DUELS[challenge.id].code, challenge.functionName, input);
  const result = await runChallenge(code, { functionName: 'duelo', testCases: [{ args: [], expected: null }] });
  return judge(result, challenge.testCases);
}
