import { flushSync } from 'react-dom';

/**
 * Cambia de pantalla con la View Transitions API: los elementos que comparten
 * `view-transition-name` (el cielo de la zona, la barra) se transforman de una
 * pantalla a otra. Sin soporte o con movimiento reducido, cambia sin más.
 */
export function withTransition(update: () => void): void {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof document.startViewTransition !== 'function') {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}
