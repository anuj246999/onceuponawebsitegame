import { useState, useEffect } from 'react';
import { GameStore } from '@/game/gameState';

const CAUSES_OF_DEATH = [
  { id: 'tiktok', label: 'Choked on a TikTok challenge', emoji: '📱', subtitle: 'Content creator to the very end' },
  { id: 'success', label: 'Allergic reaction to success', emoji: '🏆', subtitle: 'Your immune system had opinions' },
  { id: 'roomba', label: 'Eaten by a Roomba', emoji: '🤖', subtitle: 'It started with the carpet' },
  { id: 'wifi', label: 'Wi-Fi went out mid-crisis', emoji: '📶', subtitle: 'Technically a natural cause' },
  { id: 'retrograde', label: 'Mercury retrograde (fatal edition)', emoji: '☿️', subtitle: 'Your astrologer warned you' },
  { id: 'reviews', label: 'Read comment section to death', emoji: '💬', subtitle: 'At least you replied to all of them' },
];

interface DeathIntroProps {
  onComplete: () => void;
}

export default function DeathIntro({ onComplete }: DeathIntroProps) {
  const [phase, setPhase] = useState<'blackout' | 'text' | 'cause-select' | 'confirmed'>('blackout');
  const [selectedCause, setSelectedCause] = useState<string | null>(null);
  const [heartbeats, setHeartbeats] = useState(0);

  useEffect(() => {
    // Heartbeat sequence
    const t1 = setTimeout(() => setPhase('text'), 1200);
    const hb = setInterval(() => setHeartbeats(h => h + 1), 600);
    const t2 = setTimeout(() => {
      clearInterval(hb);
      setPhase('cause-select');
    }, 4000);

    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(hb); };
  }, []);

  const handleCauseSelect = (id: string) => {
    setSelectedCause(id);
  };

  const handleConfirm = () => {
    if (!selectedCause) return;
    setPhase('confirmed');
    GameStore.update({ causeOfDeath: selectedCause });
    setTimeout(() => onComplete(), 1200);
  };

  const cause = CAUSES_OF_DEATH.find(c => c.id === selectedCause);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background overflow-hidden">
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, hsl(270 100% 2% / 0.9) 100%)',
          zIndex: 1,
        }}
      />

      {/* Phase: blackout + text */}
      {(phase === 'blackout' || phase === 'text') && (
        <div className="relative z-10 text-center space-y-6 animate-decay-in">
          {/* Heartbeat visualizer */}
          <div className="flex items-center justify-center gap-1 h-12 mb-8">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="w-1 rounded-full transition-all duration-150"
                style={{
                  height: i === heartbeats % 20 ? '40px' : i === (heartbeats - 1) % 20 ? '24px' : '6px',
                  background: i === heartbeats % 20 ? 'hsl(345 80% 55%)' : 'hsl(270 40% 18%)',
                  boxShadow: i === heartbeats % 20 ? '0 0 8px hsl(345 80% 55%)' : 'none',
                }}
              />
            ))}
          </div>

          {phase === 'text' && (
            <div className="space-y-4">
              <h1 className="font-horror text-5xl md:text-7xl text-foreground" style={{ textShadow: '0 0 40px hsl(271 91% 65% / 0.5)' }}>
                You died.
              </h1>
              <p className="font-mono-grim text-xl text-ectoplasm">Congrats.</p>
              <p className="font-mono-grim text-sm text-muted-foreground">Loading afterlife protocols...</p>
            </div>
          )}
        </div>
      )}

      {/* Phase: cause select */}
      {phase === 'cause-select' && (
        <div className="relative z-10 w-full max-w-2xl px-4 animate-decay-in">
          <div className="text-center mb-8">
            <div className="inline-block px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono-grim uppercase tracking-widest mb-4">
              ☠ Mortality Report ☠
            </div>
            <h1 className="font-horror text-4xl md:text-5xl text-foreground mb-2">
              Select Cause of Death
            </h1>
            <p className="text-muted-foreground font-mono-grim text-sm">
              This will affect your GrimDate™ compatibility profile
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
            {CAUSES_OF_DEATH.map((cause) => (
              <button
                key={cause.id}
                onClick={() => handleCauseSelect(cause.id)}
                className={`
                  group relative p-4 rounded-xl border text-left transition-all duration-200
                  ${selectedCause === cause.id
                    ? 'border-primary bg-primary/15 shadow-card-grim glow-violet'
                    : 'border-border bg-card hover:border-primary/50 hover:bg-secondary'
                  }
                `}
              >
                {selectedCause === cause.id && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary animate-pulse" />
                )}
                <div className="text-2xl mb-2">{cause.emoji}</div>
                <div className={`font-horror text-sm font-bold mb-1 ${selectedCause === cause.id ? 'text-primary' : 'text-foreground'}`}>
                  {cause.label}
                </div>
                <div className="text-xs text-muted-foreground font-mono-grim italic">
                  {cause.subtitle}
                </div>
              </button>
            ))}
          </div>

          {selectedCause && (
            <div className="text-center animate-decay-in">
              <button
                onClick={handleConfirm}
                className="
                  relative px-8 py-3 rounded-xl font-horror text-lg
                  bg-primary text-primary-foreground
                  hover:shadow-[0_0_30px_hsl(271_91%_65%_/_0.5)]
                  transition-all duration-300 active:scale-95
                  border border-primary/50
                "
              >
                Accept My Fate
              </button>
              <p className="text-xs text-muted-foreground font-mono-grim mt-2 italic">
                "A fine choice. Terrible, but fine."
              </p>
            </div>
          )}
        </div>
      )}

      {/* Phase: confirmed */}
      {phase === 'confirmed' && cause && (
        <div className="relative z-10 text-center animate-decay-in space-y-4">
          <div className="text-6xl animate-skull-float">{cause.emoji}</div>
          <h2 className="font-horror text-3xl text-primary">Mortality: Confirmed</h2>
          <p className="text-muted-foreground font-mono-grim text-sm">Initializing GrimDate™ profile...</p>
          <div className="flex items-center justify-center gap-2">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-primary animate-pulse"
                style={{ animationDelay: `${i * 200}ms` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
