import React, { useRef } from 'react';
import { Clock, Droplets, ChevronLeft, ChevronRight, Wind } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { WeatherIcon } from '../common/WeatherIcon';
import { HourlyForecastItem } from '../../types/weather';
import { useSettings } from '../../context/SettingsContext';

interface Props {
  hourly: HourlyForecastItem[];
}

export const HourlyForecastSlider: React.FC<Props> = ({ hourly }) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const { formatTemp, formatSpeed } = useSettings();

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const formatHour = (timeStr: string, index: number) => {
    if (index === 0) return 'Now';
    try {
      const date = new Date(timeStr);
      return date.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    } catch {
      return timeStr;
    }
  };

  const formatDate = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      return date.toLocaleDateString([], { weekday: 'short', month: 'numeric', day: 'numeric' });
    } catch {
      return '';
    }
  };

  return (
    <GlassCard glow="subtle" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-sky-400" />
          <h3 className="text-lg font-bold text-white tracking-tight">Hourly Forecast</h3>
          <span className="text-xs text-slate-400 font-medium ml-1">Next 48 hours</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            title="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            title="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrolling Card Track */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {hourly.map((item, idx) => {
          const isNow = idx === 0;

          return (
            <div
              key={item.time}
              className={`shrink-0 w-28 sm:w-32 p-3.5 rounded-2xl flex flex-col items-center justify-between gap-2.5 transition-all duration-300 hover:scale-105 border ${
                isNow
                  ? 'bg-gradient-to-b from-indigo-600/30 to-purple-600/20 border-indigo-500/40 shadow-glow-primary'
                  : 'bg-white/5 hover:bg-white/10 border-white/10'
              }`}
            >
              <div className="text-center">
                <span className={`text-xs font-bold block ${isNow ? 'text-indigo-300' : 'text-slate-200'}`}>
                  {formatHour(item.time, idx)}
                </span>
                <span className="text-[10px] text-slate-400 block">{formatDate(item.time)}</span>
              </div>

              <div className="my-1">
                <WeatherIcon condition={item.condition} className="w-8 h-8 sm:w-9 sm:h-9" size={32} />
              </div>

              <div className="text-base sm:text-lg font-extrabold text-white">
                {formatTemp(item.temperature)}
              </div>

              {/* Rain Probability Pill */}
              <div
                className={`w-full flex items-center justify-center gap-1 py-1 px-2 rounded-lg text-[10px] font-semibold ${
                  item.precipitationProbability > 30
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'bg-white/5 text-slate-400'
                }`}
              >
                <Droplets className="w-2.5 h-2.5 text-sky-400" />
                <span>{item.precipitationProbability}%</span>
              </div>

              {/* Wind Indicator */}
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Wind className="w-2.5 h-2.5 text-cyan-400" />
                <span>{formatSpeed(item.windSpeed)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};
