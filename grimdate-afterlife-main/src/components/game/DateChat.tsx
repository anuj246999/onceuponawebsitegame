import { useState, useEffect, useCallback, useRef } from 'react';
import { Profile, GameStore } from '@/game/gameState';
import { DIALOGUES, ProfileDialogue, DialogueExchange, ChoiceType } from '@/game/dialogues';

interface DateChatProps {
  profile: Profile;
  onClose: (outcome: 'good' | 'bad' | 'absurd') => void;
}

const CHOICE_COLORS: Record<ChoiceType, { border: string; color: string; bg: string; label: string }> = {
  kind: {
    border: 'hsl(142 71% 58% / 0.5)',
    color: 'hsl(142 71% 58%)',
    bg: 'hsl(142 71% 58% / 0.08)',
    label: '💚 Kind',
  },
  rude: {
    border: 'hsl(345 80% 55% / 0.5)',
    color: 'hsl(345 80% 55%)',
    bg: 'hsl(345 80% 55% / 0.08)',
    label: '💀 Rude',
  },
  absurd: {
    border: 'hsl(300 60% 50% / 0.5)',
    color: 'hsl(300 60% 50%)',
    bg: 'hsl(300 60% 50% / 0.08)',
    label: '🌀 Absurd',
  },
};

type ChatMessage = {
  from: 'npc' | 'player';
  text: string;
  type?: ChoiceType;
};

const BANSHEE_TIMER_SECS = 10;

export default function DateChat({ profile, onClose }: DateChatProps) {
  const dialogue: ProfileDialogue | undefined = DIALOGUES[profile.id];
  const [exchangeIdx, setExchangeIdx] = useState(0);
  const [phase, setPhase] = useState<'opening' | 'exchange' | 'responding' | 'closing'>('opening');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [choiceScores, setChoiceScores] = useState({ kind: 0, rude: 0, absurd: 0 });
  const [bansheeTimer, setBansheeTimer] = useState<number | null>(null);
  const [bansheeScreaming, setBansheeScreaming] = useState(false);
  const [statFlash, setStatFlash] = useState<{ sanity: number; ecto: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isBanshee = dialogue?.isBanshee ?? false;
  const currentExchange: DialogueExchange | undefined = dialogue?.exchanges[exchangeIdx];

  // Auto-scroll messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Opening line
  useEffect(() => {
    if (!dialogue) return;
    const t = setTimeout(() => {
      setMessages([{ from: 'npc', text: dialogue.openingLine }]);
      const t2 = setTimeout(() => {
        setMessages(prev => [...prev, { from: 'npc', text: dialogue.exchanges[0]?.prompt ?? '' }]);
        setPhase('exchange');
      }, 1200);
      return () => clearTimeout(t2);
    }, 400);
    return () => clearTimeout(t);
  }, [dialogue]);

  // Banshee timer logic
  const triggerBansheeScream = useCallback(() => {
    setBansheeScreaming(true);
    setBansheeTimer(null);
    GameStore.drainSanity(15);
    setMessages(prev => [...prev, { from: 'npc', text: 'AAAAAAAAAAAAAAAAAAAAA— YOU TOOK TOO LONG! HOW LONG DOES IT TAKE TO REPLY?! AAAAAAAAA—' }]);
    setStatFlash({ sanity: -15, ecto: 0 });
    setTimeout(() => {
      setBansheeScreaming(false);
      setStatFlash(null);
      // Force move to next exchange or closing
      advanceExchange('rude');
    }, 2000);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isBanshee && phase === 'exchange') {
      setBansheeTimer(BANSHEE_TIMER_SECS);
      timerRef.current = setInterval(() => {
        setBansheeTimer(prev => {
          if (prev === null) return null;
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            triggerBansheeScream();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, exchangeIdx, isBanshee, triggerBansheeScream]);

  const advanceExchange = useCallback((choiceType: ChoiceType) => {
    const nextIdx = exchangeIdx + 1;
    if (nextIdx >= (dialogue?.exchanges.length ?? 0)) {
      // Move to closing
      setPhase('closing');
      const scores = { ...choiceScores };
      scores[choiceType]++;
      const dominant = (Object.keys(scores) as ChoiceType[]).reduce((a, b) => scores[a] >= scores[b] ? a : b);
      const closing = dominant === 'kind'
        ? dialogue?.closingLines.goodEnding
        : dominant === 'rude'
          ? dialogue?.closingLines.badEnding
          : dialogue?.closingLines.absurdEnding;

      setTimeout(() => {
        setMessages(prev => [...prev, { from: 'npc', text: closing ?? 'The night ends in silence.' }]);
        setTimeout(() => {
          onClose(dominant === 'kind' ? 'good' : dominant === 'rude' ? 'bad' : 'absurd');
        }, 2500);
      }, 800);
    } else {
      setExchangeIdx(nextIdx);
      setPhase('exchange');
      setTimeout(() => {
        setMessages(prev => [...prev, { from: 'npc', text: dialogue!.exchanges[nextIdx].prompt }]);
      }, 600);
    }
  }, [exchangeIdx, dialogue, choiceScores, onClose]);

  const handleChoice = useCallback((type: ChoiceType) => {
    if (phase !== 'exchange' || !currentExchange) return;

    // Clear banshee timer
    if (timerRef.current) clearInterval(timerRef.current);
    setBansheeTimer(null);
    setBansheeScreaming(false);

    setPhase('responding');
    setChoiceScores(prev => ({ ...prev, [type]: prev[type] + 1 }));

    const choice = currentExchange.choices.find(c => c.type === type)!;
    const response = currentExchange.responses[type];

    // Show player choice
    setMessages(prev => [...prev, { from: 'player', text: choice.text, type }]);

    // Apply stat effects
    GameStore.drainSanity(-response.sanityDelta); // sanityDelta is negative = drain
    GameStore.addEctoplasm(response.ectoplasmDelta);
    setStatFlash({ sanity: response.sanityDelta, ecto: response.ectoplasmDelta });
    setTimeout(() => setStatFlash(null), 2000);

    // Show NPC response
    setTimeout(() => {
      setMessages(prev => [...prev, { from: 'npc', text: response.text }]);
      setTimeout(() => advanceExchange(type), 1000);
    }, 700);
  }, [phase, currentExchange, advanceExchange]);

  const noDialogue = !dialogue;

  const accentColor = profile.color === 'ectoplasm' ? 'hsl(142 71% 58%)'
    : profile.color === 'gore' ? 'hsl(345 80% 55%)'
      : profile.color === 'corruption' ? 'hsl(300 60% 50%)'
        : profile.color === 'soul' ? 'hsl(270 100% 85%)'
          : profile.color === 'bone' ? 'hsl(45 60% 75%)'
            : 'hsl(271 91% 65%)';

  if (noDialogue) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'hsl(270 100% 3%)' }}>
        <div className="text-center space-y-4 max-w-xs animate-decay-in">
          <div className="text-5xl">{profile.emoji}</div>
          <h3 className="font-horror text-xl text-foreground">{profile.name}</h3>
          <p className="font-mono-grim text-muted-foreground text-sm">
            {profile.matchLine || 'No date found. Ghosted before it started.'}
          </p>
          <button
            onClick={() => onClose('good')}
            className="mt-4 px-6 py-3 rounded-xl font-horror text-sm border transition-all duration-200 active:scale-95"
            style={{
              borderColor: `${accentColor}88`,
              color: accentColor,
              background: `${accentColor}15`,
            }}
          >
            Continue Swiping 💀
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col animate-decay-in"
      style={{ background: 'hsl(270 100% 3%)' }}
    >
      {/* Banshee scream overlay */}
      {bansheeScreaming && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center animate-decay-in"
          style={{ background: 'hsl(345 80% 55% / 0.25)' }}
        >
          <div className="text-center space-y-3 animate-glitch">
            <div className="text-7xl">😱</div>
            <p className="font-horror text-3xl" style={{ color: 'hsl(345 80% 55%)' }}>
              AAAAAAAAA—
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-b"
        style={{
          borderColor: `${accentColor}33`,
          background: `linear-gradient(90deg, ${accentColor}08, transparent)`,
        }}
      >
        <div className="text-3xl">{profile.emoji}</div>
        <div className="flex-1">
          <h2 className="font-horror text-lg text-foreground leading-tight">{profile.name}</h2>
          <p className="font-mono-grim text-xs text-muted-foreground">{profile.archetype} · Mini-date</p>
        </div>

        {/* Banshee timer */}
        {isBanshee && bansheeTimer !== null && (
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono-grim text-sm font-bold"
            style={{
              borderColor: bansheeTimer <= 3 ? 'hsl(345 80% 55%)' : 'hsl(345 80% 55% / 0.4)',
              color: bansheeTimer <= 3 ? 'hsl(345 80% 55%)' : 'hsl(345 80% 55% / 0.8)',
              background: bansheeTimer <= 3 ? 'hsl(345 80% 55% / 0.15)' : 'hsl(345 80% 55% / 0.06)',
              animation: bansheeTimer <= 3 ? 'heartbeat 0.5s ease-in-out infinite' : undefined,
            }}
          >
            ⏳ {bansheeTimer}s
          </div>
        )}

        {/* Stat flash */}
        {statFlash && (
          <div className="flex gap-2 font-mono-grim text-xs font-bold animate-decay-in">
            {statFlash.sanity !== 0 && (
              <span style={{ color: statFlash.sanity < 0 ? 'hsl(345 80% 55%)' : 'hsl(142 71% 58%)' }}>
                🧠 {statFlash.sanity > 0 ? '+' : ''}{statFlash.sanity}
              </span>
            )}
            {statFlash.ecto > 0 && (
              <span style={{ color: 'hsl(142 71% 58%)' }}>💚 +{statFlash.ecto}</span>
            )}
          </div>
        )}

        <button
          onClick={() => onClose('bad')}
          className="font-mono-grim text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded border"
          style={{ borderColor: 'hsl(270 40% 18%)' }}
        >
          👻 Ghost
        </button>
      </div>

      {/* Chat messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
        style={{ scrollBehavior: 'smooth' }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.from === 'player' ? 'justify-end' : 'justify-start'} animate-decay-in`}
          >
            {msg.from === 'npc' && (
              <div className="text-xl mr-2 flex-shrink-0 mt-1">{profile.emoji}</div>
            )}
            <div
              className="max-w-[78%] px-4 py-3 rounded-2xl font-mono-grim text-sm leading-relaxed"
              style={
                msg.from === 'npc'
                  ? {
                    background: `hsl(270 60% 10%)`,
                    border: `1px solid ${accentColor}33`,
                    color: 'hsl(270 100% 88%)',
                    borderRadius: '4px 18px 18px 18px',
                  }
                  : {
                    background: msg.type ? CHOICE_COLORS[msg.type].bg : 'hsl(271 91% 65% / 0.12)',
                    border: `1px solid ${msg.type ? CHOICE_COLORS[msg.type].border : 'hsl(271 91% 65% / 0.3)'}`,
                    color: msg.type ? CHOICE_COLORS[msg.type].color : 'hsl(271 91% 65%)',
                    borderRadius: '18px 4px 18px 18px',
                  }
              }
            >
              {msg.from === 'player' && msg.type && (
                <div className="text-xs opacity-60 mb-1 uppercase tracking-widest">
                  {CHOICE_COLORS[msg.type].label}
                </div>
              )}
              <p className="italic">{msg.text}</p>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {phase === 'responding' && (
          <div className="flex justify-start animate-decay-in">
            <div className="text-xl mr-2">{profile.emoji}</div>
            <div
              className="px-4 py-3 rounded-2xl"
              style={{
                background: 'hsl(270 60% 10%)',
                border: `1px solid ${accentColor}22`,
                borderRadius: '4px 18px 18px 18px',
              }}
            >
              <div className="flex gap-1 items-center h-4">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: accentColor, animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Choice buttons */}
      {phase === 'exchange' && currentExchange && (
        <div className="px-4 py-4 border-t space-y-2" style={{ borderColor: 'hsl(270 40% 12%)' }}>
          {/* Banshee urgency hint */}
          {isBanshee && bansheeTimer !== null && bansheeTimer <= 5 && (
            <p
              className="text-center font-mono-grim text-xs animate-pulse mb-2"
              style={{ color: 'hsl(345 80% 55%)' }}
            >
              ⚠️ Reply before she screams...
            </p>
          )}

          <p className="font-mono-grim text-xs text-muted-foreground text-center mb-3 uppercase tracking-widest">
            Choose your reply
          </p>

          {currentExchange.choices.map((choice) => {
            const colors = CHOICE_COLORS[choice.type];
            return (
              <button
                key={choice.type}
                onClick={() => handleChoice(choice.type)}
                className="w-full text-left px-4 py-3 rounded-xl border font-mono-grim text-sm transition-all duration-150 active:scale-98 hover:opacity-90"
                style={{
                  borderColor: colors.border,
                  color: colors.color,
                  background: colors.bg,
                }}
              >
                <span className="text-xs font-bold uppercase tracking-widest opacity-70 block mb-0.5">
                  {colors.label}
                </span>
                <span className="italic">{choice.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'closing' && (
        <div
          className="px-4 py-4 border-t text-center font-mono-grim text-xs text-muted-foreground"
          style={{ borderColor: 'hsl(270 40% 12%)' }}
        >
          <div className="flex gap-1 justify-center">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
            ))}
          </div>
          <p className="mt-2">Fate computing...</p>
        </div>
      )}
    </div>
  );
}
