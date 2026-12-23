import { useEffect, useRef, useState } from 'react';
import { hintPrice, useCurrentChallenge, useCurrentZone, useGameStore, type Victory } from '../../store/gameStore';
import { DEFAULT_TIMEOUT_MS, runChallenge } from '../../lib/codeRunner';
import { spells } from '../../data/spells';
import { playClick, playMiss, playPass } from '../../lib/sfx';
import { withTransition } from '../../lib/transition';
import { atmosphereVars } from '../../data/atmospheres';
import { formatValue } from '../../utils/format';
import { tauntFor, UNTOUCHED } from '../../lib/taunt';
import { VOICES } from '../../data/voices';
import { Icon } from '../Icon';
import { EnemyStage } from './EnemyStage';
import { CodeEditor } from './CodeEditor';
import { TestCasesPanel } from './TestCasesPanel';
import { SpellBar } from './SpellBar';
import { FeedbackArea, type ChallengeStatus } from './FeedbackArea';
import type { ChallengeResult, CodeChallenge } from '../../types/challenge';
import type { Spell } from '../../types/spell';
import type { Zone } from '../../types/zone';

const ATTACK_KEYS = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ ↵' : 'Ctrl ↵';

export function ChallengeScreen() {
  const zone = useCurrentZone();
  const challenge = useCurrentChallenge();

  if (!zone || !challenge) return null;

  // key={challenge.id} remonta este subárbol al cambiar de reto, así el
  // estado local (código, feedback, hechizos usados) arranca limpio sin
  // necesidad de un useEffect que sincronice manualmente el estado.
  return <ChallengeRunner key={challenge.id} zone={zone} challenge={challenge} />;
}

interface ChallengeRunnerProps {
  zone: Zone;
  challenge: CodeChallenge;
}

function ChallengeRunner({ zone, challenge }: ChallengeRunnerProps) {
  const challengeIndex = useGameStore((state) => state.challenge.challengeIndex);
  const unlockedSpellIds = useGameStore((state) => state.skills.unlockedSpells);
  const applyChallengeResult = useGameStore((state) => state.applyChallengeResult);
  const startDuel = useGameStore((state) => state.startDuel);
  const buyHint = useGameStore((state) => state.buyHint);
  const gold = useGameStore((state) => state.player.gold);
  const streak = useGameStore((state) => state.player.streak);
  const duelWon = useGameStore((state) => state.foes[challenge.id]?.duelWon);
  const goToWorld = useGameStore((state) => state.goToWorld);
  const nextChallenge = useGameStore((state) => state.nextChallenge);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);

  const [code, setCode] = useState(challenge.starterCode);
  const [status, setStatus] = useState<ChallengeStatus>('idle');
  const [result, setResult] = useState<ChallengeResult | null>(null);
  const [victory, setVictory] = useState<Victory | null>(null);
  const [speech, setSpeech] = useState(VOICES[challenge.id].intro);

  // Si el jugador se marcha mientras su código se ejecuta, el resultado se
  // descarta: la store ya puede estar en otro enemigo.
  const present = useRef(true);
  useEffect(() => {
    present.current = true;
    return () => {
      present.current = false;
    };
  }, []);

  // El enemigo conserva los trozos rotos mientras se ejecuta el siguiente ataque.
  const [broken, setBroken] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [highlighted, setHighlighted] = useState<number | null>(null);

  // Efectos de los hechizos, todos ámbito-reto (se resetean al cambiar de reto
  // porque ChallengeRunner se remonta con key={challenge.id}).
  const [usedSpellIds, setUsedSpellIds] = useState<Set<string>>(new Set());
  const [extendedTimeout, setExtendedTimeout] = useState(false);
  const [revealedHiddenIndices, setRevealedHiddenIndices] = useState<number[]>([]);
  const [hintsBought, setHintsBought] = useState(0);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);

  const isRunning = status === 'running';
  const hints = challenge.hints ?? [];
  const price = hintPrice(hintsBought, misses);
  const isLastChallenge = challengeIndex + 1 >= zone.challenges.length;
  const unlockedSpells = spells.filter((spell) => unlockedSpellIds.includes(spell.id));
  const effectiveTimeoutMs = extendedTimeout ? DEFAULT_TIMEOUT_MS * 1.5 : DEFAULT_TIMEOUT_MS;

  async function handleAttack() {
    if (isRunning || diagnosing || status === 'pass') return;
    playClick(soundEnabled);
    if (code.trim() === challenge.starterCode.trim()) {
      setSpeech(UNTOUCHED);
      window.scrollTo({ top: 0 });
      return;
    }
    setStatus('running');
    setResult(null);

    const outcome = await runChallenge(code, challenge, { timeoutMs: effectiveTimeoutMs });
    if (!present.current) return;

    setResult(outcome);
    setSpeech(tauntFor(challenge, outcome));
    setStatus(outcome.outcome);
    setVictory(applyChallengeResult(outcome, code));
    setBroken(outcome.cases.flatMap((c, i) => (c.passed ? [i] : [])));
    // Mismo momento en que el enemigo revienta en pantalla.
    if (outcome.outcome === 'pass') {
      playPass(soundEnabled);
      // En móvil el enemigo queda por encima del editor: que se vea reventar.
      window.scrollTo({ top: 0 });
    } else {
      playMiss(soundEnabled);
      setMisses((n) => n + 1);
      requestAnimationFrame(() => document.querySelector('.case-fail')?.scrollIntoView({ block: 'nearest' }));
    }
  }

  function handleHint() {
    playClick(soundEnabled);
    if (!buyHint(price)) return;
    setHintMessage(hints[hintsBought]);
    setHintsBought((n) => n + 1);
  }

  function markUsed(spellId: string) {
    setUsedSpellIds((prev) => new Set(prev).add(spellId));
  }

  async function handleCastSpell(spell: Spell) {
    playClick(soundEnabled);
    switch (spell.effect) {
      case 'reveal-first-failure': {
        // Marca el hechizo como usado ANTES del await: si no, un doble-clic
        // rápido puede disparar dos dry-runs concurrentes (el botón no se
        // deshabilita hasta que la promesa resuelve).
        markUsed(spell.id);
        // Ejecución de diagnóstico: corre el código en el worker pero NUNCA
        // llama a applyChallengeResult, así no cuenta como intento.
        setDiagnosing(true);
        const dryRun = await runChallenge(code, challenge, { timeoutMs: effectiveTimeoutMs });
        if (!present.current) return;
        setDiagnosing(false);

        const firstFailureIndex = dryRun.cases.findIndex((c) => !c.passed);
        if (firstFailureIndex === -1) {
          setHintMessage('Tu código ya pasa todos los casos que puedo ver. ¡Ataca para confirmarlo!');
          return;
        }
        const failedCase = dryRun.cases[firstFailureIndex];
        const meta = challenge.testCases[firstFailureIndex];
        if (meta.hidden) {
          setHintMessage('Un caso oculto sigue fallando. Revisa casos límite que no ves en pantalla.');
        } else {
          setHintMessage(
            `Falla "${meta.description ?? `caso ${firstFailureIndex + 1}`}": esperado ` +
              `${formatValue(failedCase.expected)}, obtuviste ${formatValue(failedCase.actual)}.`,
          );
        }
        return;
      }

      case 'extend-timeout': {
        setExtendedTimeout(true);
        markUsed(spell.id);
        return;
      }

      case 'reveal-hidden-case': {
        const nextHiddenIndex = challenge.testCases.findIndex(
          (tc, i) => tc.hidden && !revealedHiddenIndices.includes(i),
        );
        if (nextHiddenIndex !== -1) {
          setRevealedHiddenIndices((prev) => [...prev, nextHiddenIndex]);
        }
        markUsed(spell.id);
        return;
      }

      case 'reveal-base-case-hint': {
        setHintMessage(challenge.hints?.[0] ?? 'Este reto no tiene pistas adicionales registradas.');
        markUsed(spell.id);
        return;
      }
    }
  }

  return (
    <main className={`screen challenge-screen${status === 'pass' ? ' is-won' : ''}`} style={atmosphereVars(zone.id)}>
      <EnemyStage
        zone={zone}
        challenge={challenge}
        label={`${challengeIndex + 1} de ${zone.challenges.length}`}
        speech={speech}
        broken={broken}
        highlighted={highlighted}
        misses={misses}
        reward={status === 'pass' && victory ? { xp: victory.xpGained, gold: victory.goldGained } : null}
        onLeave={() => {
          playClick(soundEnabled);
          withTransition(goToWorld);
        }}
      >
        <p className="mission-prompt">{challenge.prompt}</p>
        <p className="mission-concept">{challenge.conceptExplanation}</p>
      </EnemyStage>

      <section className="workbench" aria-label="Tu código">
        <CodeEditor
          zoneId={zone.id}
          value={code}
          onChange={setCode}
          readOnly={isRunning || status === 'pass'}
          file={`${challenge.functionName}.js`}
          onSubmit={handleAttack}
        >
          {code !== challenge.starterCode && status !== 'pass' && (
            <button className="editor-action" disabled={isRunning} onClick={() => setCode(challenge.starterCode)}>
              <Icon name="reset" /> Empezar de nuevo
            </button>
          )}
        </CodeEditor>

        <TestCasesPanel
          functionName={challenge.functionName}
          testCases={challenge.testCases}
          caseResults={result?.cases ?? null}
          revealedHiddenIndices={revealedHiddenIndices}
          onHighlight={setHighlighted}
        />

        {hintMessage && (
          <p className="hint-box" role="status">
            {hintMessage}
          </p>
        )}

        <div className="dock">
          <FeedbackArea
            status={status}
            result={result}
            victory={victory}
            taunt={speech}
            isLastChallenge={isLastChallenge}
            onNext={() => {
              playClick(soundEnabled);
              withTransition(nextChallenge);
            }}
            onDuel={
              duelWon
                ? undefined
                : () => {
                    playClick(soundEnabled);
                    withTransition(() => startDuel(challenge.id));
                  }
            }
          />
          {status !== 'pass' && (
            <div className="dock-actions">
              <SpellBar
                spells={unlockedSpells}
                usedSpellIds={usedSpellIds}
                disabled={isRunning || diagnosing}
                onCast={handleCastSpell}
              >
                {hintsBought < hints.length && (
                  <button className="spell-btn" disabled={isRunning || gold < price} onClick={handleHint}>
                    <Icon name="bulb" />
                    {price === 0 ? 'Pista gratis' : `Pista por ${price} de oro`}
                  </button>
                )}
              </SpellBar>
              {streak > 1 && <span className="streak">Racha de {streak}</span>}
              <button className="btn-primary action-button" onClick={handleAttack} disabled={isRunning || diagnosing}>
                {isRunning ? 'Atacando…' : 'Atacar'}
                {!isRunning && <kbd aria-hidden="true">{ATTACK_KEYS}</kbd>}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
