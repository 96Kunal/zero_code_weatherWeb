import React from 'react';
import { SunMedium, ShieldAlert, ShieldCheck } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';

interface Props {
  uvIndex: number;
}

export const UVIndexGauge: React.FC<Props> = ({ uvIndex }) => {
  const getUVInfo = (val: number) => {
    if (val >= 11) {
      return {
        level: 'Extreme',
        color: '#dc2626',
        textColor: 'text-red-500',
        advice: 'Avoid sun exposure around midday. Sunscreen & hat mandatory.',
        percent: 100,
      };
    }
    if (val >= 8) {
      return {
        level: 'Very High',
        color: '#ea580c',
        textColor: 'text-orange-500',
        advice: 'Extra protection required. Avoid sun exposure between 10am - 4pm.',
        percent: 85,
      };
    }
    if (val >= 6) {
      return {
        level: 'High',
        color: '#eab308',
        textColor: 'text-yellow-500',
        advice: 'Protection needed. Wear sunglasses, SPF 30+ sunscreen, and a hat.',
        percent: 65,
      };
    }
    if (val >= 3) {
      return {
        level: 'Moderate',
        color: '#38bdf8',
        textColor: 'text-sky-400',
        advice: 'Take precautions during peak afternoon hours if outside.',
        percent: 45,
      };
    }
    return {
      level: 'Low',
      color: '#10b981',
      textColor: 'text-emerald-400',
      advice: 'Minimal risk of harm from unprotected sun exposure.',
      percent: 20,
    };
  };

  const info = getUVInfo(uvIndex);

  // SVG Gauge calculations
  const radius = 60;
  const circumference = Math.PI * radius; // Half circle arc
  const strokeDashoffset = circumference - (info.percent / 100) * circumference;

  return (
    <GlassCard glow="subtle" className="p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SunMedium className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            UV Index
          </span>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/5 ${info.textColor}`}>
          {info.level}
        </span>
      </div>

      {/* Interactive SVG Gauge */}
      <div className="relative flex flex-col items-center justify-center my-3">
        <svg className="w-40 h-24 overflow-visible" viewBox="0 0 160 90">
          {/* Background arc */}
          <path
            d="M 20 80 A 60 60 0 0 1 140 80"
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Active Colored Arc */}
          <path
            d="M 20 80 A 60 60 0 0 1 140 80"
            fill="none"
            stroke={info.color}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Value in center of arc */}
        <div className="absolute bottom-1 flex flex-col items-center">
          <span className="text-3xl font-extrabold text-white tracking-tight">{uvIndex}</span>
          <span className="text-[11px] text-slate-400 -mt-0.5">out of 12</span>
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs text-slate-300 bg-white/5 p-3 rounded-xl border border-white/5 mt-1">
        {uvIndex >= 6 ? (
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        )}
        <p className="line-clamp-2 leading-relaxed">{info.advice}</p>
      </div>
    </GlassCard>
  );
};
