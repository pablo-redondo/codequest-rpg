import { lazy, Suspense, useEffect } from 'react';
import { useCurrentChallenge, useCurrentZone, useGameStore } from './store/gameStore';
import { TitleScreen } from './components/TitleScreen';
import { WorldMap } from './components/WorldMap';
import { ResultsScreen } from './components/ResultsScreen';
import { atmosphereOf, atmosphereVars } from './data/atmospheres';
import type { Screen } from './types/zone';
import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource-variable/martian-mono/wght.css';
import './styles/game.css';

// CodeMirror (el editor real del ChallengeScreen) pesa la mayor parte del
// bundle. Se difiere a su propio chunk para que TitleScreen/WorldMap no
// paguen ese coste: solo se descarga cuando el jugador entra a un reto.
const ChallengeScreen = lazy(() =>
  import('./components/challenge/ChallengeScreen').then((module) => ({
    default: module.ChallengeScreen,
  })),
);

const DuelScreen = lazy(() =>
  import('./components/challenge/DuelScreen').then((module) => ({ default: module.DuelScreen })),
);

function App() {
  const screen = useGameStore((state) => state.screen);
  const enemyId = useCurrentChallenge()?.id;
  useScreenChrome(screen);

  return (
    <Suspense fallback={<ChallengeScreenFallback />}>
      {renderScreen(screen)}
      {screen !== 'title' && <FocusHeading key={`${screen}/${enemyId}`} />}
    </Suspense>
  );
}

/** Lo que rodea a la pantalla: título de la pestaña y color del navegador. */
function useScreenChrome(screen: Screen) {
  const zone = useCurrentZone();
  const challenge = useCurrentChallenge();
  const inZone = screen === 'challenge' || screen === 'duel' || screen === 'results';
  const place = !inZone ? undefined : screen === 'results' ? zone?.name : challenge?.enemy.name;
  const color = inZone && zone ? atmosphereOf(zone.id).sky : '#170d38';

  useEffect(() => {
    document.title = place ? `${place} · CodeQuest` : 'CodeQuest: aprende JavaScript venciendo monstruos';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [place, color]);
}

/**
 * Al cambiar de pantalla el foco va a su título, como en una página nueva.
 * Va dentro de Suspense para esperar a las pantallas que se cargan aparte.
 */
function FocusHeading() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const heading = document.querySelector('h1');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  }, []);
  return null;
}

function renderScreen(screen: Screen) {
  if (screen === 'title') return <TitleScreen />;
  if (screen === 'world') return <WorldMap />;
  if (screen === 'challenge') return <ChallengeScreen />;
  if (screen === 'duel') return <DuelScreen />;
  if (screen === 'results') return <ResultsScreen />;

  return null;
}

/** Mismo cielo que el combate, para que la transición no parpadee. */
function ChallengeScreenFallback() {
  const zoneId = useGameStore((state) => state.challenge.currentZoneId);
  return (
    <main className="screen challenge-screen" style={atmosphereVars(zoneId ?? '')}>
      <section className="stage" />
      <section className="workbench" role="status">
        Preparando el editor…
      </section>
    </main>
  );
}

export default App;
