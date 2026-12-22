import type { SandboxResult, TestCase } from '../types/challenge';

/**
 * Las funciones no se pueden enviar entre el hilo principal y el worker
 * (DataCloneError), pero algunos retos las usan como argumento. Viajan como
 * código fuente marcado y se reconstruyen dentro del worker aislado.
 *
 * Solo se reconstruyen argumentos de nuestros propios retos y solo dentro del
 * worker: el hilo principal nunca convierte texto en código.
 */
const FUNCTION_TAG = '__codequestFunction';

export function encodeTestCases(testCases: TestCase[]): TestCase[] {
  return testCases.map((testCase) => ({
    ...testCase,
    args: testCase.args.map((arg) => (typeof arg === 'function' ? { [FUNCTION_TAG]: String(arg) } : arg)),
  }));
}

export function decodeTestCases(testCases: TestCase[]): TestCase[] {
  return testCases.map((testCase) => ({
    ...testCase,
    args: testCase.args.map((arg) => {
      const source = (arg as Record<string, unknown> | null | undefined)?.[FUNCTION_TAG];
      return typeof source === 'string' ? new Function(`"use strict"; return (${source});`)() : arg;
    }),
  }));
}

/** Resultado sin valores que no se puedan enviar (p. ej. si el jugador devuelve una función). */
export function toCloneable(result: SandboxResult): SandboxResult {
  return {
    ...result,
    cases: result.cases.map((c) => {
      try {
        structuredClone(c.actual);
        return c;
      } catch {
        return { ...c, actual: typeof c.actual === 'function' ? 'una función sin ejecutar' : String(c.actual) };
      }
    }),
  };
}
