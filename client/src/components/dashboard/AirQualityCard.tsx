import React from 'react';
import { Activity, Wind, Info } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { AirQuality } from '../../types/weather';

interface Props {
  airQuality: AirQuality;
}

export const AirQualityCard: React.FC<Props> = ({ airQuality }) => {
  const pollutants = [
    { label: 'PM2.5', value: `${airQuality.pm25} µg/m³`, desc: 'Fine inhalable particles' },
    { label: 'PM10', value: `${airQuality.pm10} µg/m³`, desc: 'Coarse dust particles' },
    { label: 'Ozone (O₃)', value: `${airQuality.ozone} µg/m³`, desc: 'Ground-level ozone' },
    { label: 'NO₂', value: `${airQuality.nitrogenDioxide} µg/m³`, desc: 'Nitrogen dioxide' },
  ];

  return (
    <GlassCard glow="subtle" className="p-5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Air Quality Index
          </span>
        </div>
        <div
          className="px-2.5 py-0.5 rounded-full text-xs font-bold"
          style={{ backgroundColor: `${airQuality.color}25`, color: airQuality.color }}
        >
          {airQuality.status}
        </div>
      </div>

      {/* Main Score & Bar */}
      <div className="my-3">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{airQuality.usAqi}</span>
            <span className="text-xs text-slate-400 font-medium">US AQI</span>
          </div>
          <span className="text-xs text-slate-400">EU AQI: {airQuality.europeanAqi}</span>
        </div>

        {/* Multi-tier colored AQI bar */}
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-2 relative">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${Math.min(100, (airQuality.usAqi / 300) * 100)}%`,
              backgroundColor: airQuality.color,
            }}
          />
        </div>
      </div>

      {/* Pollutant Grid */}
      <div className="grid grid-cols-2 gap-2 my-2">
        {pollutants.map((p) => (
          <div key={p.label} className="p-2 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[11px] text-slate-400 font-medium block">{p.label}</span>
            <span className="text-xs font-bold text-slate-100">{p.value}</span>
          </div>
        ))}
      </div>

      {/* Description Advisory */}
      <div className="flex items-start gap-2 p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-300">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="line-clamp-2 leading-relaxed">{airQuality.description}</p>
      </div>
    </GlassCard>
  );
};
