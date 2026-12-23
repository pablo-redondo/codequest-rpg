import { useState } from 'react';
import { zones } from '../data/zones';
import { atmosphereOf, atmosphereVars } from '../data/atmospheres';
import { useGameStore } from '../store/gameStore';
import { playClick } from '../lib/sfx';
import { withTransition } from '../lib/transition';
import { Creature } from '../art/Creature';
import { Icon } from './Icon';

const ALL = zones.flatMap((zone) => zone.challenges.map((challenge, index) => ({ zone, challenge, index })));

/** Los 15 enemigos: siluetas hasta vencerlos, y después se les puede volver a retar. */
export function Bestiary() {
  const foes = useGameStore((state) => state.foes);
  const startZone = useGameStore((state) => state.startZone);
  const startDuel = useGameStore((state) => state.startDuel);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = ALL.find(({ challenge }) => challenge.id === selectedId);
  const record = selectedId ? foes[selectedId] : undefined;

  function go(action: () => void) {
    playClick(soundEnabled);
    withTransition(action);
  }

  return (
    <section>
      <h3>
        Bestiario <span className="bestiary-count">{ALL.filter(({ challenge }) => foes[challenge.id]?.beaten).length} de {ALL.length}</span>
      </h3>
      <ul className="bestiary">
        {ALL.map(({ zone, challenge }) => {
          const foe = foes[challenge.id];
          const state = foe?.duelWon ? ', duelo ganado' : '';
          return (
            <li key={challenge.id}>
              <button
                className={foe?.beaten ? 'beast' : 'beast beast-unknown'}
                style={atmosphereVars(zone.id)}
                disabled={!foe?.beaten}
                aria-pressed={selectedId === challenge.id}
                aria-label={foe?.beaten ? `${challenge.enemy.name}${state}` : 'Enemigo sin vencer'}
                onClick={() => setSelectedId(challenge.id)}
              >
                <Creature id={challenge.id} shade={atmosphereOf(zone.id).deep} />
                {foe?.duelWon && (
                  <span className="beast-badge">
                    <Icon name="duel" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {selected && record && (
        <div className="beast-detail">
          <strong>{selected.challenge.enemy.name}</strong>
          <p>
            {record.misses === 0
              ? 'Vencido a la primera.'
              : `Resistió ${record.misses} ${record.misses === 1 ? 'ataque' : 'ataques'}.`}
            {record.duelWon && ' Duelo ganado.'}
          </p>
          <div className="beast-actions">
            <button className="spell-btn" onClick={() => go(() => startZone(selected.zone.id, selected.index))}>
              Repetir combate
            </button>
            {record.code && (
              <button className="spell-btn" onClick={() => go(() => startDuel(selected.challenge.id))}>
                <Icon name="duel" /> Duelo
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
