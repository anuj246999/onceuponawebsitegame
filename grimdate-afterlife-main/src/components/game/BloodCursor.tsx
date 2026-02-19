import { useEffect, useRef, useCallback } from 'react';

interface BloodDrop {
    id: number;
    x: number;
    y: number;
    size: number;
    opacity: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    type: 'drop' | 'splatter' | 'drip';
}

const BLOOD_COLORS = [
    'hsl(345, 80%, 35%)',
    'hsl(350, 85%, 30%)',
    'hsl(340, 70%, 40%)',
    'hsl(355, 90%, 25%)',
    'hsl(0, 80%, 30%)',
];

export default function BloodCursor() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dropsRef = useRef<BloodDrop[]>([]);
    const mouseRef = useRef({ x: 0, y: 0 });
    const prevMouseRef = useRef({ x: 0, y: 0 });
    const frameRef = useRef<number>(0);
    const idCounter = useRef(0);

    const spawnDrops = useCallback((x: number, y: number, speed: number) => {
        const count = Math.min(Math.floor(speed / 8) + 1, 4);
        for (let i = 0; i < count; i++) {
            const type = Math.random() < 0.15 ? 'splatter' : Math.random() < 0.3 ? 'drip' : 'drop';
            const maxLife = type === 'drip' ? 80 + Math.random() * 60 : 30 + Math.random() * 40;
            dropsRef.current.push({
                id: idCounter.current++,
                x: x + (Math.random() - 0.5) * 12,
                y: y + (Math.random() - 0.5) * 12,
                size: type === 'splatter' ? 4 + Math.random() * 6 : type === 'drip' ? 2 + Math.random() * 3 : 2 + Math.random() * 4,
                opacity: 0.6 + Math.random() * 0.4,
                vx: (Math.random() - 0.5) * (type === 'splatter' ? 3 : 1),
                vy: type === 'drip' ? 1 + Math.random() * 2 : (Math.random() - 0.5) * 2,
                life: maxLife,
                maxLife,
                type,
            });
        }
        // Cap particles
        if (dropsRef.current.length > 120) {
            dropsRef.current = dropsRef.current.slice(-80);
        }
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const loop = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;
            const px = prevMouseRef.current.x;
            const py = prevMouseRef.current.y;
            const speed = Math.sqrt((mx - px) ** 2 + (my - py) ** 2);

            if (speed > 5) {
                spawnDrops(mx, my, speed);
            }

            prevMouseRef.current = { x: mx, y: my };

            // Update and draw drops
            dropsRef.current = dropsRef.current.filter(drop => {
                drop.life--;
                if (drop.life <= 0) return false;

                drop.x += drop.vx;
                drop.y += drop.vy;

                // Gravity for drips
                if (drop.type === 'drip') {
                    drop.vy += 0.08;
                    drop.vx *= 0.98;
                } else {
                    drop.vx *= 0.95;
                    drop.vy *= 0.95;
                }

                const progress = drop.life / drop.maxLife;
                const alpha = progress * drop.opacity;

                const color = BLOOD_COLORS[drop.id % BLOOD_COLORS.length];

                ctx.save();
                ctx.globalAlpha = alpha;

                if (drop.type === 'splatter') {
                    // Irregular splatter shape
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    const points = 6;
                    for (let i = 0; i < points; i++) {
                        const angle = (i / points) * Math.PI * 2;
                        const r = drop.size * (0.6 + Math.random() * 0.4) * progress;
                        const px = drop.x + Math.cos(angle) * r;
                        const py = drop.y + Math.sin(angle) * r;
                        if (i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.fill();
                } else if (drop.type === 'drip') {
                    // Elongated drip
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.ellipse(drop.x, drop.y, drop.size * 0.5, drop.size * (1 + drop.vy * 0.3), 0, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    // Regular blood drop
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.arc(drop.x, drop.y, drop.size * progress, 0, Math.PI * 2);
                    ctx.fill();

                    // Dark core
                    ctx.fillStyle = 'hsl(345, 90%, 15%)';
                    ctx.beginPath();
                    ctx.arc(drop.x, drop.y, drop.size * progress * 0.4, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
                return true;
            });

            frameRef.current = requestAnimationFrame(loop);
        };

        frameRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(frameRef.current);
            window.removeEventListener('resize', resize);
        };
    }, [spawnDrops]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none"
            style={{ zIndex: 9999 }}
        />
    );
}
