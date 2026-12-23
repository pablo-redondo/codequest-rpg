import type { ReactNode } from 'react';
import type { Spell } from '../../types/spell';
import { Icon, type IconName } from '../Icon';

interface SpellBarProps {
  /** Hechizos ya desbloqueados por el jugador. */
  spells: Spell[];
  usedSpellIds: Set<string>;
  disabled: boolean;
  onCast: (spell: Spell) => void;
  /** Otras ayudas que van en la misma fila. */
  children?: ReactNode;
}

export function SpellBar({ spells, usedSpellIds, disabled, onCast, children }: SpellBarProps) {
  return (
    <div className="spell-bar" role="group" aria-label="Ayudas">
      {children}
      {spells.map((spell) => (
        <button
          key={spell.id}
          className="spell-btn"
          disabled={disabled || usedSpellIds.has(spell.id)}
          onClick={() => onCast(spell)}
          title={spell.description}
        >
          <Icon name={spell.id as IconName} />
          {spell.name}
        </button>
      ))}
    </div>
  );
}
