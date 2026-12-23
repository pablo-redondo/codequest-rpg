import { lazy, Suspense } from 'react';
import { useGameStore } from './store/gameStore';
import { TitleScreen } from './components/TitleScreen';
import { WorldMap } from './components/WorldMap';
import { ResultsScreen } from './components/ResultsScreen';
import { atmosphereVars } from './data/atmospheres';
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

  return renderScreen(screen);
}

function renderScreen(screen: Screen) {
  if (screen === 'title') return <TitleScreen />;
  if (screen === 'world') return <WorldMap />;
  if (screen === 'challenge') {
    return (
      <Suspense fallback={<ChallengeScreenFallback />}>
        <ChallengeScreen />
      </Suspense>
    );
  }
  if (screen === 'duel') {
    return (
      <Suspense fallback={<ChallengeScreenFallback />}>
        <DuelScreen />
      </Suspense>
    );
  }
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
