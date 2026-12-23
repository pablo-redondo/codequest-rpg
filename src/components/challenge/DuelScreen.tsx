import { useEffect, useRef, useState } from 'react';
import { duelGold, useCurrentChallenge, useCurrentZone, useGameStore } from '../../store/gameStore';
import { atmosphereVars } from '../../data/atmospheres';
import { DUELS } from '../../data/duels';
import { VOICES } from '../../data/voices';
import { fightDuel, type DuelVerdict } from '../../lib/duel';
import { playClick, playMiss, playPass } from '../../lib/sfx';
import { withTransition } from '../../lib/transition';
import { formatValue } from '../../utils/format';
import { Icon } from '../Icon';
import { CodeEditor } from './CodeEditor';
import { EnemyStage } from './EnemyStage';
import type { CodeChallenge } from '../../types/challenge';
import type { Zone } from '../../types/zone';

/** Pruebas fallidas antes de que el juego eche una mano. */
const CLUE_AFTER = 3;
const EVERY_PIECE = [0, 1, 2, 3];

type Trial = { input: string; verdict: Exclude<DuelVerdict, { kind: 'invalid' }> };

export function DuelScreen() {
  const zone = useCurrentZone();
  const challenge = useCurrentChallenge();
  const code = useGameStore((state) => (challenge ? state.foes[challenge.id]?.code : undefined));

  if (!zone || !challenge || !code) return null;
  return <DuelRunner key={challenge.id} zone={zone} challenge={challenge} code={code} />;
}

const show = (outcome: Trial['verdict']['mine']) => ('error' in outcome ? 'un error' : formatValue(outcome.value));

function DuelRunner({ zone, challenge, code }: { zone: Zone; challenge: CodeChallenge; code: string }) {
  const goToWorld = useGameStore((state) => state.goToWorld);
  const winDuel = useGameStore((state) => state.winDuel);
  const alreadyWon = useGameStore((state) => state.foes[challenge.id]?.duelWon ?? false);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);

  const [practice] = useState(alreadyWon);
  const [input, setInput] = useState('');
  const [trials, setTrials] = useState<Trial[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gold: number } | null>(null);
  const [speech, setSpeech] = useState(VOICES[challenge.id].duel);

  const won = trials[0]?.verdict.kind === 'broken';
  const misses = trials.filter((t) => t.verdict.kind === 'same').length;
  const example = challenge.testCases[0].args.map(formatValue).join(', ');

  const present = useRef(true);
  useEffect(() => {
    present.current = true;
    return () => {
      present.current = false;
    };
  }, []);

  async function test(event: React.FormEvent) {
    event.preventDefault();
    playClick(soundEnabled);
    setRunning(true);
    const verdict = await fightDuel(challenge, code, input);
    if (!present.current) return;
    setRunning(false);

    if (verdict.kind === 'invalid') {
      setProblem(verdict.message);
      return;
    }
    setProblem(null);
    if (verdict.kind === 'same' && trials.some((t) => t.input === input.trim())) {
      setProblem('Esa ya la has probado.');
      return;
    }
    setTrials((prev) => [{ input: input.trim(), verdict }, ...prev]);
    if (verdict.kind === 'broken') {
      playPass(soundEnabled);
      setReward(winDuel(misses));
      setSpeech('¡Eso no estaba en los casos de prueba!');
      window.scrollTo({ top: 0 });
    } else {
      playMiss(soundEnabled);
      setSpeech(misses % 2 === 0 ? '¿Lo ves? Clavado.' : 'Igualito que el tuyo. ¿Te rindes?');
    }
  }

  function leave() {
    playClick(soundEnabled);
    withTransition(goToWorld);
  }

  return (
    <main className={`screen challenge-screen duel-screen${won ? ' is-won' : ''}`} style={atmosphereVars(zone.id)}>
      <EnemyStage
        zone={zone}
        challenge={challenge}
        label="Duelo"
        speech={speech}
        broken={won ? EVERY_PIECE : []}
        highlighted={null}
        misses={misses}
        reward={won && reward && reward.gold > 0 ? reward : null}
        onLeave={leave}
      >
        <p className="mission-prompt">
          Ha copiado tu hechizo, pero con un fallo que los casos de prueba no ven. Encuentra unos valores con los que su
          código y el tuyo no den lo mismo.
        </p>
        <p className="mission-concept">Lo que tenía que hacer: {challenge.prompt}</p>
      </EnemyStage>

      <section className="workbench" aria-label="Duelo">
        <CodeEditor zoneId={zone.id} value={DUELS[challenge.id].code} label="Código del enemigo" file={`${challenge.functionName}.copia.js`} />

        {trials.length > 0 && (
          <ol className="trials" aria-label="Pruebas" aria-live="polite">
            {trials.map(({ input: tried, verdict }) => (
              <li key={tried} className={verdict.kind === 'broken' ? 'trial trial-broken' : 'trial'}>
                <code>{`${challenge.functionName}(${tried})`}</code>
                <span>
                  Tú: <code>{show(verdict.mine)}</code>
                </span>
                <span>
                  Copia: <code>{show(verdict.theirs)}</code>
                </span>
              </li>
            ))}
          </ol>
        )}

        {misses >= CLUE_AFTER && !won && <p className="hint-box">{DUELS[challenge.id].clue}</p>}

        <div className="dock">
          {won ? (
            <div className="feedback-box feedback-correct">
              <div>
                <strong>¡Copia rota!</strong>
                <p>Acabas de escribir el caso de prueba que faltaba.</p>
              </div>
              <button className="btn-primary" onClick={leave}>
                Volver al mapa
                <Icon name="arrow" />
              </button>
            </div>
          ) : (
            <form className="duel-form" onSubmit={test}>
              <label className="duel-call">
                <span className="sr-only">Valores para {challenge.functionName}</span>
                <span aria-hidden="true">{challenge.functionName}(</span>
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={example}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-describedby="duel-note"
                />
                <span aria-hidden="true">)</span>
              </label>
              <button className="btn-primary" disabled={running}>
                Probar
              </button>
              <p id="duel-note" className={problem ? 'duel-note duel-problem' : 'duel-note'} role="status">
                {problem ?? (practice ? 'Ya ganaste este duelo: ahora es por gusto.' : `En juego: ${duelGold(misses)} de oro. Cada prueba fallida lo baja.`)}
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
