import { useRef, useState, useCallback, useEffect } from 'react';
import { Profile } from '@/game/gameState';

interface ProfileCardProps {
  profile: Profile;
  onSwipe: (direction: 'left' | 'right') => void;
  isTop: boolean;
  isImpossible?: boolean;
}

const COLOR_MAP: Record<string, string> = {
  ectoplasm: 'hsl(142 71% 58%)',
  soul: 'hsl(270 100% 85%)',
  bone: 'hsl(45 60% 75%)',
  corruption: 'hsl(300 60% 50%)',
  gore: 'hsl(345 80% 55%)',
  void: 'hsl(270 100% 15%)',
};

const EMOJI_BG_MAP: Record<string, string> = {
  ectoplasm: 'hsl(142 71% 58% / 0.1)',
  soul: 'hsl(270 100% 85% / 0.08)',
  bone: 'hsl(45 60% 75% / 0.1)',
  corruption: 'hsl(300 60% 50% / 0.1)',
  gore: 'hsl(345 80% 55% / 0.1)',
  void: 'hsl(270 100% 5% / 0.8)',
};

export default function ProfileCard({ profile, onSwipe, isTop, isImpossible }: ProfileCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [swipeDir, setSwipeDir] = useState<'left' | 'right' | null>(null);
  const [exiting, setExiting] = useState(false);
  const accentColor = COLOR_MAP[profile.color] || COLOR_MAP.ectoplasm;
  const accentBg = EMOJI_BG_MAP[profile.color] || EMOJI_BG_MAP.ectoplasm;

  const threshold = 130;

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!isTop || exiting) return;
    if (isImpossible && Math.abs(offset.x) < threshold) {
      // allow drag but will snap back
    }
    setDragging(true);
    setStartX(e.clientX);
    setStartY(e.clientY);
    cardRef.current?.setPointerCapture(e.pointerId);
  }, [isTop, exiting, isImpossible, offset.x, threshold]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    setOffset({ x: dx, y: dy });
    setSwipeDir(dx > 60 ? 'right' : dx < -60 ? 'left' : null);
  }, [dragging, startX, startY]);

  const handlePointerUp = useCallback(() => {
    if (!dragging) return;
    setDragging(false);

    if (isImpossible) {
      // Snap back with wobble
      setOffset({ x: 0, y: 0 });
      setSwipeDir(null);
      return;
    }

    if (Math.abs(offset.x) > threshold) {
      const dir = offset.x > 0 ? 'right' : 'left';
      setExiting(true);
      setTimeout(() => onSwipe(dir), 400);
    } else {
      setOffset({ x: 0, y: 0 });
      setSwipeDir(null);
    }
  }, [dragging, offset.x, threshold, isImpossible, onSwipe]);

  const rotation = (offset.x / 20);
  const opacity = isTop ? 1 : 0.8;

  const handleButtonSwipe = (dir: 'left' | 'right') => {
    if (!isTop || exiting || isImpossible) return;
    setExiting(true);
    setOffset({ x: dir === 'right' ? 300 : -300, y: -50 });
    setTimeout(() => onSwipe(dir), 400);
  };

  return (
    <div
      className="absolute select-none"
      style={{
        width: 'min(340px, 90vw)',
        transition: dragging ? 'none' : exiting ? 'none' : 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
        opacity,
        cursor: isTop ? (dragging ? 'grabbing' : 'grab') : 'default',
        zIndex: isTop ? 10 : 5,
        touchAction: 'none',
      }}
      ref={cardRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Swipe indicators */}
      {isTop && (
        <>
          <div
            className="absolute top-6 left-4 z-20 px-3 py-1.5 rounded-lg border-2 font-horror text-lg rotate-[-20deg] transition-opacity duration-150"
            style={{
              borderColor: 'hsl(345 80% 55%)',
              color: 'hsl(345 80% 55%)',
              opacity: swipeDir === 'left' ? Math.min(1, Math.abs(offset.x) / 80) : 0,
              background: 'hsl(345 80% 55% / 0.1)',
            }}
          >
            HAUNT 👻
          </div>
          <div
            className="absolute top-6 right-4 z-20 px-3 py-1.5 rounded-lg border-2 font-horror text-lg rotate-[20deg] transition-opacity duration-150"
            style={{
              borderColor: 'hsl(142 71% 58%)',
              color: 'hsl(142 71% 58%)',
              opacity: swipeDir === 'right' ? Math.min(1, Math.abs(offset.x) / 80) : 0,
              background: 'hsl(142 71% 58% / 0.1)',
            }}
          >
            DATE 💚
          </div>
        </>
      )}

      {/* Card */}
      <div
        className="rounded-2xl overflow-hidden shadow-card-grim border relative"
        style={{
          background: 'linear-gradient(160deg, hsl(270 60% 10%) 0%, hsl(270 40% 7%) 100%)',
          borderColor: exiting
            ? (offset.x > 0 ? 'hsl(142 71% 58% / 0.6)' : 'hsl(345 80% 55% / 0.6)')
            : `${accentColor}33`,
          boxShadow: isTop
            ? `0 8px 32px hsl(270 100% 2% / 0.8), 0 0 1px ${accentColor}55`
            : '0 4px 16px hsl(270 100% 2% / 0.6)',
        }}
      >
        {/* Portrait area */}
        <div
          className="relative flex items-center justify-center"
          style={{
            height: '220px',
            background: `linear-gradient(135deg, ${accentBg}, hsl(270 40% 8%))`,
          }}
        >
          <div className="text-8xl" style={{ filter: 'drop-shadow(0 0 20px ' + accentColor + '66)' }}>
            {profile.emoji}
          </div>

          {/* Archetype badge */}
          <div
            className="absolute top-3 left-3 px-2 py-1 rounded-lg text-xs font-mono-grim font-bold"
            style={{ background: `${accentColor}22`, color: accentColor, border: `1px solid ${accentColor}44` }}
          >
            {profile.archetype}
          </div>

          {/* Risk badge */}
          {profile.riskLevel !== 'low' && (
            <div
              className="absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-mono-grim font-bold"
              style={{
                background: profile.riskLevel === 'impossible' ? 'hsl(270 100% 5%)' : 'hsl(345 80% 55% / 0.2)',
                color: profile.riskLevel === 'impossible' ? 'hsl(270 100% 85%)' : 'hsl(345 80% 55%)',
                border: `1px solid ${profile.riskLevel === 'impossible' ? 'hsl(270 100% 50% / 0.5)' : 'hsl(345 80% 55% / 0.4)'}`,
              }}
            >
              {profile.riskLevel === 'impossible' ? '⚫ FATED' : profile.riskLevel === 'high' ? '⚠ HIGH RISK' : '⚡ MEDIUM RISK'}
            </div>
          )}

          {/* Gradient fade */}
          <div className="absolute bottom-0 left-0 right-0 h-12" style={{ background: 'linear-gradient(transparent, hsl(270 60% 10%))' }} />
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-baseline gap-2 mb-1">
            <h3 className="font-horror text-2xl text-foreground">{profile.name}</h3>
            <span className="text-muted-foreground font-mono-grim text-xs">{profile.age}</span>
          </div>

          <p className="text-sm text-foreground/80 font-mono-grim leading-relaxed mb-3 line-clamp-3">
            {profile.bio}
          </p>

          {/* Interests */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="px-2 py-0.5 rounded-full text-xs font-mono-grim"
                style={{ background: `${accentColor}15`, color: accentColor, border: `1px solid ${accentColor}30` }}
              >
                {interest}
              </span>
            ))}
          </div>

          {/* Dealbreaker */}
          <div className="flex items-start gap-2 p-2 rounded-lg" style={{ background: 'hsl(345 80% 55% / 0.08)', border: '1px solid hsl(345 80% 55% / 0.2)' }}>
            <span className="text-xs text-gore flex-shrink-0">⛔</span>
            <p className="text-xs text-gore font-mono-grim italic">{profile.dealbreaker}</p>
          </div>

          {/* Action buttons */}
          {isTop && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => handleButtonSwipe('left')}
                disabled={isImpossible}
                className="flex-1 py-3 rounded-xl font-horror text-sm border transition-all duration-200 active:scale-95"
                style={{
                  borderColor: isImpossible ? 'hsl(270 40% 18%)' : 'hsl(345 80% 55% / 0.5)',
                  color: isImpossible ? 'hsl(270 30% 40%)' : 'hsl(345 80% 55%)',
                  background: isImpossible ? 'hsl(270 40% 8%)' : 'hsl(345 80% 55% / 0.08)',
                }}
                title={isImpossible ? 'Cannot swipe left. Fate has spoken.' : 'Reject'}
              >
                {isImpossible ? '🚫 Forbidden' : '👻 Haunt'}
              </button>
              <button
                onClick={() => handleButtonSwipe('right')}
                className="flex-1 py-3 rounded-xl font-horror text-sm border transition-all duration-200 active:scale-95"
                style={{
                  borderColor: 'hsl(142 71% 58% / 0.5)',
                  color: 'hsl(142 71% 58%)',
                  background: 'hsl(142 71% 58% / 0.08)',
                }}
              >
                💚 Date
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
