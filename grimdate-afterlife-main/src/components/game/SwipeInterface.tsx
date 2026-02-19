import { useState, useEffect, useCallback, useRef } from 'react';
import { GameStore, PROFILES, Profile } from '@/game/gameState';
import ProfileCard from './ProfileCard';
import ActTransition from './ActTransition';
import DateChat from './DateChat';
import HauntChase from './HauntChase';
import SoulHunt from './SoulHunt';

const ACT1_PROFILES = PROFILES.filter(p => p.act === 1);
const ACT2_PROFILES = PROFILES.filter(p => p.act === 2);

interface SwipeInterfaceProps {
  onEndGame: () => void;
}

export default function SwipeInterface({ onEndGame }: SwipeInterfaceProps) {
  const [act, setAct] = useState(GameStore.get().act);
  const [queue, setQueue] = useState<Profile[]>(() => [...ACT1_PROFILES]);
  const [swipeCount, setSwipeCount] = useState(0);
  const [showTransition, setShowTransition] = useState(false);
  const [notification, setNotification] = useState<{ text: string; dir: 'left' | 'right' } | null>(null);
  const [rejectReturned, setRejectReturned] = useState<string[]>([]);
  const [activeDateProfile, setActiveDateProfile] = useState<Profile | null>(null);
  const [activeChaseProfile, setActiveChaseProfile] = useState<Profile | null>(null);
  const [activeSoulHuntProfile, setActiveSoulHuntProfile] = useState<Profile | null>(null);
  const pendingTransitionRef = useRef(false);

  const currentProfile = queue[0] || null;
  const nextProfile = queue[1] || null;
  const isImpossible = currentProfile?.riskLevel === 'impossible';

  const showNotif = (text: string, dir: 'left' | 'right') => {
    setNotification({ text, dir });
    setTimeout(() => setNotification(null), 2500);
  };

  const advanceQueue = useCallback((direction: 'left' | 'right', profile: Profile, shouldTransition: boolean) => {
    // Show character reaction
    const line = direction === 'left' ? profile.rejectLine : profile.matchLine;
    showNotif(line, direction);

    // Update queue
    setQueue(prev => {
      const remaining = prev.slice(1);

      // Act I: rejected profiles return later with modified text
      if (direction === 'left' && act === 1 && !rejectReturned.includes(profile.id)) {
        setRejectReturned(r => [...r, profile.id]);
        if (remaining.length > 2) {
          const returnedProfile = { ...profile, bio: `[RETURNED] ${profile.bio}`, riskLevel: 'medium' as const };
          remaining.splice(Math.floor(remaining.length / 2), 0, returnedProfile);
        }
      }

      return remaining;
    });

    setSwipeCount(c => c + 1);

    if (shouldTransition) {
      setTimeout(() => setShowTransition(true), 800);
    }
  }, [act, rejectReturned]);

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    if (!currentProfile) return;

    const { shouldTransition } = GameStore.swipe(currentProfile.id, direction);

    if (direction === 'right') {
      // Open mini-date chat instead of immediately advancing
      setActiveDateProfile(currentProfile);
    } else {
      // ~30% chance the rejected profile chases you
      const triggerChase = Math.random() < 0.3;
      if (triggerChase) {
        pendingTransitionRef.current = shouldTransition;
        setActiveChaseProfile(currentProfile);
      } else {
        advanceQueue(direction, currentProfile, shouldTransition);
      }
    }
  }, [currentProfile, advanceQueue]);

  const handleChaseComplete = useCallback((won: boolean) => {
    if (!activeChaseProfile) return;
    const profile = activeChaseProfile;
    setActiveChaseProfile(null);

    // Update chase stats
    const state = GameStore.get();
    GameStore.update({
      chasesWon: state.chasesWon + (won ? 1 : 0),
      chasesLost: state.chasesLost + (won ? 0 : 1),
    });

    // Show reaction notification
    showNotif(
      won ? `${profile.name} couldn't catch you!` : `${profile.name} got you!`,
      'left'
    );

    // Advance the queue
    advanceQueue('left', profile, pendingTransitionRef.current);
    pendingTransitionRef.current = false;
  }, [activeChaseProfile, advanceQueue]);

  const handleDateClose = useCallback((outcome: 'good' | 'bad' | 'absurd') => {
    if (!activeDateProfile) return;
    setActiveDateProfile(null);
    // Launch co-op soul hunt after the date!
    setActiveSoulHuntProfile(activeDateProfile);
  }, [activeDateProfile]);

  const handleSoulHuntComplete = useCallback((soulsCollected: number) => {
    if (!activeSoulHuntProfile) return;
    const huntedProfile = activeSoulHuntProfile;
    setActiveSoulHuntProfile(null);

    // Show summary notification
    showNotif(
      soulsCollected >= 15
        ? `You & ${huntedProfile.name} hunted ${soulsCollected} souls! Legendary!`
        : `You & ${huntedProfile.name} caught ${soulsCollected} souls together!`,
      'right'
    );

    // Advance queue
    setQueue(prev => prev.slice(1));
    setSwipeCount(c => c + 1);

    // Check if we should transition after this swipe
    const state = GameStore.get();
    if (state.swipeHistory.length >= 8 && state.act === 1) {
      setTimeout(() => setShowTransition(true), 800);
    }
  }, [activeSoulHuntProfile]);

  const handleTransitionComplete = () => {
    setShowTransition(false);
    setAct(2);
    // Add Act II profiles to queue including the impossible card at the end
    setQueue(prev => {
      const newQueue = [...prev, ...ACT2_PROFILES];
      return newQueue;
    });
  };

  // When queue is empty or game ends
  useEffect(() => {
    if (queue.length === 0 && swipeCount > 0) {
      setTimeout(() => onEndGame(), 800);
    }
  }, [queue, swipeCount, onEndGame]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden" style={{ paddingTop: '64px' }}>
      {/* Act banner */}
      <div className="absolute top-[68px] left-0 right-0 flex justify-center z-20 pointer-events-none">
        <div
          className="px-4 py-1 rounded-full font-mono-grim text-xs uppercase tracking-widest border"
          style={{
            background: act === 1 ? 'hsl(271 91% 65% / 0.1)' : 'hsl(345 80% 55% / 0.1)',
            borderColor: act === 1 ? 'hsl(271 91% 65% / 0.3)' : 'hsl(345 80% 55% / 0.3)',
            color: act === 1 ? 'hsl(271 91% 65%)' : 'hsl(345 80% 55%)',
          }}
        >
          {act === 1 ? '✨ Act I — Freshly Dead & Ready to Mingle' : '💀 Act II — The Matches Start Fighting Back'}
        </div>
      </div>

      {/* Notification toast */}
      {notification && (
        <div
          className="absolute top-[100px] left-1/2 -translate-x-1/2 z-50 max-w-xs w-full px-4 py-3 rounded-xl border font-mono-grim text-sm text-center animate-decay-in"
          style={{
            background: notification.dir === 'right' ? 'hsl(142 71% 58% / 0.12)' : 'hsl(345 80% 55% / 0.12)',
            borderColor: notification.dir === 'right' ? 'hsl(142 71% 58% / 0.4)' : 'hsl(345 80% 55% / 0.4)',
            color: notification.dir === 'right' ? 'hsl(142 71% 58%)' : 'hsl(345 80% 55%)',
          }}
        >
          <div className="text-lg mb-1">{notification.dir === 'right' ? '💚' : '👻'}</div>
          <p className="italic text-xs leading-relaxed">{notification.text}</p>
        </div>
      )}

      {/* Card stack */}
      <div className="relative" style={{ width: 'min(340px, 90vw)', height: '520px' }}>
        {/* Next card (behind) */}
        {nextProfile && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'scale(0.95) translateY(12px)' }}>
            <ProfileCard
              key={nextProfile.id}
              profile={nextProfile}
              onSwipe={() => { }}
              isTop={false}
            />
          </div>
        )}

        {/* Empty state */}
        {!currentProfile && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center space-y-4 animate-decay-in">
              <div className="text-5xl animate-skull-float">💀</div>
              <h3 className="font-horror text-2xl text-foreground">Soul Inventory Empty</h3>
              <p className="text-muted-foreground font-mono-grim text-sm">Computing your eternal fate...</p>
            </div>
          </div>
        )}

        {/* Top card */}
        {currentProfile && (
          <div className="absolute inset-0 flex items-center justify-center">
            <ProfileCard
              key={currentProfile.id}
              profile={currentProfile}
              onSwipe={handleSwipe}
              isTop={true}
              isImpossible={isImpossible}
            />
          </div>
        )}
      </div>

      {/* Swipe counter */}
      <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-3 pointer-events-none">
        <div className="text-muted-foreground font-mono-grim text-xs">
          {queue.length > 0 ? `${queue.length} soul${queue.length !== 1 ? 's' : ''} remaining` : 'Final judgment...'}
        </div>
        {isImpossible && (
          <div className="text-xs font-mono-grim text-corruption animate-pulse">
            ⚫ Cannot be swiped left
          </div>
        )}
      </div>

      {/* Act transition overlay */}
      {showTransition && <ActTransition onComplete={handleTransitionComplete} />}

      {/* Mini-date chat overlay */}
      {activeDateProfile && (
        <DateChat profile={activeDateProfile} onClose={handleDateClose} />
      )}

      {/* Haunt chase mini-game overlay */}
      {activeChaseProfile && (
        <HauntChase profile={activeChaseProfile} onComplete={handleChaseComplete} />
      )}

      {/* Co-op soul hunt mini-game overlay */}
      {activeSoulHuntProfile && (
        <SoulHunt profile={activeSoulHuntProfile} onComplete={handleSoulHuntComplete} />
      )}
    </div>
  );
}
