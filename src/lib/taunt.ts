import type { ChallengeResult, CodeChallenge } from '../types/challenge';
import { VOICES } from '../data/voices';

/** Atacar con el código inicial intacto: no se ejecuta ni cuenta como fallo. */
export const UNTOUCHED = 'No has cambiado ni una línea. ¿Me atacas con mi propio pergamino?';

/** Réplica del enemigo a un ataque fallido: se burla, pero dice qué ha pasado. */
export function tauntFor(challenge: CodeChallenge, result: ChallengeResult): string {
  if (result.outcome === 'pass') return VOICES[challenge.id].defeat;
  if (result.outcome === 'timeout') return 'Sigo esperando. Tu código no termina nunca y yo tengo todo el día.';
  if (result.cases.length === 0) return 'Eso no ha llegado ni a hechizo. Este no te lo cuento.';

  const index = result.cases.findIndex((c, i) => !c.passed && !challenge.testCases[i].hidden);
  if (index === -1) return 'Todo lo que ves, lo superas. Me escondo justo en lo que no ves.';

  const { actual, errored } = result.cases[index];
  if (errored) return 'Tu hechizo te ha explotado en las manos.';
  if (actual === undefined) return 'No me has lanzado nada: undefined. ¿Dónde has dejado el return?';
  if (typeof actual === 'number' && Number.isNaN(actual)) return 'NaN. Ni yo sé qué es eso, y soy un monstruo.';
  return VOICES[challenge.id].hurt(actual);
}
