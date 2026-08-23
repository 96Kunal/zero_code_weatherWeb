import React, { useEffect, useRef } from 'react';
import { WeatherCondition } from '../../types/weather';

interface Props {
  condition?: WeatherCondition;
  isDay?: boolean;
}

export const DynamicWeatherBackground: React.FC<Props> = ({ condition, isDay = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const category = condition?.category || 'clear';

  // Dynamic gradient style depending on weather and time of day
  const getGradientClass = () => {
    if (!isDay) {
      if (category === 'thunderstorm') return 'from-slate-950 via-purple-950 to-slate-950';
      if (category === 'rain') return 'from-slate-950 via-blue-950 to-slate-900';
      if (category === 'snow') return 'from-slate-950 via-slate-900 to-indigo-950';
      return 'from-slate-950 via-[#0B0F19] to-[#05070D]'; // Clear night
    }

    // Daytime
    switch (category) {
      case 'clear':
        return 'from-sky-500/20 via-blue-600/15 to-indigo-950/40';
      case 'cloudy':
        return 'from-slate-600/25 via-blue-900/20 to-slate-950/60';
      case 'rain':
        return 'from-slate-800/40 via-cyan-900/30 to-slate-950/80';
      case 'thunderstorm':
        return 'from-purple-950/60 via-slate-900/60 to-slate-950';
      case 'snow':
        return 'from-blue-200/15 via-slate-700/20 to-slate-950/60';
      case 'fog':
        return 'from-slate-500/20 via-slate-800/30 to-slate-950';
      default:
        return 'from-sky-500/20 via-blue-600/15 to-slate-950';
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle systems
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color?: string;
      length?: number;
      pulseSpeed?: number;
    }

    const particles: Particle[] = [];
    const count = category === 'rain' ? 220 : category === 'snow' ? 120 : category === 'clear' && !isDay ? 150 : 40;

    // Initialize particles
    for (let i = 0; i < count; i++) {
      if (category === 'rain') {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: -1.5 - Math.random() * 2,
          vy: 12 + Math.random() * 10,
          length: 15 + Math.random() * 20,
          size: 1 + Math.random() * 1.5,
          alpha: 0.3 + Math.random() * 0.5,
        });
      } else if (category === 'snow') {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 0.8 + Math.random() * 1.8,
          size: 1.5 + Math.random() * 3.5,
          alpha: 0.4 + Math.random() * 0.5,
          pulseSpeed: 0.02 + Math.random() * 0.03,
        });
      } else if (category === 'clear' && !isDay) {
        // Night stars
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.85,
          vx: 0,
          vy: 0,
          size: Math.random() * 2,
          alpha: 0.2 + Math.random() * 0.8,
          pulseSpeed: 0.01 + Math.random() * 0.03,
        });
      } else if (category === 'thunderstorm') {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: -2 - Math.random() * 3,
          vy: 15 + Math.random() * 12,
          length: 20 + Math.random() * 25,
          size: 1.5,
          alpha: 0.4 + Math.random() * 0.5,
        });
      } else {
        // Ambient dust / warm sun motes / soft clouds
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.3 - 0.2,
          size: 2 + Math.random() * 5,
          alpha: 0.1 + Math.random() * 0.3,
        });
      }
    }

    let lightningActive = false;
    let lightningOpacity = 0;
    let nextLightningTime = Date.now() + Math.random() * 4000 + 2000;

    // Shooting star for night sky
    let shootingStar: { x: number; y: number; vx: number; vy: number; length: number; alpha: number } | null = null;
    let nextShootingStarTime = Date.now() + Math.random() * 6000 + 3000;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const now = Date.now();

      // Thunderstorm lightning calculation
      if (category === 'thunderstorm') {
        if (!lightningActive && now > nextLightningTime) {
          lightningActive = true;
          lightningOpacity = 0.85;
          nextLightningTime = now + Math.random() * 6000 + 3000;
        }

        if (lightningActive) {
          ctx.fillStyle = `rgba(255, 255, 255, ${lightningOpacity})`;
          ctx.fillRect(0, 0, width, height);
          lightningOpacity -= 0.05;
          if (lightningOpacity <= 0) {
            lightningActive = false;
          }
        }
      }

      // Shooting stars on clear night
      if (category === 'clear' && !isDay) {
        if (!shootingStar && now > nextShootingStarTime) {
          shootingStar = {
            x: Math.random() * width * 0.8,
            y: Math.random() * height * 0.4,
            vx: 12 + Math.random() * 8,
            vy: 6 + Math.random() * 4,
            length: 80 + Math.random() * 60,
            alpha: 1,
          };
          nextShootingStarTime = now + Math.random() * 10000 + 5000;
        }

        if (shootingStar) {
          ctx.beginPath();
          const grad = ctx.createLinearGradient(
            shootingStar.x,
            shootingStar.y,
            shootingStar.x - shootingStar.vx * 3,
            shootingStar.y - shootingStar.vy * 3
          );
          grad.addColorStop(0, `rgba(255, 255, 255, ${shootingStar.alpha})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - shootingStar.vx * 3, shootingStar.y - shootingStar.vy * 3);
          ctx.stroke();

          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.alpha -= 0.03;
          if (shootingStar.alpha <= 0 || shootingStar.x > width || shootingStar.y > height) {
            shootingStar = null;
          }
        }
      }

      // Draw particle systems
      particles.forEach((p) => {
        if (category === 'rain' || category === 'thunderstorm') {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(186, 230, 253, ${p.alpha})`;
          ctx.lineWidth = p.size;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.5, p.y + (p.length || 15));
          ctx.stroke();

          p.x += p.vx;
          p.y += p.vy;

          if (p.y > height) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        } else if (category === 'snow') {
          ctx.beginPath();
          if (p.pulseSpeed) {
            p.alpha += Math.sin(now * 0.002) * 0.01;
            p.alpha = Math.max(0.2, Math.min(0.9, p.alpha));
          }
          ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.x += p.vx + Math.sin(now * 0.001 + p.y * 0.01) * 0.6;
          p.y += p.vy;

          if (p.y > height) {
            p.y = -10;
            p.x = Math.random() * width;
          }
        } else if (category === 'clear' && !isDay) {
          // Twinkling stars
          const twinkle = Math.sin(now * (p.pulseSpeed || 0.02) + p.x) * 0.3 + 0.7;
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * twinkle})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Subtle warm/cloud motes
          ctx.beginPath();
          ctx.fillStyle = isDay
            ? `rgba(251, 191, 36, ${p.alpha * 0.4})`
            : `rgba(148, 163, 184, ${p.alpha * 0.2})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [category, isDay]);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      {/* Dynamic atmospheric gradient background */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${getGradientClass()} transition-colors duration-1000 ease-in-out`}
      />

      {/* Radiant sun glow in daytime clear / partly cloudy */}
      {isDay && (category === 'clear' || category === 'cloudy') && (
        <div className="absolute top-[-100px] right-[-50px] w-[550px] h-[550px] bg-amber-400/20 rounded-full blur-[120px] animate-pulse-glow pointer-events-none" />
      )}

      {/* Radiant aurora / cosmic glow at night */}
      {!isDay && (
        <>
          <div className="absolute top-[-80px] left-[15%] w-[600px] h-[400px] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-[-100px] right-[10%] w-[500px] h-[500px] bg-purple-900/15 rounded-full blur-[150px] pointer-events-none" />
        </>
      )}

      {/* Real-time HTML5 Canvas particle simulation */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
