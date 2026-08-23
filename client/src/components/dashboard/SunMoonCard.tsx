import React from 'react';
import { Sunrise, Sunset, Clock, Sun, Moon } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';

interface Props {
  sunrise: string;
  sunset: string;
  daylightDuration: number;
}

export const SunMoonCard: React.FC<Props> = ({ sunrise, sunset, daylightDuration }) => {
  const formatTime = (isoString?: string) => {
    if (!isoString) return '--:--';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '--:--';
    }
  };

  const daylightHours = Math.floor(daylightDuration / 3600);
  const daylightMinutes = Math.floor((daylightDuration % 3600) / 60);

  // Compute sun progress across the day
  let progress = 50;
  let isSunUp = true;
  if (sunrise && sunset) {
    const now = new Date().getTime();
    const rise = new Date(sunrise).getTime();
    const set = new Date(sunset).getTime();

    if (now >= rise && now <= set) {
      progress = ((now - rise) / (set - rise)) * 100;
      isSunUp = true;
    } else {
      isSunUp = false;
      progress = 100;
    }
  }

  return (
    <GlassCard glow="subtle" className="p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sunrise className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Sun & Celestial Cycle
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-indigo-300 font-medium bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
          <Clock className="w-3 h-3" />
          <span>{daylightHours}h {daylightMinutes}m daylight</span>
        </div>
      </div>

      {/* Celestial Sun Arc */}
      <div className="relative flex flex-col items-center justify-center my-3">
        <svg className="w-48 h-20 overflow-visible" viewBox="0 0 200 80">
          {/* Horizon Line */}
          <line x1="10" y1="75" x2="190" y2="75" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="2" strokeDasharray="4 4" />
          
          {/* Sun path curve */}
          <path
            d="M 20 75 Q 100 0 180 75"
            fill="none"
            stroke="rgba(245, 158, 11, 0.3)"
            strokeWidth="3"
            strokeDasharray="4 4"
          />

          {/* Current Sun Icon position on quadratic bezier */}
          {isSunUp && (
            <g
              transform={`translate(${
                20 + (progress / 100) * 160
              }, ${
                75 - 4 * (progress / 100) * (1 - progress / 100) * 75
              })`}
            >
              <circle r="9" fill="#f59e0b" className="animate-pulse" />
              <circle r="14" fill="rgba(245, 158, 11, 0.3)" />
            </g>
          )}
        </svg>
      </div>

      {/* Sunrise & Sunset Times */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5">
          <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
            <Sunrise className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Sunrise</span>
            <span className="text-sm font-bold text-white">{formatTime(sunrise)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5">
          <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400">
            <Sunset className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Sunset</span>
            <span className="text-sm font-bold text-white">{formatTime(sunset)}</span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
