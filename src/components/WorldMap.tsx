import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { zones } from '../data/zones';
import { atmosphereOf, atmosphereVars } from '../data/atmospheres';
import { nextDuel, useGameStore } from '../store/gameStore';
import { playClick } from '../lib/sfx';
import { withTransition } from '../lib/transition';
import { getLootItem } from '../utils/loot';
import type { Zone } from '../types/zone';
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
  const foes = useGameStore((state) => state.foes);
  const startDuel = useGameStore((state) => state.startDuel);
  const startZone = useGameStore((state) => state.startZone);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);
  const toggleSound = useGameStore((state) => state.toggleSound);

  const isDone = (zone: Zone) => player.inventory.includes(getLootItem(zone));
  const suggested = zones.find((zone) => !isDone(zone)) ?? zones[0];

  const [openId, setOpenId] = useState(suggested.id);
  // Franja que se convierte en (o vuelve de) la pantalla de combate.
  const [morphId, setMorphId] = useState(lastZoneId);
  const [grimoireOpen, setGrimoireOpen] = useState(false);

  const beatenTotal = Object.values(foes).filter((foe) => foe.beaten).length;
  const foeTotal = zones.reduce((sum, zone) => sum + zone.challenges.length, 0);
  const xpNeeded = player.level * XP_PER_LEVEL;
  const xpPercent = Math.min(100, Math.round((player.xp / xpNeeded) * 100));

  // Descarga el editor mientras se elige zona, para que entrar sea inmediato.
  useEffect(() => {
    void import('./challenge/ChallengeScreen');
  }, []);

  /** Una zona superada ofrece sus duelos pendientes; sin ellos, se repite. */
  function enter(zone: Zone) {
    playClick(soundEnabled);
    flushSync(() => setMorphId(zone.id));
    const duel = isDone(zone) ? nextDuel(zone, foes) : undefined;
    withTransition(() => (duel ? startDuel(duel.id) : startZone(zone.id)));
  }

  return (
    <main className="screen world-screen">
      <header className="bar hud">
        <h1 className="hud-logo">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          CodeQuest
        </h1>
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
          <span className="hud-count">
            {beatenTotal}/{foeTotal}
            <span className="sr-only"> enemigos vencidos</span>
          </span>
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
          const duel = done ? nextDuel(zone, foes) : undefined;
          const beaten = zone.challenges.filter((c) => foes[c.id]?.beaten).length;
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
              onClick={() => enter(zone)}
            >
              <Sky night={zone.id === 'recursion'} />
              <span className="zone-time">{atmosphere.time}</span>
              <span className="zone-art">
                <Diorama zoneId={zone.id} />
              </span>
              <span className="zone-text">
                <ZoneName name={zone.name} />
                <span className="zone-more">
                  <span className="zone-desc">{duel ? `Han copiado tu código. Duelo con ${duel.enemy.name}` : zone.description}</span>
                  <span className="zone-foes" aria-hidden="true">
                    {zone.challenges.map((challenge) => (
                      <Creature key={challenge.id} id={challenge.id} shade={atmosphere.deep} />
                    ))}
                  </span>
                </span>
                <span className="zone-foot">
                  <span className="zone-meta">
                    {done ? (
                      <span className="zone-done">
                        <Icon name={duel ? 'duel' : 'check'} /> {duel ? 'Duelo' : 'Superada'}
                      </span>
                    ) : (
                      beaten > 0 ? `${beaten} de ${zone.challenges.length} vencidos` : `${zone.challenges.length} enemigos`
                    )}
                  </span>
                  <span className="zone-go">
                    {duel ? 'Retar' : done ? 'Repetir' : beaten > 0 ? 'Continuar' : 'Entrar'}
                    <Icon name="arrow" />
                  </span>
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
