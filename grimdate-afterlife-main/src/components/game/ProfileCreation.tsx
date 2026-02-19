import { useState } from 'react';
import { GameStore } from '@/game/gameState';

const QUESTIONS = [
  {
    key: 'decompositionStage' as const,
    question: 'What\'s your current decomposition stage?',
    subtitle: 'Be honest. The ectoplasm detects lies.',
    options: [
      { value: 'fresh', label: 'Fresh', emoji: '✨', desc: 'Still warm. Suspicious.' },
      { value: 'bloating', label: 'Bloating', emoji: '🫧', desc: 'Embrace the glow-up.' },
      { value: 'skeletor', label: 'Skeletor Mode', emoji: '💀', desc: 'Bones only. Very chic.' },
    ],
  },
  {
    key: 'hauntingStyle' as const,
    question: 'What\'s your haunting style?',
    subtitle: 'This determines your Love Language™ in the afterlife.',
    options: [
      { value: 'passive-aggressive', label: 'Passive-Aggressive Poltergeist', emoji: '😤', desc: '"I\'m fine." *knocks over lamp*' },
      { value: 'clingy', label: 'Clingy Shadow', emoji: '🫂', desc: 'Literally cannot leave.' },
      { value: 'cryptic', label: 'Cryptic Minimalist', emoji: '🌫️', desc: 'One word: walls.' },
    ],
  },
  {
    key: 'dealbreaker' as const,
    question: 'Your absolute dealbreaker?',
    subtitle: 'Compatibility algorithm requires at least one hard limit.',
    options: [
      { value: 'monogamy', label: 'Still believes in monogamy', emoji: '💍', desc: 'Even in death, delusional.' },
      { value: 'pulse', label: 'Has a pulse', emoji: '❤️', desc: 'Mixed feelings. Literally.' },
      { value: 'comic-sans', label: 'Comic Sans on gravestones', emoji: '🪦', desc: 'Unforgivable. Eternal.' },
    ],
  },
];

interface ProfileCreationProps {
  onComplete: () => void;
}

export default function ProfileCreation({ onComplete }: ProfileCreationProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const question = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  const handleSelect = (value: string) => {
    setSelected(value);
  };

  const handleNext = () => {
    if (!selected) return;
    const newAnswers = { ...answers, [question.key]: selected };
    setAnswers(newAnswers);

    if (isLast) {
      GameStore.update({
        decompositionStage: newAnswers.decompositionStage,
        hauntingStyle: newAnswers.hauntingStyle,
        dealbreaker: newAnswers.dealbreaker,
      });
      setTransitioning(true);
      setTimeout(() => onComplete(), 800);
      return;
    }

    setTransitioning(true);
    setTimeout(() => {
      setStep(s => s + 1);
      setSelected(null);
      setTransitioning(false);
    }, 300);
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background overflow-hidden">
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 50%, hsl(270 100% 2% / 0.85) 100%)', zIndex: 1 }}
      />

      <div className={`relative z-10 w-full max-w-lg px-4 transition-all duration-300 ${transitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
        {/* Header */}
        <div className="text-center mb-8">
          {/* GrimDate logo */}
          <div className="inline-flex items-center gap-2 mb-6">
            <span className="text-2xl">💀</span>
            <span className="font-horror text-xl text-primary">GrimDate™</span>
            <span className="text-2xl">💀</span>
          </div>

          <div className="flex items-center justify-center gap-2 mb-4">
            {QUESTIONS.map((_, i) => (
              <div
                key={i}
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === step ? '24px' : '8px',
                  height: '8px',
                  background: i <= step ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
                }}
              />
            ))}
          </div>

          <div className="text-xs text-muted-foreground font-mono-grim uppercase tracking-widest mb-3">
            Profile Setup · Question {step + 1} of {QUESTIONS.length}
          </div>

          <h2 className="font-horror text-2xl md:text-3xl text-foreground leading-tight mb-2">
            {question.question}
          </h2>
          <p className="text-muted-foreground font-mono-grim text-sm italic">
            {question.subtitle}
          </p>
        </div>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {question.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className={`
                w-full p-4 rounded-xl border text-left transition-all duration-200 group
                ${selected === opt.value
                  ? 'border-primary bg-primary/15 glow-violet shadow-card-grim'
                  : 'border-border bg-card hover:border-primary/40 hover:bg-secondary'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{opt.emoji}</span>
                <div className="flex-1">
                  <div className={`font-horror text-base font-bold transition-colors ${selected === opt.value ? 'text-primary' : 'text-foreground'}`}>
                    {opt.label}
                  </div>
                  <div className="text-xs text-muted-foreground font-mono-grim italic mt-0.5">
                    {opt.desc}
                  </div>
                </div>
                {selected === opt.value && (
                  <div className="w-4 h-4 rounded-full bg-primary flex-shrink-0 animate-pulse" />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={handleNext}
          disabled={!selected}
          className={`
            w-full py-3 rounded-xl font-horror text-lg transition-all duration-300
            ${selected
              ? 'bg-primary text-primary-foreground hover:shadow-[0_0_30px_hsl(271_91%_65%_/_0.4)] active:scale-95'
              : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
            }
          `}
        >
          {isLast ? 'Enter the Afterlife' : 'Embrace Your Fate →'}
        </button>

        <p className="text-center text-xs text-muted-foreground font-mono-grim mt-3 italic">
          {step === 0 && '"All answers are wrong. Some are less wrong."'}
          {step === 1 && '"Your haunting style is legally binding."'}
          {step === 2 && '"The algorithm has opinions about your opinion."'}
        </p>
      </div>
    </div>
  );
}
