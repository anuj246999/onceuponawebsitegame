import { useEffect, useState } from 'react';
import { GameStore, Ending } from '@/game/gameState';

const ENDINGS: Record<Ending, { title: string; desc: string; emoji: string; tone: 'good' | 'bad' | 'tragic' | 'absurd' }> = {
  codependent: {
    title: 'The Codependent Haunting',
    desc: 'You matched with everyone. A ghost couple now demands you join their throuple. Eternal codependency: unlocked.',
    emoji: '💞',
    tone: 'bad',
  },
  ghosted: {
    title: 'The Great Ghosting',
    desc: 'You ghosted everyone. Now everyone ghosts you simultaneously. Even the void stopped returning your calls.',
    emoji: '👻',
    tone: 'tragic',
  },
  possessed: {
    title: 'Poltergeist Possession',
    desc: 'A Poltergeist who won\'t let you log off possesses your profile. You are now the app.',
    emoji: '📱',
    tone: 'bad',
  },
  void: {
    title: 'The Void Ending',
    desc: 'You completely lost your sanity. You are now vibes. Undetectable, formless, one with the nothingness.',
    emoji: '⚫',
    tone: 'absurd',
  },
  eternal: {
    title: 'Eternal Mediocrity',
    desc: 'You balanced everything perfectly. Congratulations on your perfectly average afterlife. Nothing happens.',
    emoji: '😐',
    tone: 'tragic',
  },
  escape: {
    title: 'The Clean Break',
    desc: 'You rejected everyone. You float alone in digital void. The good ending. Probably.',
    emoji: '🕊️',
    tone: 'good',
  },
  sacrifice: {
    title: 'You Died Again',
    desc: 'For love. Tragicomic. The universe added a trophy to your profile labeled "Committed."',
    emoji: '💔',
    tone: 'tragic',
  },
  redemption: {
    title: 'Redemption Arc',
    desc: 'Against all odds, you found something real. It immediately exploded. But for a moment: real.',
    emoji: '✨',
    tone: 'absurd',
  },
};

const ALL_ENDINGS: Ending[] = ['codependent', 'ghosted', 'possessed', 'void', 'eternal', 'escape', 'sacrifice', 'redemption'];

const TONE_COLORS = {
  good: 'hsl(142 71% 58%)',
  bad: 'hsl(345 80% 55%)',
  tragic: 'hsl(270 100% 85%)',
  absurd: 'hsl(300 60% 50%)',
};

export default function EndingScreen() {
  const [phase, setPhase] = useState<'loading' | 'reveal' | 'gallery'>('loading');
  const [ending, setEnding] = useState<Ending>('eternal');
  const state = GameStore.get();

  useEffect(() => {
    const computed = GameStore.computeEnding();
    setEnding(computed);
    GameStore.unlockEnding(computed);

    const t = setTimeout(() => setPhase('reveal'), 2000);
    return () => clearTimeout(t);
  }, []);

  const endingData = ENDINGS[ending];
  const toneColor = TONE_COLORS[endingData.tone];

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background overflow-y-auto py-12 px-4">
      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 40%, hsl(270 100% 2% / 0.9) 100%)', zIndex: 0 }} />

      <div className="relative z-10 w-full max-w-lg">
        {phase === 'loading' && (
          <div className="text-center space-y-6 animate-decay-in">
            <div className="text-5xl animate-heartbeat">💀</div>
            <h2 className="font-horror text-3xl text-foreground">Computing Your Fate...</h2>
            <div className="font-mono-grim text-sm text-muted-foreground space-y-1">
              <p>Analyzing {state.swipeHistory.length} swipe decisions...</p>
              <p>Checking outstanding murder warrants (1800s)...</p>
              <p>Consulting the Algorithm™...</p>
            </div>
            <div className="flex justify-center gap-2">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
              ))}
            </div>
          </div>
        )}

        {phase === 'reveal' && (
          <div className="animate-decay-in space-y-6">
            {/* Ending card */}
            <div className="text-center mb-8">
              <div className="text-6xl mb-4 animate-skull-float">{endingData.emoji}</div>
              <div
                className="inline-block px-3 py-1 rounded-full text-xs font-mono-grim uppercase tracking-widest mb-4 border"
                style={{ color: toneColor, borderColor: `${toneColor}44`, background: `${toneColor}11` }}
              >
                {endingData.tone === 'good' ? '★ Best Ending' : endingData.tone === 'tragic' ? '☾ Tragic Ending' : endingData.tone === 'absurd' ? '? Absurd Ending' : '☠ Bad Ending'}
              </div>
              <h1 className="font-horror text-3xl md:text-4xl text-foreground mb-4" style={{ textShadow: `0 0 20px ${toneColor}55` }}>
                {endingData.title}
              </h1>
              <p className="font-mono-grim text-sm text-foreground/80 leading-relaxed mb-6">
                {endingData.desc}
              </p>
            </div>

            {/* Stats tombstone */}
            <div
              className="p-5 rounded-xl border space-y-3"
              style={{ background: 'hsl(270 60% 8%)', borderColor: 'hsl(270 40% 18%)' }}
            >
              <h3 className="font-horror text-lg text-center text-muted-foreground">☽ Mortality Report ☾</h3>
              <div className="grid grid-cols-2 gap-3 font-mono-grim text-xs">
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <div className="text-ectoplasm text-xl font-bold">{state.ectoplasm}</div>
                  <div className="text-muted-foreground">Ectoplasm earned</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <div className="text-gore text-xl font-bold">{state.sanity}%</div>
                  <div className="text-muted-foreground">Sanity remaining</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <div className="text-primary text-xl font-bold">{state.matchList.length}</div>
                  <div className="text-muted-foreground">Matches made</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <div className="text-soul text-xl font-bold">{state.swipeHistory.length}</div>
                  <div className="text-muted-foreground">Total swipes</div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setPhase('gallery')}
                className="flex-1 py-3 rounded-xl border font-horror text-sm transition-all duration-200 hover:bg-secondary active:scale-95"
                style={{ borderColor: 'hsl(270 40% 18%)', color: 'hsl(270 100% 85%)' }}
              >
                📖 Endings Gallery
              </button>
              <button
                onClick={() => { GameStore.reset(); window.location.reload(); }}
                className="flex-1 py-3 rounded-xl font-horror text-sm transition-all duration-200 active:scale-95"
                style={{ background: 'hsl(271 91% 65%)', color: 'hsl(270 100% 4%)' }}
              >
                💀 Die Again
              </button>
            </div>

            <p className="text-center font-mono-grim text-xs text-muted-foreground italic">
              Post-credits: "New update: Your ex is back online. Care to rematch?"
            </p>
          </div>
        )}

        {phase === 'gallery' && (
          <div className="animate-decay-in space-y-4">
            <div className="text-center mb-6">
              <h2 className="font-horror text-3xl text-foreground mb-2">Endings Gallery</h2>
              <p className="text-muted-foreground font-mono-grim text-sm">
                {state.unlockedEndings.length} / {ALL_ENDINGS.length} discovered
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {ALL_ENDINGS.map((e) => {
                const isUnlocked = state.unlockedEndings.includes(e);
                const data = ENDINGS[e];
                const color = TONE_COLORS[data.tone];
                return (
                  <div
                    key={e}
                    className="p-4 rounded-xl border text-center transition-all duration-200"
                    style={{
                      background: isUnlocked ? `${color}08` : 'hsl(270 40% 6%)',
                      borderColor: isUnlocked ? `${color}33` : 'hsl(270 40% 12%)',
                    }}
                  >
                    <div className="text-2xl mb-2">{isUnlocked ? data.emoji : '?'}</div>
                    <div
                      className="font-horror text-xs leading-tight"
                      style={{ color: isUnlocked ? color : 'hsl(270 30% 30%)' }}
                    >
                      {isUnlocked ? data.title : '??? LOCKED ???'}
                    </div>
                    {isUnlocked && (
                      <div className="text-[10px] text-muted-foreground font-mono-grim mt-1 uppercase tracking-wider">
                        {data.tone}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setPhase('reveal')}
                className="flex-1 py-3 rounded-xl border font-horror text-sm transition-all duration-200 hover:bg-secondary"
                style={{ borderColor: 'hsl(270 40% 18%)', color: 'hsl(270 100% 85%)' }}
              >
                ← Back
              </button>
              <button
                onClick={() => { GameStore.reset(); window.location.reload(); }}
                className="flex-1 py-3 rounded-xl font-horror text-sm active:scale-95"
                style={{ background: 'hsl(271 91% 65%)', color: 'hsl(270 100% 4%)' }}
              >
                💀 Die Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
