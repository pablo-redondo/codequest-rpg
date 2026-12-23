import type { ChallengeResult } from '../../types/challenge';
import { FLAWLESS_BONUS_XP, type Victory } from '../../store/gameStore';
import { Icon } from '../Icon';

export type ChallengeStatus = 'idle' | 'running' | 'pass' | 'fail' | 'error' | 'timeout';

interface FeedbackAreaProps {
  status: ChallengeStatus;
  result: ChallengeResult | null;
  victory: Victory | null;
  /** Réplica del enemigo: en móvil, el bocadillo queda fuera de la vista. */
  taunt: string;
  isLastChallenge: boolean;
  onNext: () => void;
  /** Ausente si el duelo con este enemigo ya está ganado. */
  onDuel?: () => void;
}

function messageFor(status: ChallengeStatus, result: ChallengeResult | null): { title: string; text: string } | null {
  if (status === 'fail') {
    const passed = result?.cases.filter((c) => c.passed).length ?? 0;
    return {
      title: passed === 0 ? 'Ni un rasguño' : `¡Le has arrancado ${passed === 1 ? 'un trozo' : `${passed} trozos`}!`,
      text: 'Mira los casos en rojo, corrige el código y vuelve a atacar.',
    };
  }
  if (status === 'error') {
    const ran = (result?.cases.length ?? 0) > 0;
    return {
      title: ran ? 'Tu código ha fallado a mitad' : 'El código no ha podido ejecutarse',
      text: `${result?.errorMessage ?? 'Error desconocido.'}${ran ? '' : ' No cuenta como fallo.'}`,
    };
  }
  if (status === 'timeout') {
    return {
      title: 'El código tarda demasiado',
      text: 'Puede ser un bucle infinito: revisa cuándo terminan tus bucles o llamadas recursivas.',
    };
  }
  return null;
}

export function FeedbackArea({ status, result, victory, taunt, isLastChallenge, onNext, onDuel }: FeedbackAreaProps) {
  const message = messageFor(status, result);

  return (
    <div className="feedback" aria-live="polite">
      {status === 'pass' && (
        <div className="feedback-box feedback-correct">
          <div>
            <strong>¡Derrotado!</strong>
            {victory?.flawless && (
              <p>
                A la primera: +{FLAWLESS_BONUS_XP} XP extra.
                {victory.streak > 1 && ` Llevas ${victory.streak} seguidos.`}
              </p>
            )}
            {victory?.level && <p className="feedback-news">Subes al nivel {victory.level}</p>}
            {victory?.spells.map((spell) => (
              <p key={spell.id} className="feedback-news">
                Hechizo nuevo: {spell.name}
              </p>
            ))}
          </div>
          <div className="feedback-actions">
            {onDuel && (
              <button className="spell-btn duel-btn" onClick={onDuel}>
                <Icon name="duel" /> Duelo
              </button>
            )}
            <button className="btn-primary" onClick={onNext}>
              {isLastChallenge ? 'Ver resultados' : 'Siguiente enemigo'}
              <Icon name="arrow" />
            </button>
          </div>
        </div>
      )}
      {message && (
        <div className="feedback-box feedback-wrong">
          <strong>{message.title}</strong>
          <p className="feedback-taunt" aria-hidden="true">
            {taunt}
          </p>
          <p>{message.text}</p>
        </div>
      )}
    </div>
  );
}
