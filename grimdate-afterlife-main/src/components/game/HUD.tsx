import { useState, useEffect } from 'react';
import { GameStore, GameState } from '@/game/gameState';

export default function HUD() {
  const [state, setState] = useState<Readonly<GameState>>(GameStore.get());
  const [time, setTime] = useState('00:00');

  useEffect(() => {
    const unsub = GameStore.subscribe(() => setState(GameStore.get()));
    const interval = setInterval(() => setTime(GameStore.getSessionTime()), 1000);
    return () => { unsub(); clearInterval(interval); };
  }, []);

  const sanityColor = state.sanity > 60 ? 'ectoplasm' : state.sanity > 30 ? 'bone' : 'gore';

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-2 pointer-events-none">
      {/* Ectoplasm Counter */}
      <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm border border-ectoplasm/30 rounded-lg px-3 py-1.5 glow-ectoplasm">
        <span className="text-lg">💚</span>
        <div>
          <div className="text-[10px] text-muted-foreground font-mono-grim uppercase tracking-wider">Ectoplasm</div>
          <div className="text-ectoplasm font-mono-grim font-bold text-sm leading-none">{state.ectoplasm}</div>
        </div>
      </div>

      {/* Sanity Meter */}
      <div className="flex flex-col items-center gap-1 bg-card/80 backdrop-blur-sm border border-border rounded-lg px-4 py-1.5">
        <div className="text-[10px] text-muted-foreground font-mono-grim uppercase tracking-widest">Sanity</div>
        <div className="flex items-center gap-2">
          <div className="relative w-24 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
              style={{
                width: `${state.sanity}%`,
                background: state.sanity > 60
                  ? 'hsl(142 71% 58%)'
                  : state.sanity > 30
                  ? 'hsl(45 60% 75%)'
                  : 'hsl(345 80% 55%)',
                boxShadow: `0 0 8px ${state.sanity > 60 ? 'hsl(142 71% 58% / 0.6)' : state.sanity > 30 ? 'hsl(45 60% 75% / 0.6)' : 'hsl(345 80% 55% / 0.8)'}`,
              }}
            />
          </div>
          <span className={`text-xs font-mono-grim font-bold text-${sanityColor}`}>{state.sanity}%</span>
        </div>
        {state.sanity < 30 && (
          <div className="text-[9px] text-gore animate-pulse font-mono-grim">⚠ CRITICAL</div>
        )}
      </div>

      {/* Act + Timer */}
      <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm border border-border rounded-lg px-3 py-1.5">
        <div className="text-center">
          <div className="text-[10px] text-muted-foreground font-mono-grim uppercase tracking-wider">Act</div>
          <div className="text-primary font-horror text-sm font-bold leading-none">{state.act}</div>
        </div>
        <div className="w-px h-6 bg-border" />
        <div className="text-center">
          <div className="text-[10px] text-muted-foreground font-mono-grim uppercase tracking-wider">Time</div>
          <div className="text-foreground font-mono-grim text-sm leading-none">{time}</div>
        </div>
      </div>
    </div>
  );
}
