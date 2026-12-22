import { describe, expect, it } from 'vitest';
import { challenges } from '../data/challenges';
import { runTestCases } from './sandbox';
import { decodeTestCases, encodeTestCases, toCloneable } from './transfer';

describe('transfer', () => {
  it('los casos de todos los retos se pueden enviar al worker', () => {
    for (const challenge of challenges) {
      expect(() => structuredClone(encodeTestCases(challenge.testCases)), challenge.id).not.toThrow();
    }
  });

  it('las funciones siguen funcionando al otro lado', () => {
    const { testCases, functionName } = challenges.find((c) => c.id === 'espiritu-combinador')!;
    const received = decodeTestCases(structuredClone(encodeTestCases(testCases)));
    const code = 'function aplicarHabilidad(base, habilidad) { return habilidad(base); }';

    expect(runTestCases(code, functionName, received).outcome).toBe('pass');
  });

  it('un jugador que devuelve una función recibe un fallo, no un cuelgue', () => {
    const result = runTestCases('function f() { return () => 1; }', 'f', [{ args: [], expected: 1 }]);

    expect(result.outcome).toBe('fail');
    expect(structuredClone(toCloneable(result)).cases[0].actual).toBe('una función sin ejecutar');
  });
});
