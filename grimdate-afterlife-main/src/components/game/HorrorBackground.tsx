import { useState, useEffect, useRef } from 'react';

/**
 * HorrorBackground — Ambient horror effects layered behind the game UI.
 * Includes: rolling fog, random lightning flashes, floating ghost silhouettes,
 * creeping shadows, flickering candles, and blood drip edges.
 */
export default function HorrorBackground() {
    const [lightning, setLightning] = useState(false);
    const [flashOpacity, setFlashOpacity] = useState(0);
    const fogRef = useRef<HTMLDivElement>(null);

    // Random lightning flashes
    useEffect(() => {
        const triggerLightning = () => {
            setLightning(true);
            setFlashOpacity(0.15 + Math.random() * 0.2);
            setTimeout(() => setLightning(false), 120);

            // Double-flash sometimes
            if (Math.random() < 0.4) {
                setTimeout(() => {
                    setLightning(true);
                    setFlashOpacity(0.08 + Math.random() * 0.12);
                    setTimeout(() => setLightning(false), 80);
                }, 200);
            }

            // Schedule next flash
            const nextDelay = 5000 + Math.random() * 15000;
            setTimeout(triggerLightning, nextDelay);
        };

        const initialDelay = 3000 + Math.random() * 8000;
        const timer = setTimeout(triggerLightning, initialDelay);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>

            {/* === ROLLING FOG LAYERS === */}
            <div className="absolute inset-0">
                {/* Bottom fog — thick, slow */}
                <div
                    className="absolute bottom-0 left-0 right-0"
                    style={{
                        height: '40%',
                        background: 'linear-gradient(to top, hsl(270 60% 6% / 0.9) 0%, hsl(270 40% 8% / 0.4) 50%, transparent 100%)',
                        animation: 'fog-drift 20s ease-in-out infinite',
                    }}
                />
                {/* Mid fog — wispy */}
                <div
                    className="absolute bottom-0 left-0 right-0"
                    style={{
                        height: '55%',
                        background: 'linear-gradient(to top, hsl(270 30% 10% / 0.5) 0%, hsl(270 20% 12% / 0.2) 40%, transparent 100%)',
                        animation: 'fog-drift-reverse 25s ease-in-out infinite',
                        animationDelay: '-8s',
                    }}
                />
                {/* Top mist — subtle */}
                <div
                    className="absolute top-0 left-0 right-0"
                    style={{
                        height: '30%',
                        background: 'linear-gradient(to bottom, hsl(270 40% 5% / 0.6) 0%, transparent 100%)',
                        animation: 'fog-drift 30s ease-in-out infinite',
                        animationDelay: '-15s',
                    }}
                />
            </div>

            {/* === FLOATING GHOST SILHOUETTES === */}
            <div className="absolute inset-0">
                {['👻', '🦇', '💀', '🕷️', '👁️'].map((emoji, i) => (
                    <div
                        key={i}
                        className="absolute"
                        style={{
                            left: `${10 + i * 18}%`,
                            top: `${20 + (i % 3) * 25}%`,
                            fontSize: `${16 + i * 4}px`,
                            opacity: 0.04 + (i * 0.01),
                            animation: `ghost-float-${i % 3} ${15 + i * 5}s ease-in-out infinite`,
                            animationDelay: `${i * -3}s`,
                            filter: 'blur(1px)',
                        }}
                    >
                        {emoji}
                    </div>
                ))}
            </div>

            {/* === CREEPING SHADOW VIGNETTE === */}
            <div
                className="absolute inset-0"
                style={{
                    background: `
            radial-gradient(ellipse at 20% 50%, hsl(345 80% 10% / 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 30%, hsl(270 60% 15% / 0.1) 0%, transparent 45%),
            radial-gradient(ellipse at 50% 100%, hsl(270 100% 3% / 0.6) 0%, transparent 60%)
          `,
                    animation: 'shadow-breathe 8s ease-in-out infinite',
                }}
            />

            {/* === LIGHTNING FLASH === */}
            {lightning && (
                <div
                    className="absolute inset-0"
                    style={{
                        background: `hsl(270 60% 80% / ${flashOpacity})`,
                        transition: 'opacity 0.05s',
                    }}
                />
            )}

            {/* === BLOOD DRIP EDGES === */}
            <div className="absolute top-0 left-0 right-0" style={{ height: '80px' }}>
                {Array.from({ length: 12 }).map((_, i) => (
                    <div
                        key={i}
                        className="absolute top-0"
                        style={{
                            left: `${(i / 12) * 100 + Math.random() * 5}%`,
                            width: `${2 + Math.random() * 3}px`,
                            height: `${20 + Math.random() * 50}px`,
                            background: `linear-gradient(to bottom, hsl(345 80% 30% / ${0.15 + Math.random() * 0.2}), transparent)`,
                            borderRadius: '0 0 50% 50%',
                            animation: `blood-edge-drip ${3 + Math.random() * 4}s ease-in infinite`,
                            animationDelay: `${Math.random() * 5}s`,
                        }}
                    />
                ))}
            </div>

            {/* === FLICKERING CANDLE LIGHTS === */}
            <div className="absolute inset-0">
                {[
                    { x: '8%', y: '75%', color: 'hsl(30 90% 50%)', size: 60 },
                    { x: '92%', y: '80%', color: 'hsl(25 85% 45%)', size: 50 },
                    { x: '50%', y: '90%', color: 'hsl(35 80% 55%)', size: 40 },
                ].map((candle, i) => (
                    <div
                        key={i}
                        className="absolute rounded-full"
                        style={{
                            left: candle.x,
                            top: candle.y,
                            width: `${candle.size}px`,
                            height: `${candle.size}px`,
                            background: `radial-gradient(circle, ${candle.color.replace(')', ' / 0.06)')}, transparent 70%)`,
                            animation: `candle-flicker ${1.5 + i * 0.3}s ease-in-out infinite`,
                            animationDelay: `${i * -0.5}s`,
                            filter: 'blur(15px)',
                        }}
                    />
                ))}
            </div>

            {/* === FLOATING DUST PARTICLES === */}
            <div className="absolute inset-0">
                {Array.from({ length: 20 }).map((_, i) => (
                    <div
                        key={i}
                        className="absolute rounded-full"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            width: `${1 + Math.random() * 2}px`,
                            height: `${1 + Math.random() * 2}px`,
                            background: `hsl(270 100% ${70 + Math.random() * 20}% / ${0.1 + Math.random() * 0.2})`,
                            animation: `dust-float ${8 + Math.random() * 12}s linear infinite`,
                            animationDelay: `${Math.random() * -10}s`,
                        }}
                    />
                ))}
            </div>

            {/* === SPIDER WEB CORNERS === */}
            <svg className="absolute top-0 left-0" width="120" height="120" style={{ opacity: 0.06 }}>
                <path d="M0,0 Q60,20 120,0 M0,0 Q20,60 0,120 M0,0 L80,80 M0,0 L50,90 M0,0 L90,50"
                    stroke="hsl(270 30% 60%)" strokeWidth="0.5" fill="none" />
                <path d="M20,0 Q30,30 0,20 M40,0 Q35,35 0,40 M60,0 Q40,40 0,60 M80,0 Q50,50 0,80"
                    stroke="hsl(270 30% 60%)" strokeWidth="0.3" fill="none" />
            </svg>
            <svg className="absolute top-0 right-0" width="120" height="120" style={{ opacity: 0.06, transform: 'scaleX(-1)' }}>
                <path d="M0,0 Q60,20 120,0 M0,0 Q20,60 0,120 M0,0 L80,80 M0,0 L50,90 M0,0 L90,50"
                    stroke="hsl(270 30% 60%)" strokeWidth="0.5" fill="none" />
                <path d="M20,0 Q30,30 0,20 M40,0 Q35,35 0,40 M60,0 Q40,40 0,60 M80,0 Q50,50 0,80"
                    stroke="hsl(270 30% 60%)" strokeWidth="0.3" fill="none" />
            </svg>

            {/* === Inline keyframes for this component === */}
            <style>{`
        @keyframes fog-drift {
          0%, 100% { transform: translateX(-5%) scaleX(1.1); }
          50% { transform: translateX(5%) scaleX(1.05); }
        }
        @keyframes fog-drift-reverse {
          0%, 100% { transform: translateX(5%) scaleX(1.05); }
          50% { transform: translateX(-5%) scaleX(1.1); }
        }
        @keyframes ghost-float-0 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -40px) rotate(5deg); }
          66% { transform: translate(-20px, -20px) rotate(-3deg); }
        }
        @keyframes ghost-float-1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(-40px, -30px) rotate(-4deg); }
          75% { transform: translate(25px, -50px) rotate(6deg); }
        }
        @keyframes ghost-float-2 {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, -60px); }
        }
        @keyframes shadow-breathe {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes blood-edge-drip {
          0% { transform: scaleY(0); opacity: 0; }
          20% { transform: scaleY(1); opacity: 1; }
          80% { transform: scaleY(1); opacity: 0.6; }
          100% { transform: scaleY(1.3); opacity: 0; }
        }
        @keyframes candle-flicker {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          10% { opacity: 0.4; transform: scale(0.95); }
          20% { opacity: 0.7; transform: scale(1.05); }
          30% { opacity: 0.5; transform: scale(0.98); }
          50% { opacity: 0.8; transform: scale(1.02); }
          70% { opacity: 0.45; transform: scale(0.97); }
          90% { opacity: 0.65; transform: scale(1.01); }
        }
        @keyframes dust-float {
          0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translate(${40 - Math.random() * 80}px, -100px) rotate(360deg); opacity: 0; }
        }
      `}</style>
        </div>
    );
}
