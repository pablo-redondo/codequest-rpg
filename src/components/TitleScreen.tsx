import { zones } from '../data/zones';
import { atmosphereVars } from '../data/atmospheres';
import { useGameStore } from '../store/gameStore';
import { playClick } from '../lib/sfx';
import { withTransition } from '../lib/transition';
import { Wordmark } from '../art/Wordmark';
import { Creature } from '../art/Creature';
import { Icon } from './Icon';
import { Sky } from './Sky';

export function TitleScreen() {
  const goToScreen = useGameStore((state) => state.goToScreen);
  const soundEnabled = useGameStore((state) => state.settings.soundEnabled);
  const hasProgress = useGameStore((state) => state.player.gold > 0);

  return (
    <main className="screen title-screen">
      <div className="bands title-bands" aria-hidden="true">
        {zones.map((zone) => (
          <div key={zone.id} className="band" style={atmosphereVars(zone.id)}>
            <Sky night={zone.id === 'recursion'} />
          </div>
        ))}
      </div>

      <h1 className="title-heading">
        <span className="sr-only">CodeQuest</span>
        <Wordmark />
      </h1>

      <div className="bar title-bar">
        <p className="title-pitch">
          Cada monstruo se derrota programando. Escribe JavaScript de verdad y rómpelo pieza a pieza.
        </p>
        <button
          className="btn-primary"
          onClick={() => {
            playClick(soundEnabled);
            withTransition(() => goToScreen('world'));
          }}
        >
          {hasProgress ? 'Seguir jugando' : 'Empezar a jugar'}
          <Icon name="arrow" />
        </button>
      </div>
      <Creature id="maestro" shade="#170d38" className="title-master" />
    </main>
  );
}
