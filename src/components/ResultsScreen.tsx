import { useEffect } from 'react';
import { useGameStore, useCurrentZone } from '../store/gameStore';
import { atmosphereOf, atmosphereVars } from '../data/atmospheres';
import { CONCEPT_META } from '../data/spells';
import { playClick, playVictory } from '../lib/sfx';
import { withTransition } from '../lib/transition';
import { Diorama } from '../art/Diorama';
import { Creature } from '../art/Creature';
import { Icon } from './Icon';
import { Sky } from './Sky';
import { ZoneName } from './ZoneName';

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  '--x': `${(i * 37) % 100}%`,
  '--delay': `${((i * 7) % 18) * 0.09}s`,
  '--size': `${14 + ((i * 5) % 4) * 6}px`,
  '--hue': ['#ff4d6a', '#ffd23f', '#4dc7f5', '#ffffff', '#8a4fe0'][i % 5],
}));

export function ResultsScreen() {
  const zone = useCurrentZone();
  const session = useGameStore((state) => state.session);
  const gold = useGameStore((state) => state.player.gold);
  const goToWorld = useGameStore((state) => state.goToWorld);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);

  useEffect(() => {
    playVictory(soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- suena una sola vez al entrar a resultados, no en cada cambio de soundEnabled
  }, []);

  if (!zone) return null;

  return (
    <main className="screen results-screen" style={atmosphereVars(zone.id)}>
      <Sky night={zone.id === 'recursion'} />
      <div className="confetti" aria-hidden="true">
        {CONFETTI.map((vars, i) => (
          <i key={i} style={vars as React.CSSProperties} />
        ))}
      </div>

      <div className="results-art">
        <Diorama zoneId={zone.id} />
      </div>

      <div className="results-text">
        <h1 className="results-title">
          <ZoneName name={zone.name} />
          <span className="results-verdict">{session.zoneFlawless ? 'Superada sin un solo fallo' : 'Superada'}</span>
        </h1>

        <dl className="results-stats">
          <div>
            <dt>Enemigos</dt>
            <dd>
              {session.sessionCorrect}/{zone.challenges.length}
            </dd>
          </div>
          <div>
            <dt>Experiencia</dt>
            <dd>+{session.sessionXP}</dd>
          </div>
          <div>
            <dt>Oro total</dt>
            <dd>{gold}</dd>
          </div>
        </dl>

        <p className="results-loot">
          <Creature id="scroll" shade={atmosphereOf(zone.id).deep} />
          <span>
            Has conseguido el <strong>pergamino de {CONCEPT_META[zone.concept].label.toLowerCase()}</strong>
          </span>
        </p>

        <button
          className="btn-primary"
          onClick={() => {
            playClick(soundEnabled);
            withTransition(goToWorld);
          }}
        >
          Volver al mapa
          <Icon name="arrow" />
        </button>
      </div>
    </main>
  );
}
