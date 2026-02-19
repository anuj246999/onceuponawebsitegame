import { useState, useEffect, useCallback, useRef } from 'react';
import { Profile, GameStore } from '@/game/gameState';

interface HauntChaseProps {
    profile: Profile;
    onComplete: (won: boolean) => void;
}

interface Vec2 {
    x: number;
    y: number;
}

interface Obstacle {
    x: number;
    y: number;
    emoji: string;
    id: number;
}

const ARENA_W = 400;
const ARENA_H = 500;
const PLAYER_SIZE = 32;
const ENEMY_SIZE = 36;
const OBSTACLE_SIZE = 30;
const PLAYER_SPEED = 4.5;
const BASE_SURVIVE_TIME = 8; // seconds

const OBSTACLE_EMOJIS = ['🪦', '⚰️', '🕯️', '💀', '🦴'];

const COLOR_MAP: Record<string, string> = {
    ectoplasm: 'hsl(142 71% 58%)',
    soul: 'hsl(270 100% 85%)',
    bone: 'hsl(45 60% 75%)',
    corruption: 'hsl(300 60% 50%)',
    gore: 'hsl(345 80% 55%)',
    void: 'hsl(270 100% 15%)',
};

// Each profile has a unique chase behavior
type ChaseBehavior = 'relentless' | 'teleporter' | 'zigzag' | 'invisible' | 'analyzer' | 'gravity' | 'projectile' | 'billiard';

const PROFILE_BEHAVIORS: Record<string, ChaseBehavior> = {
    'zombie-barista': 'relentless',
    'ghost-influencer': 'teleporter',
    'skeleton-dj': 'zigzag',
    'cursed-doll': 'invisible',
    'vampire-therapist': 'analyzer',
    'mermaid-siren': 'gravity',
    'poltergeist': 'projectile',
    'headless-horseman': 'billiard',
};

const BEHAVIOR_LABELS: Record<ChaseBehavior, string> = {
    relentless: 'Relentless Pursuit',
    teleporter: 'Teleport Stalker',
    zigzag: 'Rhythm Chaser',
    invisible: 'Invisible Hunter',
    analyzer: 'Psych Tracker',
    gravity: 'Soul Gravity',
    projectile: 'Poltergeist Storm',
    billiard: 'Ricochet Charge',
};

const WIN_LINES: Record<string, string> = {
    'zombie-barista': '"Fine. I lost. But I can smell your brain from here."',
    'ghost-influencer': '"Okay wow you\'re fast. This is actually great content though."',
    'skeleton-dj': '"You dodged the beat! That takes SKILL. My femur is impressed."',
    'cursed-doll': '"You... escaped. Temporarily. I\'ll be in your reflections."',
    'vampire-therapist': '"Impressive evasion. We should discuss your flight response."',
    'mermaid-siren': '"You resisted the pull. Most can\'t. I\'m... intrigued."',
    'poltergeist': '"FINE. I\'ll stop throwing furniture. FOR NOW."',
    'headless-horseman': '"You dodged my charge! My head is in awe. Metaphorically."',
};

const LOSE_LINES: Record<string, string> = {
    'zombie-barista': '"Caught you. Don\'t worry, I only bite a LITTLE."',
    'ghost-influencer': '"GOT YOU. This is going in the vlog. #caught #haunting"',
    'skeleton-dj': '"Can\'t dodge the rhythm! *sick drop* Your soul is mine."',
    'cursed-doll': '"Found you. I always find them. Always."',
    'vampire-therapist': '"Let\'s sit down and discuss why you ran. *door locks*"',
    'mermaid-siren': '"The current always brings them back to me."',
    'poltergeist': '"I DIDN\'T MEAN TO HIT YOU. But also, I did. A LITTLE."',
    'headless-horseman': '"Direct hit! My head would be smiling if it was attached."',
};

function dist(a: Vec2, b: Vec2): number {
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
}

export default function HauntChase({ profile, onComplete }: HauntChaseProps) {
    const act = GameStore.get().act;
    const surviveTime = act === 1 ? BASE_SURVIVE_TIME : 6;
    const behavior = PROFILE_BEHAVIORS[profile.id] || 'relentless';
    const accentColor = COLOR_MAP[profile.color] || COLOR_MAP.ectoplasm;

    const [phase, setPhase] = useState<'countdown' | 'playing' | 'result'>('countdown');
    const [countdownVal, setCountdownVal] = useState(3);
    const [timeLeft, setTimeLeft] = useState(surviveTime);
    const [won, setWon] = useState(false);
    const [resultLine, setResultLine] = useState('');

    // Game entities
    const playerRef = useRef<Vec2>({ x: ARENA_W / 2, y: ARENA_H - 60 });
    const enemyRef = useRef<Vec2>({ x: ARENA_W / 2, y: 60 });
    const enemyVelRef = useRef<Vec2>({ x: 2, y: 2 });
    const obstaclesRef = useRef<Obstacle[]>([]);
    const projectilesRef = useRef<{ x: number; y: number; vx: number; vy: number; id: number }[]>([]);
    const keysRef = useRef<Set<string>>(new Set());
    const frameRef = useRef<number>(0);
    const tickRef = useRef<number>(0);
    const enemyVisibleRef = useRef(true);
    const analyzerPausedRef = useRef(false);
    const touchDirRef = useRef<Vec2>({ x: 0, y: 0 });

    // Force re-render for game state
    const [, forceRender] = useState(0);
    const gameLoopRef = useRef<number | null>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Generate obstacles
    useEffect(() => {
        const obs: Obstacle[] = [];
        const count = 5 + Math.floor(Math.random() * 4);
        for (let i = 0; i < count; i++) {
            obs.push({
                x: 30 + Math.random() * (ARENA_W - 60),
                y: 60 + Math.random() * (ARENA_H - 120),
                emoji: OBSTACLE_EMOJIS[Math.floor(Math.random() * OBSTACLE_EMOJIS.length)],
                id: i,
            });
        }
        obstaclesRef.current = obs;
    }, []);

    // Countdown phase
    useEffect(() => {
        if (phase !== 'countdown') return;
        const interval = setInterval(() => {
            setCountdownVal(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setPhase('playing');
                    return 0;
                }
                return prev - 1;
            });
        }, 800);
        return () => clearInterval(interval);
    }, [phase]);

    // Timer countdown during playing
    useEffect(() => {
        if (phase !== 'playing') return;
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 0.1) {
                    // Player survived!
                    clearInterval(timerRef.current!);
                    setWon(true);
                    setResultLine(WIN_LINES[profile.id] || '"You escaped... for now."');
                    setPhase('result');
                    GameStore.addEctoplasm(25);
                    return 0;
                }
                return Math.max(0, prev - 0.1);
            });
        }, 100);
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [phase, profile.id]);

    // Keyboard input
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            keysRef.current.add(e.key.toLowerCase());
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            keysRef.current.delete(e.key.toLowerCase());
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Touch input
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        const touch = e.touches[0];
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const relX = touch.clientX - rect.left;
        const relY = touch.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        touchDirRef.current = {
            x: relX < centerX ? -1 : 1,
            y: relY < centerY ? -1 : 1,
        };
    }, []);

    const handleTouchEnd = useCallback(() => {
        touchDirRef.current = { x: 0, y: 0 };
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        const touch = e.touches[0];
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const relX = touch.clientX - rect.left;
        const relY = touch.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        touchDirRef.current = {
            x: relX < centerX ? -1 : 1,
            y: relY < centerY ? -1 : 1,
        };
    }, []);

    // Collision with obstacle check
    const collidesWithObstacle = useCallback((pos: Vec2, size: number): boolean => {
        return obstaclesRef.current.some(ob => {
            return Math.abs(pos.x - ob.x) < (size + OBSTACLE_SIZE) / 2 &&
                Math.abs(pos.y - ob.y) < (size + OBSTACLE_SIZE) / 2;
        });
    }, []);

    // Main game loop
    useEffect(() => {
        if (phase !== 'playing') return;

        const loop = () => {
            tickRef.current++;
            const keys = keysRef.current;
            const player = playerRef.current;
            const enemy = enemyRef.current;
            const td = touchDirRef.current;

            // --- Player movement ---
            let dx = 0, dy = 0;
            if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
            if (keys.has('arrowright') || keys.has('d')) dx += 1;
            if (keys.has('arrowup') || keys.has('w')) dy -= 1;
            if (keys.has('arrowdown') || keys.has('s')) dy += 1;

            // Touch controls
            if (td.x !== 0 || td.y !== 0) {
                dx += td.x;
                dy += td.y;
            }

            // Normalize diagonal
            if (dx !== 0 && dy !== 0) {
                dx *= 0.707;
                dy *= 0.707;
            }

            const newPx = clamp(player.x + dx * PLAYER_SPEED, PLAYER_SIZE / 2, ARENA_W - PLAYER_SIZE / 2);
            const newPy = clamp(player.y + dy * PLAYER_SPEED, PLAYER_SIZE / 2, ARENA_H - PLAYER_SIZE / 2);

            // Check obstacle collision for player
            const newPlayerPos = { x: newPx, y: newPy };
            if (!collidesWithObstacle(newPlayerPos, PLAYER_SIZE)) {
                playerRef.current = newPlayerPos;
            } else {
                // Try sliding along one axis
                const slideX = { x: newPx, y: player.y };
                const slideY = { x: player.x, y: newPy };
                if (!collidesWithObstacle(slideX, PLAYER_SIZE)) {
                    playerRef.current = slideX;
                } else if (!collidesWithObstacle(slideY, PLAYER_SIZE)) {
                    playerRef.current = slideY;
                }
            }

            // --- Gravity behavior: pull player toward center ---
            if (behavior === 'gravity') {
                const centerX = ARENA_W / 2;
                const centerY = ARENA_H / 2;
                const pullStrength = 0.3 + (tickRef.current / 600) * 0.3;
                const dirToCenter = {
                    x: centerX - playerRef.current.x,
                    y: centerY - playerRef.current.y,
                };
                const dLen = dist(dirToCenter as Vec2, { x: 0, y: 0 });
                if (dLen > 0) {
                    playerRef.current = {
                        x: clamp(playerRef.current.x + (dirToCenter.x / dLen) * pullStrength, PLAYER_SIZE / 2, ARENA_W - PLAYER_SIZE / 2),
                        y: clamp(playerRef.current.y + (dirToCenter.y / dLen) * pullStrength, PLAYER_SIZE / 2, ARENA_H - PLAYER_SIZE / 2),
                    };
                }
            }

            // --- Enemy AI based on behavior ---
            const elapsed = tickRef.current;
            const speedMult = 1 + elapsed / 800; // gradually faster

            switch (behavior) {
                case 'relentless': {
                    // Direct chase, slow but speeds up
                    const speed = (1.5 + elapsed / 300) * 0.8;
                    const dirX = playerRef.current.x - enemy.x;
                    const dirY = playerRef.current.y - enemy.y;
                    const d = dist(playerRef.current, enemy);
                    if (d > 0) {
                        const newEx = enemy.x + (dirX / d) * speed;
                        const newEy = enemy.y + (dirY / d) * speed;
                        const newEnemyPos = { x: clamp(newEx, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2), y: clamp(newEy, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2) };
                        if (!collidesWithObstacle(newEnemyPos, ENEMY_SIZE)) {
                            enemyRef.current = newEnemyPos;
                        } else {
                            // Try to path around
                            enemyRef.current = { x: clamp(newEx, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2), y: enemy.y };
                        }
                    }
                    break;
                }
                case 'teleporter': {
                    // Teleport every ~120 frames (2s at 60fps)
                    const speed = 1.8 * speedMult;
                    const dirX = playerRef.current.x - enemy.x;
                    const dirY = playerRef.current.y - enemy.y;
                    const d = dist(playerRef.current, enemy);
                    if (d > 0) {
                        enemyRef.current = {
                            x: clamp(enemy.x + (dirX / d) * speed, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                            y: clamp(enemy.y + (dirY / d) * speed, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                        };
                    }
                    if (elapsed % 120 === 0) {
                        // Teleport near player but not on top
                        const angle = Math.random() * Math.PI * 2;
                        const radius = 80 + Math.random() * 60;
                        enemyRef.current = {
                            x: clamp(playerRef.current.x + Math.cos(angle) * radius, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                            y: clamp(playerRef.current.y + Math.sin(angle) * radius, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                        };
                    }
                    break;
                }
                case 'zigzag': {
                    // Moves in a musical zigzag pattern toward player
                    const speed = 2.2 * speedMult;
                    const zigFreq = Math.sin(elapsed * 0.08) * 100;
                    const dirX = playerRef.current.x - enemy.x + zigFreq;
                    const dirY = playerRef.current.y - enemy.y;
                    const d = Math.sqrt(dirX * dirX + dirY * dirY);
                    if (d > 0) {
                        enemyRef.current = {
                            x: clamp(enemy.x + (dirX / d) * speed, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                            y: clamp(enemy.y + (dirY / d) * speed, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                        };
                    }
                    break;
                }
                case 'invisible': {
                    // Invisible, appears briefly every ~90 frames
                    const speed = 2.5 * speedMult;
                    enemyVisibleRef.current = (elapsed % 90) < 20;
                    const dirX = playerRef.current.x - enemy.x;
                    const dirY = playerRef.current.y - enemy.y;
                    const d = dist(playerRef.current, enemy);
                    if (d > 0) {
                        enemyRef.current = {
                            x: clamp(enemy.x + (dirX / d) * speed, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                            y: clamp(enemy.y + (dirY / d) * speed, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                        };
                    }
                    break;
                }
                case 'analyzer': {
                    // Follows precisely but pauses every ~180 frames for 60 frames
                    const cycle = elapsed % 240;
                    analyzerPausedRef.current = cycle > 180;
                    if (!analyzerPausedRef.current) {
                        const speed = 2.8 * speedMult;
                        const dirX = playerRef.current.x - enemy.x;
                        const dirY = playerRef.current.y - enemy.y;
                        const d = dist(playerRef.current, enemy);
                        if (d > 0) {
                            enemyRef.current = {
                                x: clamp(enemy.x + (dirX / d) * speed, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                                y: clamp(enemy.y + (dirY / d) * speed, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                            };
                        }
                    }
                    break;
                }
                case 'gravity': {
                    // The siren circles around the center
                    const angle = elapsed * 0.03;
                    const radius = 100 + Math.sin(elapsed * 0.01) * 40;
                    enemyRef.current = {
                        x: clamp(ARENA_W / 2 + Math.cos(angle) * radius, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                        y: clamp(ARENA_H / 2 + Math.sin(angle) * radius, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                    };
                    break;
                }
                case 'projectile': {
                    // Poltergeist doesn't move much, but launches projectiles
                    const speed = 0.5;
                    const dirX = playerRef.current.x - enemy.x;
                    const dirY = playerRef.current.y - enemy.y;
                    const d = dist(playerRef.current, enemy);
                    if (d > 0) {
                        enemyRef.current = {
                            x: clamp(enemy.x + (dirX / d) * speed, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2),
                            y: clamp(enemy.y + (dirY / d) * speed, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2),
                        };
                    }
                    // Launch projectile every ~60 frames
                    if (elapsed % 60 === 0) {
                        const pDirX = playerRef.current.x - enemy.x;
                        const pDirY = playerRef.current.y - enemy.y;
                        const pD = Math.sqrt(pDirX * pDirX + pDirY * pDirY);
                        if (pD > 0) {
                            projectilesRef.current.push({
                                x: enemy.x,
                                y: enemy.y,
                                vx: (pDirX / pD) * 4.5,
                                vy: (pDirY / pD) * 4.5,
                                id: elapsed,
                            });
                        }
                    }
                    // Update projectiles
                    projectilesRef.current = projectilesRef.current
                        .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy }))
                        .filter(p => p.x > -20 && p.x < ARENA_W + 20 && p.y > -20 && p.y < ARENA_H + 20);
                    break;
                }
                case 'billiard': {
                    // Charges in straight lines, bounces off walls
                    const speed = 3.0 * speedMult;
                    const vel = enemyVelRef.current;
                    let newEx = enemy.x + vel.x * speed;
                    let newEy = enemy.y + vel.y * speed;

                    // Bounce off walls
                    if (newEx <= ENEMY_SIZE / 2 || newEx >= ARENA_W - ENEMY_SIZE / 2) {
                        enemyVelRef.current = { ...vel, x: -vel.x };
                        newEx = clamp(newEx, ENEMY_SIZE / 2, ARENA_W - ENEMY_SIZE / 2);
                    }
                    if (newEy <= ENEMY_SIZE / 2 || newEy >= ARENA_H - ENEMY_SIZE / 2) {
                        enemyVelRef.current = { ...vel, y: -vel.y };
                        newEy = clamp(newEy, ENEMY_SIZE / 2, ARENA_H - ENEMY_SIZE / 2);
                    }

                    // Occasionally re-aim toward player
                    if (elapsed % 150 === 0) {
                        const dirX = playerRef.current.x - enemy.x;
                        const dirY = playerRef.current.y - enemy.y;
                        const d = Math.sqrt(dirX * dirX + dirY * dirY);
                        if (d > 0) {
                            enemyVelRef.current = { x: dirX / d, y: dirY / d };
                        }
                    }

                    enemyRef.current = { x: newEx, y: newEy };
                    break;
                }
            }

            // --- Collision detection: player vs enemy ---
            const catchDist = (PLAYER_SIZE + ENEMY_SIZE) / 2 - 8;
            if (dist(playerRef.current, enemyRef.current) < catchDist) {
                // Caught!
                if (timerRef.current) clearInterval(timerRef.current);
                setWon(false);
                setResultLine(LOSE_LINES[profile.id] || '"Caught you. Better luck next afterlife."');
                setPhase('result');
                GameStore.drainSanity(10);
                return;
            }

            // --- Collision detection: player vs projectiles ---
            if (behavior === 'projectile') {
                for (const proj of projectilesRef.current) {
                    if (dist(playerRef.current, proj) < (PLAYER_SIZE + 12) / 2) {
                        if (timerRef.current) clearInterval(timerRef.current);
                        setWon(false);
                        setResultLine(LOSE_LINES[profile.id] || '"Caught you."');
                        setPhase('result');
                        GameStore.drainSanity(10);
                        return;
                    }
                }
            }

            forceRender(v => v + 1);
            gameLoopRef.current = requestAnimationFrame(loop);
        };

        gameLoopRef.current = requestAnimationFrame(loop);
        return () => {
            if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
        };
    }, [phase, behavior, profile.id, collidesWithObstacle, surviveTime]);

    // Result phase — auto-close after delay
    useEffect(() => {
        if (phase !== 'result') return;
        const timer = setTimeout(() => onComplete(won), 3000);
        return () => clearTimeout(timer);
    }, [phase, won, onComplete]);

    const player = playerRef.current;
    const enemy = enemyRef.current;
    const obstacles = obstaclesRef.current;
    const projectiles = projectilesRef.current;
    const enemyVisible = behavior === 'invisible' ? enemyVisibleRef.current : true;
    const analyzerPaused = behavior === 'analyzer' ? analyzerPausedRef.current : false;
    const timeProgress = (timeLeft / surviveTime) * 100;

    return (
        <div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center animate-decay-in"
            style={{ background: 'hsl(270 100% 3%)' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchMove={handleTouchMove}
        >
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                    <span className="text-2xl">{profile.emoji}</span>
                    <div>
                        <h3 className="font-horror text-sm" style={{ color: accentColor }}>{profile.name}</h3>
                        <p className="font-mono-grim text-xs text-muted-foreground">
                            {BEHAVIOR_LABELS[behavior]}
                        </p>
                    </div>
                </div>

                {phase === 'playing' && (
                    <div className="flex items-center gap-3">
                        <div className="font-mono-grim text-xs font-bold" style={{ color: timeLeft < 3 ? 'hsl(345 80% 55%)' : accentColor }}>
                            ⏱ {timeLeft.toFixed(1)}s
                        </div>
                    </div>
                )}
            </div>

            {/* Survival timer bar */}
            {phase === 'playing' && (
                <div className="absolute top-14 left-4 right-4 h-2 rounded-full overflow-hidden" style={{ background: 'hsl(270 40% 12%)' }}>
                    <div
                        className="h-full rounded-full transition-all duration-100"
                        style={{
                            width: `${timeProgress}%`,
                            background: timeLeft < 3
                                ? 'hsl(345 80% 55%)'
                                : timeLeft < 5
                                    ? 'hsl(45 60% 75%)'
                                    : accentColor,
                        }}
                    />
                </div>
            )}

            {/* Countdown overlay */}
            {phase === 'countdown' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-30" style={{ background: 'hsl(270 100% 3% / 0.9)' }}>
                    <div className="text-6xl mb-4">{profile.emoji}</div>
                    <p className="font-horror text-xl mb-2" style={{ color: accentColor }}>
                        {profile.name} is furious!
                    </p>
                    <p className="font-mono-grim text-sm text-muted-foreground mb-6">
                        Dodge to survive! Use Arrow Keys / WASD
                    </p>
                    <div
                        className="text-7xl font-horror animate-heartbeat"
                        style={{ color: 'hsl(345 80% 55%)' }}
                    >
                        {countdownVal}
                    </div>
                </div>
            )}

            {/* Arena */}
            <div
                className="relative rounded-2xl border overflow-hidden"
                style={{
                    width: `min(${ARENA_W}px, 92vw)`,
                    height: `min(${ARENA_H}px, 65vh)`,
                    borderColor: phase === 'playing'
                        ? timeLeft < 3 ? 'hsl(345 80% 55% / 0.6)' : `${accentColor}44`
                        : `${accentColor}22`,
                    background: 'linear-gradient(180deg, hsl(270 60% 5%) 0%, hsl(270 40% 3%) 100%)',
                    boxShadow: phase === 'playing' && timeLeft < 3
                        ? '0 0 40px hsl(345 80% 55% / 0.3), inset 0 0 60px hsl(345 80% 55% / 0.1)'
                        : `0 0 30px ${accentColor}22`,
                }}
            >
                {/* Grid background */}
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: `
              linear-gradient(${accentColor}22 1px, transparent 1px),
              linear-gradient(90deg, ${accentColor}22 1px, transparent 1px)
            `,
                        backgroundSize: '40px 40px',
                    }}
                />

                {/* Obstacles */}
                {obstacles.map(ob => (
                    <div
                        key={ob.id}
                        className="absolute flex items-center justify-center"
                        style={{
                            left: `${(ob.x / ARENA_W) * 100}%`,
                            top: `${(ob.y / ARENA_H) * 100}%`,
                            width: `${OBSTACLE_SIZE}px`,
                            height: `${OBSTACLE_SIZE}px`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: '20px',
                            opacity: 0.6,
                        }}
                    >
                        {ob.emoji}
                    </div>
                ))}

                {/* Projectiles (poltergeist) */}
                {behavior === 'projectile' && projectiles.map(p => (
                    <div
                        key={p.id}
                        className="absolute"
                        style={{
                            left: `${(p.x / ARENA_W) * 100}%`,
                            top: `${(p.y / ARENA_H) * 100}%`,
                            width: '16px',
                            height: '16px',
                            transform: 'translate(-50%, -50%)',
                            fontSize: '14px',
                        }}
                    >
                        🪑
                    </div>
                ))}

                {/* Enemy */}
                {(phase === 'playing' || phase === 'result') && (
                    <div
                        className="absolute flex items-center justify-center transition-opacity duration-150"
                        style={{
                            left: `${(enemy.x / ARENA_W) * 100}%`,
                            top: `${(enemy.y / ARENA_H) * 100}%`,
                            width: `${ENEMY_SIZE}px`,
                            height: `${ENEMY_SIZE}px`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: '28px',
                            opacity: enemyVisible ? 1 : 0.08,
                            filter: analyzerPaused ? 'grayscale(1)' : `drop-shadow(0 0 12px ${accentColor})`,
                        }}
                    >
                        {profile.emoji}
                        {analyzerPaused && (
                            <span className="absolute -bottom-4 font-mono-grim text-[8px] whitespace-nowrap" style={{ color: accentColor }}>
                                *analyzing...*
                            </span>
                        )}
                    </div>
                )}

                {/* Player */}
                {(phase === 'playing' || phase === 'result') && (
                    <div
                        className="absolute flex items-center justify-center"
                        style={{
                            left: `${(player.x / ARENA_W) * 100}%`,
                            top: `${(player.y / ARENA_H) * 100}%`,
                            width: `${PLAYER_SIZE}px`,
                            height: `${PLAYER_SIZE}px`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: '24px',
                            filter: 'drop-shadow(0 0 8px hsl(142 71% 58% / 0.6))',
                        }}
                    >
                        👤
                    </div>
                )}

                {/* Gravity pull indicator (siren) */}
                {behavior === 'gravity' && phase === 'playing' && (
                    <div
                        className="absolute rounded-full animate-pulse"
                        style={{
                            left: '50%',
                            top: '50%',
                            width: '120px',
                            height: '120px',
                            transform: 'translate(-50%, -50%)',
                            border: `2px dashed ${accentColor}44`,
                            boxShadow: `inset 0 0 30px ${accentColor}11`,
                        }}
                    />
                )}
            </div>

            {/* Touch controls hint (mobile) */}
            <div className="mt-3 text-center">
                <p className="font-mono-grim text-[10px] text-muted-foreground">
                    Tap screen corners to move • {phase === 'playing' ? 'SURVIVE!' : ''}
                </p>
            </div>

            {/* Result overlay */}
            {phase === 'result' && (
                <div
                    className="absolute inset-0 flex flex-col items-center justify-center z-30 animate-decay-in"
                    style={{ background: 'hsl(270 100% 3% / 0.85)' }}
                >
                    <div className="text-6xl mb-4">
                        {won ? '🏃‍♂️' : profile.emoji}
                    </div>
                    <h2
                        className="font-horror text-3xl mb-2"
                        style={{ color: won ? 'hsl(142 71% 58%)' : 'hsl(345 80% 55%)' }}
                    >
                        {won ? 'ESCAPED!' : 'CAUGHT!'}
                    </h2>
                    <p className="font-mono-grim text-sm italic max-w-xs text-center mb-4" style={{ color: accentColor }}>
                        {resultLine}
                    </p>
                    <div className="flex gap-3 font-mono-grim text-xs font-bold">
                        {won ? (
                            <span style={{ color: 'hsl(142 71% 58%)' }}>💚 +25 Ectoplasm</span>
                        ) : (
                            <span style={{ color: 'hsl(345 80% 55%)' }}>🧠 -10 Sanity</span>
                        )}
                    </div>
                    <button
                        onClick={() => onComplete(won)}
                        className="mt-6 px-6 py-3 rounded-xl font-horror text-sm border transition-all duration-200 active:scale-95"
                        style={{
                            borderColor: won ? 'hsl(142 71% 58% / 0.5)' : 'hsl(345 80% 55% / 0.5)',
                            color: won ? 'hsl(142 71% 58%)' : 'hsl(345 80% 55%)',
                            background: won ? 'hsl(142 71% 58% / 0.08)' : 'hsl(345 80% 55% / 0.08)',
                        }}
                    >
                        {won ? 'Continue Swiping 💀' : 'Accept Your Fate 💀'}
                    </button>
                </div>
            )}
        </div>
    );
}
