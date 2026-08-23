import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, Droplets, Wind, Thermometer } from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { HourlyForecastItem } from '../../types/weather';
import { useSettings } from '../../context/SettingsContext';

interface Props {
  hourly: HourlyForecastItem[];
}

export const WeatherChartSection: React.FC<Props> = ({ hourly }) => {
  const [activeTab, setActiveTab] = useState<'temp' | 'precip' | 'wind'>('temp');
  const { formatTempRaw, tempUnit, formatSpeed } = useSettings();

  // Prepare next 24 data points for clean rendering
  const chartData = hourly.slice(0, 24).map((h) => {
    const date = new Date(h.time);
    const hourLabel = date.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    return {
      time: hourLabel,
      temp: formatTempRaw(h.temperature),
      feelsLike: formatTempRaw(h.apparentTemperature),
      precipProb: h.precipitationProbability,
      precipMm: h.precipitation,
      windSpeed: h.windSpeed,
      humidity: h.humidity,
      condition: h.condition.label,
    };
  });

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 rounded-xl bg-slate-900/95 border border-white/20 shadow-xl backdrop-blur-md text-xs">
          <p className="font-bold text-white mb-1.5">{label} · <span className="text-indigo-300 font-normal">{data.condition}</span></p>
          {activeTab === 'temp' && (
            <div className="space-y-1">
              <p className="text-amber-400 font-semibold">
                Temperature: {data.temp}°{tempUnit === 'celsius' ? 'C' : 'F'}
              </p>
              <p className="text-slate-400">
                Feels like: {data.feelsLike}°{tempUnit === 'celsius' ? 'C' : 'F'}
              </p>
            </div>
          )}
          {activeTab === 'precip' && (
            <div className="space-y-1">
              <p className="text-sky-400 font-semibold">Rain Probability: {data.precipProb}%</p>
              <p className="text-slate-400">Precipitation: {data.precipMm} mm</p>
            </div>
          )}
          {activeTab === 'wind' && (
            <div className="space-y-1">
              <p className="text-cyan-400 font-semibold">Wind: {formatSpeed(data.windSpeed)}</p>
              <p className="text-emerald-400">Humidity: {data.humidity}%</p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <GlassCard glow="subtle" className="p-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg font-bold text-white tracking-tight">Atmospheric Analytics</h3>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('temp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'temp'
                ? 'bg-indigo-600 text-white shadow-glow-primary'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temperature</span>
          </button>

          <button
            onClick={() => setActiveTab('precip')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'precip'
                ? 'bg-sky-600 text-white shadow-glow-rain'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Precipitation</span>
          </button>

          <button
            onClick={() => setActiveTab('wind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'wind'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind & Humidity</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'temp' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} unit={`°`} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#f59e0b"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
            </AreaChart>
          ) : activeTab === 'precip' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} unit="%" domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="precipProb" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="windSpeed"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#windGradient)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};
