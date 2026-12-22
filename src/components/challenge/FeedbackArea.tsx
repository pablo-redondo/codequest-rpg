import type { ChallengeResult } from '../../types/challenge';
import { FLAWLESS_BONUS_XP } from '../../store/gameStore';
import { Icon } from '../Icon';

export type ChallengeStatus = 'idle' | 'running' | 'pass' | 'fail' | 'error' | 'timeout';

interface FeedbackAreaProps {
  status: ChallengeStatus;
  result: ChallengeResult | null;
  flawless: boolean;
  isLastChallenge: boolean;
  onNext: () => void;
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
    return { title: 'El código no ha podido ejecutarse', text: result?.errorMessage ?? 'Error desconocido.' };
  }
  if (status === 'timeout') {
    return {
      title: 'El código tarda demasiado',
      text: 'Puede ser un bucle infinito: revisa cuándo terminan tus bucles o llamadas recursivas.',
    };
  }
  return null;
}

export function FeedbackArea({ status, result, flawless, isLastChallenge, onNext }: FeedbackAreaProps) {
  const message = messageFor(status, result);

  return (
    <div className="feedback" aria-live="polite">
      {status === 'pass' && (
        <div className="feedback-box feedback-correct">
          <div>
            <strong>¡Derrotado!</strong>
            {flawless && <p>A la primera: +{FLAWLESS_BONUS_XP} XP extra.</p>}
          </div>
          <button className="btn-primary" onClick={onNext}>
            {isLastChallenge ? 'Ver resultados' : 'Siguiente enemigo'}
            <Icon name="arrow" />
          </button>
        </div>
      )}
      {message && (
        <div className="feedback-box feedback-wrong">
          <strong>{message.title}</strong>
          <p>{message.text}</p>
        </div>
      )}
    </div>
  );
}
