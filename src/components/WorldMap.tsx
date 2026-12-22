import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { zones } from '../data/zones';
import { atmosphereOf, atmosphereVars } from '../data/atmospheres';
import { useGameStore } from '../store/gameStore';
import { playClick } from '../lib/sfx';
import { withTransition } from '../lib/transition';
import { getLootItem } from '../utils/loot';
import { Diorama } from '../art/Diorama';
import { Creature } from '../art/Creature';
import { Grimoire } from './Grimoire';
import { Icon } from './Icon';
import { Sky } from './Sky';
import { ZoneName } from './ZoneName';

const XP_PER_LEVEL = 100;

export function WorldMap() {
  const player = useGameStore((state) => state.player);
  const lastZoneId = useGameStore((state) => state.challenge.currentZoneId);
  const startZone = useGameStore((state) => state.startZone);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);
  const toggleSound = useGameStore((state) => state.toggleSound);

  const isDone = (zone: (typeof zones)[number]) => player.inventory.includes(getLootItem(zone));
  const suggested = zones.find((zone) => !isDone(zone)) ?? zones[0];

  const [openId, setOpenId] = useState(suggested.id);
  // Franja que se convierte en (o vuelve de) la pantalla de combate.
  const [morphId, setMorphId] = useState(lastZoneId);
  const [grimoireOpen, setGrimoireOpen] = useState(false);

  const xpNeeded = player.level * XP_PER_LEVEL;
  const xpPercent = Math.min(100, Math.round((player.xp / xpNeeded) * 100));

  // Descarga el editor mientras se elige zona, para que entrar sea inmediato.
  useEffect(() => {
    void import('./challenge/ChallengeScreen');
  }, []);

  function enter(zoneId: string) {
    playClick(soundEnabled);
    flushSync(() => setMorphId(zoneId));
    withTransition(() => startZone(zoneId));
  }

  return (
    <main className="screen world-screen">
      <header className="bar hud">
        <h1 className="hud-logo">CodeQuest</h1>
        <div className="hud-level">
          <span>Nivel {player.level}</span>
          <span
            className="xp-track"
            role="progressbar"
            aria-label="Experiencia para el siguiente nivel"
            aria-valuenow={player.xp}
            aria-valuemin={0}
            aria-valuemax={xpNeeded}
          >
            <span style={{ width: `${xpPercent}%` }} />
          </span>
          <span className="hud-xp">
            {player.xp}/{xpNeeded} XP
          </span>
        </div>
        <span className="hud-gold">
          <i className="coin" aria-hidden="true" />
          {player.gold}
          <span className="sr-only"> de oro</span>
        </span>
        <button
          className="hud-btn"
          onClick={() => {
            playClick(soundEnabled);
            setGrimoireOpen(true);
          }}
        >
          <Icon name="book" />
          <span className="hud-btn-label">Grimorio</span>
        </button>
        <button
          className="hud-btn settings-btn"
          aria-pressed={soundEnabled}
          onClick={() => {
            // Con el valor nuevo: suena al activarlo, calla al quitarlo.
            playClick(!soundEnabled);
            toggleSound();
          }}
        >
          <Icon name={soundEnabled ? 'soundOn' : 'soundOff'} />
          <span className="hud-btn-label">Sonido</span>
        </button>
      </header>

      <div className="bands">
        {zones.map((zone) => {
          const atmosphere = atmosphereOf(zone.id);
          const open = zone.id === openId;
          const done = isDone(zone);
          return (
            <button
              key={zone.id}
              className={`band zone-card${open ? ' is-open' : ''}`}
              style={{ ...atmosphereVars(zone.id), viewTransitionName: morphId === zone.id ? 'sky' : undefined }}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setOpenId(zone.id);
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setOpenId(zone.id);
              }}
              onClick={() => enter(zone.id)}
            >
              <Sky night={zone.id === 'recursion'} />
              <span className="zone-time">{atmosphere.time}</span>
              <span className="zone-art">
                <Diorama zoneId={zone.id} />
              </span>
              <span className="zone-text">
                <ZoneName name={zone.name} />
                <span className="zone-more">
                  <span className="zone-desc">{zone.description}</span>
                  <span className="zone-foes" aria-hidden="true">
                    {zone.challenges.map((challenge) => (
                      <Creature key={challenge.id} id={challenge.id} shade={atmosphere.deep} />
                    ))}
                  </span>
                </span>
                <span className="zone-meta">
                  {done ? (
                    <span className="zone-done">
                      <Icon name="check" /> Superada
                    </span>
                  ) : (
                    `${zone.challenges.length} enemigos`
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {grimoireOpen && <Grimoire onClose={() => setGrimoireOpen(false)} />}
    </main>
  );
}
