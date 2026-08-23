import React from 'react';
import { Compass, Navigation } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { useSettings } from '../../context/SettingsContext';

interface Props {
  windSpeed: number;
  windDirection: number;
  windGusts: number;
}

export const WindCompassCard: React.FC<Props> = ({ windSpeed, windDirection, windGusts }) => {
  const { formatSpeed } = useSettings();

  const getCardinal = (angle: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(angle / 22.5) % 16;
    return directions[index];
  };

  const cardinal = getCardinal(windDirection);

  return (
    <GlassCard glow="subtle" className="p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Wind & Dynamics
          </span>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
          {cardinal} ({windDirection}°)
        </span>
      </div>

      {/* Interactive Compass Dial */}
      <div className="relative flex items-center justify-center my-3">
        <div className="w-28 h-28 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center relative shadow-inner">
          {/* Compass Cardinals */}
          <span className="absolute top-1 text-[10px] font-bold text-slate-400">N</span>
          <span className="absolute bottom-1 text-[10px] font-bold text-slate-400">S</span>
          <span className="absolute left-1.5 text-[10px] font-bold text-slate-400">W</span>
          <span className="absolute right-1.5 text-[10px] font-bold text-slate-400">E</span>

          {/* Rotating Compass Needle */}
          <div
            className="w-full h-full flex items-center justify-center transition-transform duration-700 ease-out"
            style={{ transform: `rotate(${windDirection}deg)` }}
          >
            <Navigation className="w-8 h-8 text-sky-400 fill-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]" />
          </div>
        </div>
      </div>

      {/* Speed & Gusts */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-center">
          <span className="text-[11px] text-slate-400 font-medium block">Speed</span>
          <span className="text-sm font-bold text-white">{formatSpeed(windSpeed)}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-center">
          <span className="text-[11px] text-slate-400 font-medium block">Max Gusts</span>
          <span className="text-sm font-bold text-white">{formatSpeed(windGusts)}</span>
        </div>
      </div>
    </GlassCard>
  );
};
