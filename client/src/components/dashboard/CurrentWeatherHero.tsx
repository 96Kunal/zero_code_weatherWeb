import React from 'react';
import { Bookmark, MapPin, ArrowUp, ArrowDown, Droplets, Cloud, Clock } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { WeatherIcon } from '../common/WeatherIcon';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';

export const CurrentWeatherHero: React.FC = () => {
  const { weatherData } = useWeather();
  const { formatTemp } = useSettings();
  const { isFavorite, addFavorite, removeFavorite } = useAuth();

  if (!weatherData) return null;

  const { location, current, daily, lastUpdated } = weatherData;
  const todayDaily = daily[0];

  const isFav = isFavorite(location.name, location.latitude, location.longitude);

  const handleFavoriteToggle = () => {
    if (isFav) {
      removeFavorite(location.name, location.latitude, location.longitude);
    } else {
      addFavorite({
        cityName: location.name,
        country: location.country,
        state: location.admin1,
        latitude: location.latitude,
        longitude: location.longitude,
      });
    }
  };

  const formattedTime = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <GlassCard glow="primary" className="relative p-6 sm:p-8 lg:p-10">
      {/* Background Decorative Ambient Orb */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        {/* Left: Location & Time */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              Live Telemetry
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Clock className="w-3 h-3" />
              {formattedTime} · {formattedDate}
            </span>
          </div>

          <div className="flex items-start gap-3">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white flex items-center gap-3">
                {location.name}
                <button
                  onClick={handleFavoriteToggle}
                  title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                  className={`p-2 rounded-xl transition-all duration-300 ${
                    isFav
                      ? 'text-amber-400 bg-amber-400/20 hover:bg-amber-400/30'
                      : 'text-slate-400 hover:text-amber-400 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`w-5 h-5 ${isFav ? 'fill-amber-400' : ''}`} />
                </button>
              </h1>
              <p className="text-slate-400 text-sm sm:text-base font-medium mt-1">
                {[location.admin1, location.country].filter(Boolean).join(', ') || 'Global Station'}
              </p>
            </div>
          </div>

          {/* Condition Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <div className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm font-medium text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {current.condition.label}
            </div>

            {todayDaily && (
              <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-300 flex items-center gap-2">
                <Droplets className="w-3.5 h-3.5 text-sky-400" />
                {todayDaily.precipitationProbabilityMax}% precip chance
              </div>
            )}

            <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-300 flex items-center gap-2">
              <Cloud className="w-3.5 h-3.5 text-slate-400" />
              {current.cloudCover}% clouds
            </div>
          </div>
        </div>

        {/* Right: Temperature Display & Big Weather Icon */}
        <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-10 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/10">
          <div className="flex flex-col items-start sm:items-end">
            <div className="flex items-baseline tracking-tighter text-6xl sm:text-7xl md:text-8xl font-black bg-clip-text text-transparent bg-gradient-to-br from-white via-slate-100 to-slate-400">
              {formatTemp(current.temperature)}
            </div>
            
            <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-400 mt-1 font-medium">
              <span>Feels like <strong className="text-slate-200 font-semibold">{formatTemp(current.apparentTemperature)}</strong></span>
              {todayDaily && (
                <div className="flex items-center gap-2 border-l border-white/15 pl-3">
                  <span className="flex items-center text-emerald-400">
                    <ArrowUp className="w-3 h-3 mr-0.5" />
                    {formatTemp(todayDaily.tempMax)}
                  </span>
                  <span className="flex items-center text-sky-400">
                    <ArrowDown className="w-3 h-3 mr-0.5" />
                    {formatTemp(todayDaily.tempMin)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white/5 border border-white/10 shadow-inner flex items-center justify-center">
            <WeatherIcon condition={current.condition} className="w-16 h-16 sm:w-20 sm:h-20" size={72} />
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
