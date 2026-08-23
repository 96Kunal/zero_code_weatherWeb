import React, { useState } from 'react';
import { Calendar, Droplets, ArrowUp, ArrowDown, ChevronRight, Wind, Sun } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { WeatherIcon } from '../common/WeatherIcon';
import { DailyForecastItem } from '../../types/weather';
import { useSettings } from '../../context/SettingsContext';

interface Props {
  daily: DailyForecastItem[];
}

export const DailyForecastList: React.FC<Props> = ({ daily }) => {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const { formatTemp, formatSpeed } = useSettings();

  // Find min and max across all days for normalized progress bars
  const globalMin = Math.min(...daily.map((d) => d.tempMin));
  const globalMax = Math.max(...daily.map((d) => d.tempMax));
  const globalRange = Math.max(1, globalMax - globalMin);

  const getDayName = (dateStr: string, idx: number) => {
    if (idx === 0) return 'Today';
    if (idx === 1) return 'Tomorrow';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString([], { weekday: 'short' });
    } catch {
      return dateStr;
    }
  };

  const getFullDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <GlassCard glow="subtle" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg font-bold text-white tracking-tight">14-Day Extended Outlook</h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">Daily temperature ranges</span>
      </div>

      <div className="space-y-2.5">
        {daily.map((day, idx) => {
          const isExpanded = expandedDate === day.date;

          // Bar positioning
          const leftPercent = ((day.tempMin - globalMin) / globalRange) * 100;
          const barWidthPercent = Math.max(8, ((day.tempMax - day.tempMin) / globalRange) * 100);

          return (
            <div
              key={day.date}
              className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                idx === 0
                  ? 'bg-indigo-500/10 border-indigo-500/30'
                  : 'bg-white/5 hover:bg-white/10 border-white/5'
              }`}
            >
              <div
                onClick={() => setExpandedDate(isExpanded ? null : day.date)}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-2 sm:gap-4 cursor-pointer"
              >
                {/* Day name & date */}
                <div className="w-24 sm:w-28 shrink-0">
                  <div className="text-xs sm:text-sm font-bold text-white">
                    {getDayName(day.date, idx)}
                  </div>
                  <div className="text-[11px] text-slate-400">{getFullDate(day.date)}</div>
                </div>

                {/* Weather Icon & Condition */}
                <div className="flex items-center gap-2.5 w-32 sm:w-44 shrink-0">
                  <WeatherIcon condition={day.condition} className="w-6 h-6 sm:w-7 sm:h-7" size={26} />
                  <span className="text-xs font-medium text-slate-200 truncate hidden sm:inline">
                    {day.condition.label}
                  </span>
                </div>

                {/* Rain probability */}
                <div className="flex items-center gap-1 w-16 text-xs text-sky-400 font-semibold shrink-0">
                  {day.precipitationProbabilityMax > 0 ? (
                    <>
                      <Droplets className="w-3 h-3" />
                      <span>{day.precipitationProbabilityMax}%</span>
                    </>
                  ) : (
                    <span className="text-slate-500 text-[11px]">0%</span>
                  )}
                </div>

                {/* Temperature Range Bar */}
                <div className="flex-1 hidden md:flex items-center gap-2 max-w-xs mx-3">
                  <span className="text-xs text-sky-400 font-bold w-9 text-right">
                    {formatTemp(day.tempMin)}
                  </span>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                      style={{
                        left: `${leftPercent}%`,
                        width: `${barWidthPercent}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-rose-400 font-bold w-9">
                    {formatTemp(day.tempMax)}
                  </span>
                </div>

                {/* Mobile temperature view */}
                <div className="flex md:hidden items-center gap-2 text-xs font-bold shrink-0">
                  <span className="text-sky-400">{formatTemp(day.tempMin)}</span>
                  <span className="text-slate-500">/</span>
                  <span className="text-rose-400">{formatTemp(day.tempMax)}</span>
                </div>

                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform duration-300 shrink-0 ${
                    isExpanded ? 'rotate-90 text-indigo-400' : ''
                  }`}
                />
              </div>

              {/* Expanded details accordion */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-white/5 bg-slate-950/40 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-slate-400 text-[11px] block">Max Wind</span>
                    <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                      <Wind className="w-3.5 h-3.5 text-cyan-400" />
                      {formatSpeed(day.windSpeedMax)}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-slate-400 text-[11px] block">Max UV Index</span>
                    <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      {day.uvIndexMax}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-slate-400 text-[11px] block">Precipitation Sum</span>
                    <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                      <Droplets className="w-3.5 h-3.5 text-sky-400" />
                      {day.precipitationSum.toFixed(1)} mm
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-slate-400 text-[11px] block">Feels Like Max</span>
                    <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                      <ArrowUp className="w-3.5 h-3.5 text-rose-400" />
                      {formatTemp(day.apparentTempMax)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};
