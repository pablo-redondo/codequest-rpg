import { useState } from 'react';
import { zones } from '../data/zones';
import { useGameStore } from '../store/gameStore';
import { MasteryBars } from './MasteryBars';
import { Grimoire } from './Grimoire';
import { SettingsToggle } from './SettingsToggle';
import { playClick } from '../lib/sfx';

const XP_PER_LEVEL = 100;

type WorldView = 'zones' | 'progress';

export function WorldMap() {
  const player = useGameStore((state) => state.player);
  const skills = useGameStore((state) => state.skills);
  const startZone = useGameStore((state) => state.startZone);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);
  const xpProgress = (player.xp / (player.level * XP_PER_LEVEL)) * 100;

  // Solo cuenta en pantallas donde no caben las dos columnas: ahí el CSS
  // muestra las pestañas y oculta el panel que no toca. En escritorio se ven
  // ambos paneles a la vez y este estado no tiene efecto.
  const [view, setView] = useState<WorldView>('zones');

  function changeView(next: WorldView) {
    playClick(soundEnabled);
    setView(next);
  }

  return (
    <div className="screen world-screen" data-view={view}>
      <header className="world-header">
        <h2 className="world-title">🗺️ Mapa del Mundo</h2>
        <SettingsToggle />
      </header>

      <div className="world-hud">
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-icon">⭐</span>
            <span>Nivel {player.level}</span>
          </div>
          <div className="stat">
            <span className="stat-icon">✨</span>
            <span>{player.xp} XP</span>
          </div>
          <div className="stat">
            <span className="stat-icon">💰</span>
            <span>{player.gold} Gold</span>
          </div>
          <div className="stat">
            <span className="stat-icon">🎒</span>
            <span>{player.inventory.length} items</span>
          </div>
        </div>

        <div className="xp-bar-container">
          <div className="xp-bar-label">XP al siguiente nivel</div>
          <div className="xp-bar-track">
            <div
              className="xp-bar-fill"
              style={{ width: `${Math.min(100, xpProgress)}%` }}
            />
          </div>
          <div className="xp-bar-pct">{Math.round(xpProgress)}%</div>
        </div>
      </div>

      <div className="world-tabs" role="group" aria-label="Vista del mapa">
        <button className="world-tab" aria-pressed={view === 'zones'} onClick={() => changeView('zones')}>
          🧭 Zonas
        </button>
        <button className="world-tab" aria-pressed={view === 'progress'} onClick={() => changeView('progress')}>
          📖 Progreso
        </button>
      </div>

      <div className="world-body">
        <div className="zones-grid">
          {zones.map(zone => (
            <button
              key={zone.id}
              className="zone-card"
              style={{ '--zone-color': zone.color } as React.CSSProperties}
              onClick={() => {
                playClick(soundEnabled);
                startZone(zone.id);
              }}
            >
              <div className="zone-icon">{zone.icon}</div>
              <div className="zone-name">{zone.name}</div>
              <div className="zone-desc">{zone.description}</div>
              <div className="zone-missions">{zone.challenges.length} enemigos</div>
            </button>
          ))}
        </div>

        <aside className="world-side" aria-label="Progreso del jugador">
          <Grimoire unlockedSpellIds={skills.unlockedSpells} masteryByConcept={skills.masteryByConcept} />
          <MasteryBars masteryByConcept={skills.masteryByConcept} />
          {player.inventory.length > 0 && (
            <div className="inventory-section">
              <h3 className="inventory-title">🎒 Inventario</h3>
              <div className="inventory-grid">
                {player.inventory.map((item, i) => (
                  <span key={i} className="inventory-item" title={item}>{item}</span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
