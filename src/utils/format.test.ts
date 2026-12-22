import { describe, expect, it } from 'vitest';
import { formatCall, formatValue } from './format';

describe('formatValue', () => {
  it('distingue undefined, NaN y null', () => {
    expect([undefined, NaN, null].map(formatValue)).toEqual(['undefined', 'NaN', 'null']);
  });

  it('escribe funciones y listas como código', () => {
    expect(formatValue((x: number) => x * 2)).toContain('=>');
    expect(formatValue([1, 'a', undefined])).toBe('[1, "a", undefined]');
  });
});

describe('formatCall', () => {
  it('monta la llamada completa', () => {
    expect(formatCall('sumar', [1, [2, 3]])).toBe('sumar(1, [2, 3])');
  });
});
