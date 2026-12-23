import type { ReactNode } from 'react';
import type { Zone } from '../../types/zone';
import type { CodeChallenge } from '../../types/challenge';
import { atmosphereOf } from '../../data/atmospheres';
import { Creature } from '../../art/Creature';
import { Pedestal } from '../../art/Diorama';
import { Icon } from '../Icon';
import { Sky } from '../Sky';

interface EnemyStageProps {
  zone: Zone;
  challenge: CodeChallenge;
  /** Texto de la esquina: qué combate es. */
  label: string;
  /** Lo que dice el enemigo. */
  speech: string;
  children: ReactNode;
  /** Casos superados en el último intento: cada uno es un trozo roto. */
  broken: number[];
  highlighted: number | null;
  /** Cambia con cada fallo para repetir la sacudida del enemigo. */
  misses: number;
  reward: { xp: number; gold: number } | null;
  onLeave: () => void;
}

export function EnemyStage({ zone, challenge, label, speech, children, broken, highlighted, misses, reward, onLeave }: EnemyStageProps) {
  const total = challenge.testCases.length;

  return (
    <section className="stage" aria-label="Enemigo">
      <Sky night={zone.id === 'recursion'} />

      <header className="stage-top">
        <button className="stage-back" onClick={onLeave}>
          <Icon name="back" /> Mapa
        </button>
        <span>{zone.name}</span>
        <span className="stage-count">
          {label}
        </span>
      </header>

      <p className="speech" key={speech} aria-live="polite">
        {speech}
      </p>

      <div className="arena">
        <Pedestal zoneId={zone.id} />
        <div key={misses} className={misses > 0 ? 'foe foe-hit' : 'foe'}>
          <Creature
            id={challenge.id}
            shade={atmosphereOf(zone.id).deep}
            pieces={total}
            broken={broken}
            highlighted={highlighted}
          />
        </div>
        {reward && (
          <p className="reward">
            <span>+{reward.xp} XP</span>
            <span>+{reward.gold} oro</span>
          </p>
        )}
      </div>

      <div className="mission">
        <h1 className="enemy-name">{challenge.enemy.name}</h1>
        <p className="hp">
          <span className="sr-only">
            Vida: {total - broken.length} de {total}
          </span>
          {challenge.testCases.map((_, i) => (
            <i key={i} aria-hidden="true" className={`${broken.includes(i) ? 'hp-lost' : ''}${highlighted === i ? ' hp-lit' : ''}`} />
          ))}
        </p>
        {children}
      </div>
    </section>
  );
}
