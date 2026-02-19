import { useState, useEffect, Suspense, lazy } from 'react';
import { GameStore, GameState } from '@/game/gameState';
import HUD from '@/components/game/HUD';
import DeathIntro from '@/components/game/DeathIntro';
import ProfileCreation from '@/components/game/ProfileCreation';
import SwipeInterface from '@/components/game/SwipeInterface';
import EndingScreen from '@/components/game/EndingScreen';
import BloodCursor from '@/components/game/BloodCursor';
import HorrorBackground from '@/components/game/HorrorBackground';

// Lazy-load Three.js to avoid blocking initial render
const SoulParticles = lazy(() => import('@/components/game/SoulParticles'));

export default function Index() {
  const [screen, setScreen] = useState<GameState['currentScreen']>(GameStore.get().currentScreen);
  const [corruption, setCorruption] = useState(GameStore.get().corruptionLevel);

  useEffect(() => {
    const unsub = GameStore.subscribe(() => {
      const s = GameStore.get();
      setScreen(s.currentScreen);
      setCorruption(s.corruptionLevel);
    });
    return unsub;
  }, []);

  const handleDeathComplete = () => {
    GameStore.setScreen('profile-creation');
  };

  const handleProfileComplete = () => {
    GameStore.setScreen('swiping');
  };

  const handleEndGame = () => {
    GameStore.setScreen('ending');
  };

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-background scanlines"
      style={{
        filter: corruption >= 3 ? `hue-rotate(${corruption * 8}deg) saturate(${1 + corruption * 0.1})` : undefined,
      }}
    >
      {/* Horror background effects */}
      <HorrorBackground />

      {/* Three.js soul particles background */}
      <Suspense fallback={null}>
        <SoulParticles />
      </Suspense>

      {/* Blood cursor trail */}
      <BloodCursor />

      {/* HUD (shown during gameplay) */}
      {(screen === 'swiping' || screen === 'profile-creation') && <HUD />}

      {/* Game screens */}
      {screen === 'intro' && (
        <DeathIntro onComplete={handleDeathComplete} />
      )}

      {screen === 'profile-creation' && (
        <ProfileCreation onComplete={handleProfileComplete} />
      )}

      {screen === 'swiping' && (
        <SwipeInterface onEndGame={handleEndGame} />
      )}

      {screen === 'ending' && (
        <EndingScreen />
      )}

      {/* Corruption overlay — grows with act II */}
      {corruption > 0 && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            zIndex: 999,
            background: `repeating-linear-gradient(
              ${corruption * 45}deg,
              transparent 0px,
              transparent ${100 - corruption * 10}px,
              hsl(345 80% 55% / ${0.01 * corruption}) ${100 - corruption * 10}px,
              hsl(345 80% 55% / ${0.01 * corruption}) ${101 - corruption * 10}px
            )`,
          }}
        />
      )}
    </div>
  );
}
