import { useState, useEffect, useCallback, useRef } from 'react';
import { Profile, GameStore } from '@/game/gameState';

interface SoulHuntProps {
    profile: Profile;
    onComplete: (soulsCollected: number) => void;
}

interface Vec2 { x: number; y: number; }

interface Soul {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    emoji: string;
    value: number;
    size: number;
    caught: boolean;
    caughtBy: 'player' | 'partner' | null;
    flashTimer: number;
}

const ARENA_W = 420;
const ARENA_H = 520;
const PLAYER_SIZE = 30;
const PARTNER_SIZE = 30;
const SOUL_SIZE = 24;
const PLAYER_SPEED = 4.2;
const HUNT_DURATION = 15; // seconds

const SOUL_EMOJIS = ['👻', '💀', '🦴', '✨', '💜', '🔮', '🕯️', '⭐'];
const RARE_SOUL_EMOJIS = ['👑', '💎', '🌟'];

const COLOR_MAP: Record<string, string> = {
    ectoplasm: 'hsl(142 71% 58%)',
    soul: 'hsl(270 100% 85%)',
    bone: 'hsl(45 60% 75%)',
    corruption: 'hsl(300 60% 50%)',
    gore: 'hsl(345 80% 55%)',
    void: 'hsl(270 100% 15%)',
};

const PARTNER_COMMENTS = [
    '"Nice catch!"',
    '"Over there!"',
    '"We make a great team!"',
    '"I see one!"',
    '"Got it!"',
    '"This is fun!"',
    '"More souls, more problems!"',
    '"We\'re killing it! ...Again!"',
    '"Best date ever!"',
];

function dist(a: Vec2, b: Vec2): number {
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function clamp(v: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, v));
}

function randomInRange(min: number, max: number): number {
    return min + Math.random() * (max - min);
}

export default function SoulHunt({ profile, onComplete }: SoulHuntProps) {
    const accentColor = COLOR_MAP[profile.color] || COLOR_MAP.ectoplasm;

    const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro');
    const [timeLeft, setTimeLeft] = useState(HUNT_DURATION);
    const [score, setScore] = useState(0);
    const [partnerScore, setPartnerScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [comment, setComment] = useState<string | null>(null);
    const [, forceRender] = useState(0);

    const playerRef = useRef<Vec2>({ x: ARENA_W / 4, y: ARENA_H / 2 });
    const partnerRef = useRef<Vec2>({ x: ARENA_W * 3 / 4, y: ARENA_H / 2 });
    const partnerTargetRef = useRef<Vec2 | null>(null);
    const soulsRef = useRef<Soul[]>([]);
    const keysRef = useRef<Set<string>>(new Set());
    const touchDirRef = useRef<Vec2>({ x: 0, y: 0 });
    const gameLoopRef = useRef<number | null>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const tickRef = useRef(0);
    const comboRef = useRef(0);
    const lastCatchTimeRef = useRef(0);
    const spawnTimerRef = useRef(0);
    const scoreRef = useRef(0);
    const partnerScoreRef = useRef(0);

    // Spawn initial souls
    useEffect(() => {
        const souls: Soul[] = [];
        for (let i = 0; i < 8; i++) {
            souls.push(createSoul(i));
        }
        soulsRef.current = souls;
    }, []);

    function createSoul(id: number): Soul {
        const isRare = Math.random() < 0.12;
        return {
            id,
            x: randomInRange(40, ARENA_W - 40),
            y: randomInRange(40, ARENA_H - 40),
            vx: randomInRange(-1.5, 1.5),
            vy: randomInRange(-1.5, 1.5),
            emoji: isRare
                ? RARE_SOUL_EMOJIS[Math.floor(Math.random() * RARE_SOUL_EMOJIS.length)]
                : SOUL_EMOJIS[Math.floor(Math.random() * SOUL_EMOJIS.length)],
            value: isRare ? 5 : 1,
            size: isRare ? 28 : 20,
            caught: false,
            caughtBy: null,
            flashTimer: 0,
        };
    }

    // Intro phase
    useEffect(() => {
        if (phase !== 'intro') return;
        const timer = setTimeout(() => setPhase('playing'), 2500);
        return () => clearTimeout(timer);
    }, [phase]);

    // Game timer
    useEffect(() => {
        if (phase !== 'playing') return;
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 0.1) {
                    clearInterval(timerRef.current!);
                    setPhase('result');
                    // Apply rewards
                    const total = scoreRef.current + partnerScoreRef.current;
                    const ectoReward = total * 3;
                    GameStore.addEctoplasm(ectoReward);
                    return 0;
                }
                return Math.max(0, prev - 0.1);
            });
        }, 100);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [phase]);

    // Keyboard
    useEffect(() => {
        const down = (e: KeyboardEvent) => keysRef.current.add(e.key.toLowerCase());
        const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
    }, []);

    // Touch
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        const t = e.touches[0];
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const cx = rect.width / 2, cy = rect.height / 2;
        touchDirRef.current = { x: t.clientX - rect.left < cx ? -1 : 1, y: t.clientY - rect.top < cy ? -1 : 1 };
    }, []);
    const handleTouchEnd = useCallback(() => { touchDirRef.current = { x: 0, y: 0 }; }, []);
    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        const t = e.touches[0];
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const cx = rect.width / 2, cy = rect.height / 2;
        touchDirRef.current = { x: t.clientX - rect.left < cx ? -1 : 1, y: t.clientY - rect.top < cy ? -1 : 1 };
    }, []);

    // Show partner comment
    const showComment = useCallback(() => {
        const c = PARTNER_COMMENTS[Math.floor(Math.random() * PARTNER_COMMENTS.length)];
        setComment(c);
        setTimeout(() => setComment(null), 1800);
    }, []);

    // Main game loop
    useEffect(() => {
        if (phase !== 'playing') return;

        const loop = () => {
            tickRef.current++;
            const tick = tickRef.current;
            const keys = keysRef.current;
            const player = playerRef.current;
            const partner = partnerRef.current;
            const td = touchDirRef.current;

            // --- Player movement ---
            let dx = 0, dy = 0;
            if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
            if (keys.has('arrowright') || keys.has('d')) dx += 1;
            if (keys.has('arrowup') || keys.has('w')) dy -= 1;
            if (keys.has('arrowdown') || keys.has('s')) dy += 1;
            if (td.x !== 0 || td.y !== 0) { dx += td.x; dy += td.y; }
            if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

            playerRef.current = {
                x: clamp(player.x + dx * PLAYER_SPEED, PLAYER_SIZE / 2, ARENA_W - PLAYER_SIZE / 2),
                y: clamp(player.y + dy * PLAYER_SPEED, PLAYER_SIZE / 2, ARENA_H - PLAYER_SIZE / 2),
            };

            // --- Partner AI: seek nearest uncollected soul, or follow player loosely ---
            const liveSouls = soulsRef.current.filter(s => !s.caught);
            let target = partnerTargetRef.current;

            // Pick new target periodically
            if (!target || tick % 60 === 0 || (target && liveSouls.every(s => dist(s, target!) > 5))) {
                const nearest = liveSouls
                    .filter(s => dist(s, partner) < 250) // only nearby souls
                    .sort((a, b) => dist(a, partner) - dist(b, partner));

                if (nearest.length > 0) {
                    // Don't always go for the absolute closest — add some variety
                    const pick = nearest[Math.floor(Math.random() * Math.min(3, nearest.length))];
                    partnerTargetRef.current = { x: pick.x, y: pick.y };
                    target = partnerTargetRef.current;
                } else {
                    // Follow the player loosely
                    partnerTargetRef.current = {
                        x: playerRef.current.x + randomInRange(-60, 60),
                        y: playerRef.current.y + randomInRange(-60, 60),
                    };
                    target = partnerTargetRef.current;
                }
            }

            if (target) {
                const pSpeed = 2.8;
                const dirX = target.x - partner.x;
                const dirY = target.y - partner.y;
                const d = Math.sqrt(dirX * dirX + dirY * dirY);
                if (d > 5) {
                    partnerRef.current = {
                        x: clamp(partner.x + (dirX / d) * pSpeed, PARTNER_SIZE / 2, ARENA_W - PARTNER_SIZE / 2),
                        y: clamp(partner.y + (dirY / d) * pSpeed, PARTNER_SIZE / 2, ARENA_H - PARTNER_SIZE / 2),
                    };
                }
            }

            // --- Soul movement ---
            soulsRef.current = soulsRef.current.map(soul => {
                if (soul.caught) {
                    // Shrink animation
                    return { ...soul, flashTimer: soul.flashTimer - 1 };
                }

                let { x, y, vx, vy } = soul;

                // Gentle floating with small random drift
                if (tick % 90 === 0) {
                    vx += randomInRange(-0.5, 0.5);
                    vy += randomInRange(-0.5, 0.5);
                    vx = clamp(vx, -2, 2);
                    vy = clamp(vy, -2, 2);
                }

                x += vx;
                y += vy;

                // Bounce off walls
                if (x < 20 || x > ARENA_W - 20) vx = -vx;
                if (y < 20 || y > ARENA_H - 20) vy = -vy;
                x = clamp(x, 20, ARENA_W - 20);
                y = clamp(y, 20, ARENA_H - 20);

                return { ...soul, x, y, vx, vy };
            });

            // Remove fully animated-out caught souls
            soulsRef.current = soulsRef.current.filter(s => !s.caught || s.flashTimer > 0);

            // --- Collision: Player catches soul ---
            soulsRef.current.forEach(soul => {
                if (soul.caught) return;
                const catchDist = (PLAYER_SIZE + soul.size) / 2;

                if (dist(playerRef.current, soul) < catchDist) {
                    soul.caught = true;
                    soul.caughtBy = 'player';
                    soul.flashTimer = 20;
                    const now = tick;
                    if (now - lastCatchTimeRef.current < 90) {
                        comboRef.current++;
                    } else {
                        comboRef.current = 1;
                    }
                    lastCatchTimeRef.current = now;
                    const gained = soul.value * Math.min(comboRef.current, 5);
                    scoreRef.current += gained;
                    setScore(scoreRef.current);
                    setCombo(comboRef.current);
                }

                if (dist(partnerRef.current, soul) < catchDist) {
                    soul.caught = true;
                    soul.caughtBy = 'partner';
                    soul.flashTimer = 20;
                    partnerScoreRef.current += soul.value;
                    setPartnerScore(partnerScoreRef.current);
                    // Partner sometimes comments
                    if (Math.random() < 0.35) showComment();
                }
            });

            // --- Spawn new souls periodically ---
            spawnTimerRef.current++;
            if (spawnTimerRef.current >= 50) { // every ~0.8s
                spawnTimerRef.current = 0;
                if (soulsRef.current.filter(s => !s.caught).length < 10) {
                    soulsRef.current.push(createSoul(Date.now() + Math.random() * 1000));
                }
            }

            forceRender(v => v + 1);
            gameLoopRef.current = requestAnimationFrame(loop);
        };

        gameLoopRef.current = requestAnimationFrame(loop);
        return () => { if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current); };
    }, [phase, showComment]);

    const totalScore = score + partnerScore;
    const ectoReward = totalScore * 3;
    const timeProgress = (timeLeft / HUNT_DURATION) * 100;

    return (
        <div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center animate-decay-in"
            style={{ background: 'hsl(270 100% 3%)' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchMove={handleTouchMove}
        >
            {/* Intro */}
            {phase === 'intro' && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center animate-decay-in" style={{ background: 'hsl(270 100% 3% / 0.95)' }}>
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-5xl">👤</span>
                        <span className="text-3xl" style={{ color: accentColor }}>💜</span>
                        <span className="text-5xl">{profile.emoji}</span>
                    </div>
                    <h2 className="font-horror text-2xl text-foreground mb-2">Soul Hunt!</h2>
                    <p className="font-mono-grim text-sm text-muted-foreground mb-1">
                        You & {profile.name} hunt souls together
                    </p>
                    <p className="font-mono-grim text-xs text-muted-foreground">
                        Catch as many 👻 as you can in {HUNT_DURATION}s!
                    </p>
                    <p className="font-mono-grim text-xs text-muted-foreground mt-3">
                        Arrow Keys / WASD to move
                    </p>
                </div>
            )}

            {/* Header */}
            <div className="absolute top-0 left-0 right-0 p-3 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                    <span className="text-lg">👤</span>
                    <div className="font-mono-grim text-xs">
                        <span className="font-bold" style={{ color: 'hsl(142 71% 58%)' }}>You: {score}</span>
                    </div>
                </div>

                {phase === 'playing' && (
                    <div className="flex items-center gap-2">
                        {combo > 1 && (
                            <span className="font-mono-grim text-xs font-bold animate-pulse" style={{ color: 'hsl(45 60% 75%)' }}>
                                ×{combo} COMBO!
                            </span>
                        )}
                        <div className="font-mono-grim text-sm font-bold" style={{ color: timeLeft < 5 ? 'hsl(345 80% 55%)' : accentColor }}>
                            ⏱ {timeLeft.toFixed(1)}s
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <div className="font-mono-grim text-xs">
                        <span className="font-bold" style={{ color: accentColor }}>{profile.name}: {partnerScore}</span>
                    </div>
                    <span className="text-lg">{profile.emoji}</span>
                </div>
            </div>

            {/* Timer bar */}
            {phase === 'playing' && (
                <div className="absolute top-12 left-4 right-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'hsl(270 40% 12%)' }}>
                    <div
                        className="h-full rounded-full transition-all duration-100"
                        style={{
                            width: `${timeProgress}%`,
                            background: timeLeft < 5 ? 'hsl(345 80% 55%)' : timeLeft < 10 ? 'hsl(45 60% 75%)' : accentColor,
                        }}
                    />
                </div>
            )}

            {/* Partner comment bubble */}
            {comment && (
                <div
                    className="absolute z-20 animate-decay-in"
                    style={{
                        left: `calc(50% + ${(partnerRef.current.x / ARENA_W - 0.5) * 50}%)`,
                        top: `calc(50% + ${(partnerRef.current.y / ARENA_H - 0.5) * 40}% - 60px)`,
                        transform: 'translateX(-50%)',
                    }}
                >
                    <div
                        className="px-3 py-1.5 rounded-xl font-mono-grim text-[10px] whitespace-nowrap"
                        style={{
                            background: `${accentColor}22`,
                            border: `1px solid ${accentColor}44`,
                            color: accentColor,
                        }}
                    >
                        {comment}
                    </div>
                </div>
            )}

            {/* Arena */}
            <div
                className="relative rounded-2xl border overflow-hidden"
                style={{
                    width: `min(${ARENA_W}px, 92vw)`,
                    height: `min(${ARENA_H}px, 65vh)`,
                    borderColor: `${accentColor}33`,
                    background: 'linear-gradient(180deg, hsl(270 60% 6%) 0%, hsl(270 40% 3%) 100%)',
                    boxShadow: `0 0 40px ${accentColor}15, inset 0 0 80px hsl(270 100% 5% / 0.5)`,
                }}
            >
                {/* Starfield background */}
                <div className="absolute inset-0 overflow-hidden">
                    {Array.from({ length: 30 }).map((_, i) => (
                        <div
                            key={i}
                            className="absolute rounded-full animate-pulse"
                            style={{
                                width: `${1 + Math.random() * 2}px`,
                                height: `${1 + Math.random() * 2}px`,
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                background: `hsl(270 100% ${60 + Math.random() * 30}% / ${0.2 + Math.random() * 0.4})`,
                                animationDelay: `${Math.random() * 3}s`,
                                animationDuration: `${2 + Math.random() * 3}s`,
                            }}
                        />
                    ))}
                </div>

                {/* Souls */}
                {(phase === 'playing' || phase === 'result') && soulsRef.current.map(soul => (
                    <div
                        key={soul.id}
                        className="absolute flex items-center justify-center transition-transform duration-150"
                        style={{
                            left: `${(soul.x / ARENA_W) * 100}%`,
                            top: `${(soul.y / ARENA_H) * 100}%`,
                            width: `${soul.size}px`,
                            height: `${soul.size}px`,
                            transform: `translate(-50%, -50%) scale(${soul.caught ? 0 : 1})`,
                            fontSize: `${soul.size - 4}px`,
                            opacity: soul.caught ? 0 : 0.9,
                            filter: soul.value > 1 ? `drop-shadow(0 0 8px hsl(45 60% 75% / 0.8))` : `drop-shadow(0 0 4px ${accentColor}66)`,
                            transition: soul.caught ? 'all 0.3s ease-out' : 'none',
                        }}
                    >
                        {soul.emoji}
                        {soul.value > 1 && !soul.caught && (
                            <span
                                className="absolute -top-2 -right-2 w-4 h-4 rounded-full flex items-center justify-center font-mono-grim text-[8px] font-bold"
                                style={{ background: 'hsl(45 60% 75%)', color: 'hsl(270 100% 4%)' }}
                            >
                                {soul.value}
                            </span>
                        )}
                    </div>
                ))}

                {/* Catch effect particles */}
                {soulsRef.current.filter(s => s.caught && s.flashTimer > 15).map(soul => (
                    <div
                        key={`fx-${soul.id}`}
                        className="absolute pointer-events-none"
                        style={{
                            left: `${(soul.x / ARENA_W) * 100}%`,
                            top: `${(soul.y / ARENA_H) * 100}%`,
                            transform: 'translate(-50%, -50%)',
                        }}
                    >
                        <div
                            className="w-8 h-8 rounded-full animate-ping"
                            style={{
                                background: soul.caughtBy === 'player' ? 'hsl(142 71% 58% / 0.3)' : `${accentColor}33`,
                            }}
                        />
                        <span
                            className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono-grim text-xs font-bold whitespace-nowrap"
                            style={{
                                color: soul.caughtBy === 'player' ? 'hsl(142 71% 58%)' : accentColor,
                            }}
                        >
                            +{soul.value}{comboRef.current > 1 && soul.caughtBy === 'player' ? ` ×${comboRef.current}` : ''}
                        </span>
                    </div>
                ))}

                {/* Partner */}
                {(phase === 'playing' || phase === 'result') && (
                    <div
                        className="absolute flex items-center justify-center"
                        style={{
                            left: `${(partnerRef.current.x / ARENA_W) * 100}%`,
                            top: `${(partnerRef.current.y / ARENA_H) * 100}%`,
                            width: `${PARTNER_SIZE}px`,
                            height: `${PARTNER_SIZE}px`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: '22px',
                            filter: `drop-shadow(0 0 10px ${accentColor}88)`,
                        }}
                    >
                        {profile.emoji}
                    </div>
                )}

                {/* Player */}
                {(phase === 'playing' || phase === 'result') && (
                    <div
                        className="absolute flex items-center justify-center"
                        style={{
                            left: `${(playerRef.current.x / ARENA_W) * 100}%`,
                            top: `${(playerRef.current.y / ARENA_H) * 100}%`,
                            width: `${PLAYER_SIZE}px`,
                            height: `${PLAYER_SIZE}px`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: '22px',
                            filter: 'drop-shadow(0 0 8px hsl(142 71% 58% / 0.6))',
                        }}
                    >
                        👤
                    </div>
                )}
            </div>

            {/* Touch controls hint */}
            <div className="mt-2 text-center">
                <p className="font-mono-grim text-[10px] text-muted-foreground">
                    {phase === 'playing' && 'Tap screen corners to move • Catch the souls!'}
                </p>
            </div>

            {/* Result screen */}
            {phase === 'result' && (
                <div
                    className="absolute inset-0 z-30 flex flex-col items-center justify-center animate-decay-in"
                    style={{ background: 'hsl(270 100% 3% / 0.88)' }}
                >
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-5xl">👤</span>
                        <span className="text-3xl">💜</span>
                        <span className="text-5xl">{profile.emoji}</span>
                    </div>

                    <h2 className="font-horror text-3xl mb-4" style={{ color: 'hsl(142 71% 58%)' }}>
                        Hunt Complete!
                    </h2>

                    {/* Score breakdown */}
                    <div
                        className="rounded-xl border p-4 space-y-2 mb-4"
                        style={{
                            background: 'hsl(270 60% 8%)',
                            borderColor: `${accentColor}33`,
                            minWidth: '220px',
                        }}
                    >
                        <div className="flex justify-between font-mono-grim text-sm">
                            <span className="text-muted-foreground">Your souls:</span>
                            <span style={{ color: 'hsl(142 71% 58%)' }}>{score}</span>
                        </div>
                        <div className="flex justify-between font-mono-grim text-sm">
                            <span className="text-muted-foreground">{profile.name}'s souls:</span>
                            <span style={{ color: accentColor }}>{partnerScore}</span>
                        </div>
                        <div className="border-t pt-2 mt-2 flex justify-between font-mono-grim text-sm font-bold" style={{ borderColor: `${accentColor}22` }}>
                            <span className="text-foreground">Total:</span>
                            <span style={{ color: 'hsl(142 71% 58%)' }}>{totalScore} souls</span>
                        </div>
                        <div className="flex justify-between font-mono-grim text-xs">
                            <span className="text-muted-foreground">Ectoplasm earned:</span>
                            <span style={{ color: 'hsl(142 71% 58%)' }}>💚 +{ectoReward}</span>
                        </div>
                    </div>

                    <p className="font-mono-grim text-xs italic text-muted-foreground mb-4 max-w-xs text-center">
                        {totalScore >= 20
                            ? `"${profile.name} gazes at you with newfound respect. This was the best hunt they've ever had."`
                            : totalScore >= 10
                                ? `"${profile.name} nods approvingly. Not bad for a freshly deceased."`
                                : `"${profile.name} pats you on the back. It's the thought that counts."`}
                    </p>

                    <button
                        onClick={() => onComplete(totalScore)}
                        className="px-6 py-3 rounded-xl font-horror text-sm border transition-all duration-200 active:scale-95"
                        style={{
                            borderColor: 'hsl(142 71% 58% / 0.5)',
                            color: 'hsl(142 71% 58%)',
                            background: 'hsl(142 71% 58% / 0.08)',
                        }}
                    >
                        Back to Swiping 💀
                    </button>
                </div>
            )}
        </div>
    );
}
