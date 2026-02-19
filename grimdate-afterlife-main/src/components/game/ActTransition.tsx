import { useEffect, useState } from 'react';

interface ActTransitionProps {
  onComplete: () => void;
}

export default function ActTransition({ onComplete }: ActTransitionProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 800);
    const t2 = setTimeout(() => setPhase(2), 2000);
    const t3 = setTimeout(() => setPhase(3), 3500);
    const t4 = setTimeout(() => onComplete(), 4500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background overflow-hidden">
      {/* Full-screen glitch effect */}
      <div
        className="absolute inset-0"
        style={{
          background: phase >= 2
            ? 'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, hsl(345 80% 55% / 0.03) 3px, hsl(345 80% 55% / 0.03) 4px)'
            : 'transparent',
        }}
      />

      <div className="relative z-10 text-center max-w-lg px-6">
        {phase === 0 && (
          <div className="animate-pulse">
            <div className="text-4xl mb-4">⚠️</div>
            <div className="font-mono-grim text-gore text-sm uppercase tracking-widest">SERVER GLITCH DETECTED</div>
          </div>
        )}

        {phase >= 1 && phase < 3 && (
          <div className="space-y-4 animate-decay-in">
            <div
              className="inline-block px-4 py-2 rounded-full font-mono-grim text-xs uppercase tracking-widest border"
              style={{ borderColor: 'hsl(345 80% 55% / 0.5)', color: 'hsl(345 80% 55%)', background: 'hsl(345 80% 55% / 0.08)' }}
            >
              ⚠ Critical Alert ⚠
            </div>

            <h2 className="font-horror text-4xl md:text-5xl text-foreground leading-tight">
              Unlocking<br/>
              <span className="text-gore">Restricted</span><br/>
              Section…
            </h2>

            <div className="space-y-2 font-mono-grim text-sm text-muted-foreground">
              <p>🔒 Clearance Level: DECEASED</p>
              <p>⚡ Corruption protocols: <span className="text-corruption">ACTIVE</span></p>
              <p>👁 The matches have been notified of your choices.</p>
            </div>
          </div>
        )}

        {phase >= 2 && (
          <div className="mt-6 animate-decay-in">
            <div
              className="p-4 rounded-xl border font-mono-grim text-xs"
              style={{ borderColor: 'hsl(300 60% 50% / 0.4)', background: 'hsl(300 60% 50% / 0.06)', color: 'hsl(300 60% 70%)' }}
            >
              <p className="font-bold mb-2">⚡ System Message:</p>
              <p>"The profiles you rejected? They're still here.</p>
              <p>They've been watching.</p>
              <p className="text-corruption mt-1">They have opinions about your choices."</p>
            </div>
          </div>
        )}

        {phase >= 3 && (
          <div className="mt-6 animate-decay-in">
            <div className="flex items-center justify-center gap-3">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-3 h-3 rounded-full bg-corruption animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
            <p className="font-horror text-xl text-corruption mt-3">Welcome to Act II</p>
          </div>
        )}
      </div>
    </div>
  );
}
