import React from 'react';
import { Droplets, Wind, Gauge, Eye, Thermometer, CloudRain } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';

export const WeatherMetricsGrid: React.FC = () => {
  const { weatherData } = useWeather();
  const { formatSpeed, formatPressure, formatTemp } = useSettings();

  if (!weatherData) return null;

  const { current } = weatherData;

  const getHumidityStatus = (val: number) => {
    if (val < 30) return { label: 'Dry', color: 'text-amber-400' };
    if (val <= 60) return { label: 'Comfortable', color: 'text-emerald-400' };
    if (val <= 80) return { label: 'Humid', color: 'text-sky-400' };
    return { label: 'Very Humid', color: 'text-indigo-400' };
  };

  const getVisibilityStatus = (km: number) => {
    if (km >= 10) return { label: 'Excellent', color: 'text-emerald-400' };
    if (km >= 5) return { label: 'Good', color: 'text-sky-400' };
    if (km >= 2) return { label: 'Moderate', color: 'text-amber-400' };
    return { label: 'Poor / Foggy', color: 'text-red-400' };
  };

  const humidityInfo = getHumidityStatus(current.humidity);
  const visibilityInfo = getVisibilityStatus(current.visibility);

  const metrics = [
    {
      id: 'humidity',
      label: 'Humidity',
      value: `${current.humidity}%`,
      subtitle: humidityInfo.label,
      subtitleColor: humidityInfo.color,
      icon: Droplets,
      iconColor: 'text-sky-400',
      bgGlow: 'bg-sky-500/10',
    },
    {
      id: 'wind',
      label: 'Wind Speed',
      value: formatSpeed(current.windSpeed),
      subtitle: `Gusts up to ${formatSpeed(current.windGusts)}`,
      subtitleColor: 'text-slate-400',
      icon: Wind,
      iconColor: 'text-cyan-400',
      bgGlow: 'bg-cyan-500/10',
    },
    {
      id: 'pressure',
      label: 'Pressure',
      value: formatPressure(current.pressure),
      subtitle: current.pressure > 1013 ? 'High pressure' : 'Low pressure',
      subtitleColor: 'text-slate-400',
      icon: Gauge,
      iconColor: 'text-purple-400',
      bgGlow: 'bg-purple-500/10',
    },
    {
      id: 'visibility',
      label: 'Visibility',
      value: `${current.visibility} km`,
      subtitle: visibilityInfo.label,
      subtitleColor: visibilityInfo.color,
      icon: Eye,
      iconColor: 'text-emerald-400',
      bgGlow: 'bg-emerald-500/10',
    },
    {
      id: 'dew_point',
      label: 'Dew Point',
      value: formatTemp(current.dewPoint),
      subtitle: 'Moisture saturation',
      subtitleColor: 'text-slate-400',
      icon: Thermometer,
      iconColor: 'text-amber-400',
      bgGlow: 'bg-amber-500/10',
    },
    {
      id: 'precipitation',
      label: 'Precipitation',
      value: `${current.precipitation.toFixed(1)} mm`,
      subtitle: current.rain > 0 ? 'Active rain' : 'No accumulation',
      subtitleColor: current.precipitation > 0 ? 'text-sky-400' : 'text-slate-400',
      icon: CloudRain,
      iconColor: 'text-indigo-400',
      bgGlow: 'bg-indigo-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      {metrics.map((m) => {
        const Icon = m.icon;
        return (
          <GlassCard
            key={m.id}
            glow="subtle"
            className="p-4 sm:p-5 flex flex-col justify-between group hover:border-indigo-500/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {m.label}
              </span>
              <div className={`p-2 rounded-xl ${m.bgGlow} ${m.iconColor}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <div className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {m.value}
              </div>
              <p className={`text-[11px] sm:text-xs font-medium mt-1 ${m.subtitleColor}`}>
                {m.subtitle}
              </p>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
};
