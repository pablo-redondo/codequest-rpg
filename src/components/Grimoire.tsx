import { useEffect, useRef } from 'react';
import { CONCEPT_META, spells } from '../data/spells';
import { zones } from '../data/zones';
import { atmosphereVars } from '../data/atmospheres';
import { useGameStore } from '../store/gameStore';
import { getLootItem } from '../utils/loot';
import { Creature } from '../art/Creature';
import { Bestiary } from './Bestiary';
import { Icon, type IconName } from './Icon';

/** Nivel de maestría a partir del cual la barra se ve llena. */
const MASTERY_MAX = 5;

/** Panel lateral con todo lo que el jugador ha ganado. */
export function Grimoire({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { unlockedSpells, masteryByConcept } = useGameStore((state) => state.skills);
  const inventory = useGameStore((state) => state.player.inventory);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="grimoire"
      aria-labelledby="grimoire-title"
      onClose={(event) => {
        // Se desmonta al terminar la animación de salida, no antes.
        const leaving = event.currentTarget.getAnimations?.() ?? [];
        void Promise.allSettled(leaving.map((animation) => animation.finished)).then(onClose);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="grimoire-body">
        <header className="grimoire-header">
          <h2 id="grimoire-title">Grimorio</h2>
          <button className="icon-btn" aria-label="Cerrar" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </header>

        <Bestiary />

        <section>
          <h3>Hechizos</h3>
          <ul className="spell-list">
            {spells.map((spell) => {
              const unlocked = unlockedSpells.includes(spell.id);
              const missing = spell.threshold - masteryByConcept[spell.concept];
              return (
                <li key={spell.id} className={unlocked ? 'spell-row' : 'spell-row spell-locked'}>
                  <Icon name={unlocked ? (spell.id as IconName) : 'lock'} />
                  <div>
                    <strong>{spell.name}</strong>
                    <p>{spell.description}</p>
                    {!unlocked && (
                      <p className="spell-requirement">
                        Te {missing === 1 ? 'falta 1 victoria' : `faltan ${missing} victorias`} de{' '}
                        {CONCEPT_META[spell.concept].label.toLowerCase()}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h3>Maestría</h3>
          <ul className="mastery-list">
            {zones.map((zone) => {
              const level = masteryByConcept[zone.concept];
              return (
                <li key={zone.id} style={atmosphereVars(zone.id)}>
                  <span>{CONCEPT_META[zone.concept].label}</span>
                  <span className="mastery-blocks" aria-hidden="true">
                    {Array.from({ length: MASTERY_MAX }, (_, i) => (
                      <i key={i} className={i < level ? 'on' : undefined} />
                    ))}
                  </span>
                  <span className="mastery-count">{level}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h3>Pergaminos</h3>
          <ul className="scroll-grid">
            {zones.map((zone) => {
              const owned = inventory.includes(getLootItem(zone));
              return (
                <li key={zone.id} className={owned ? undefined : 'scroll-missing'} style={atmosphereVars(zone.id)}>
                  <span className="scroll-art">
                    <Creature id="scroll" shade="#170d38" />
                  </span>
                  {CONCEPT_META[zone.concept].label}
                  {!owned && <span className="sr-only"> (sin conseguir)</span>}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </dialog>
  );
}
