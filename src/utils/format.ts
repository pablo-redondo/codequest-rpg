/** Valor de un caso de prueba tal como se escribiría en JavaScript. */
export function formatValue(value: unknown): string {
  if (typeof value === 'function') return String(value);
  if (value === undefined) return 'undefined';
  if (typeof value === 'number') return String(value);
  if (Array.isArray(value)) return `[${value.map(formatValue).join(', ')}]`;
  return JSON.stringify(value) ?? String(value);
}

/** `sumar(1, 2)` a partir del nombre de la función y sus argumentos. */
export function formatCall(name: string, args: unknown[]): string {
  return `${name}(${args.map(formatValue).join(', ')})`;
}
