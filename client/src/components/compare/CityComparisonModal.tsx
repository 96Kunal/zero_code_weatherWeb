import React, { useState } from 'react';
import { Scale, X, Plus, Trash2, ArrowRight, Loader2, Trophy } from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';
import { WeatherIcon } from '../common/WeatherIcon';
import api from '../../services/api';
import { FullWeatherData } from '../../types/weather';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CityComparisonModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { weatherData, fetchWeatherByCoords } = useWeather();
  const { formatTemp, formatSpeed } = useSettings();

  const [cities, setCities] = useState<FullWeatherData[]>([]);
  const [newCityInput, setNewCityInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize with current city if available and empty
  React.useEffect(() => {
    if (isOpen && cities.length === 0 && weatherData) {
      setCities([weatherData]);
    }
  }, [isOpen, weatherData]);

  if (!isOpen) return null;

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityInput.trim() || cities.length >= 4) return;

    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/weather', { params: { city: newCityInput.trim() } });
      if (res.data.success) {
        const newWeather: FullWeatherData = res.data.data;
        // Avoid duplicate
        if (!cities.some((c) => c.location.name.toLowerCase() === newWeather.location.name.toLowerCase())) {
          setCities((prev) => [...prev, newWeather]);
        }
        setNewCityInput('');
      } else {
        setError(`City "${newCityInput}" could not be found.`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch city.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCity = (index: number) => {
    setCities((prev) => prev.filter((_, i) => i !== index));
  };

  const handleJumpToCity = (w: FullWeatherData) => {
    onClose();
    fetchWeatherByCoords(w.location.latitude, w.location.longitude, w.location.name, w.location.country, w.location.admin1);
  };

  // Find max temperature
  const maxTempCity = cities.length > 0 ? [...cities].sort((a, b) => b.current.temperature - a.current.temperature)[0] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-5xl max-h-[90vh] bg-slate-900/95 border border-white/20 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Meteorological Comparison</h2>
              <p className="text-xs text-slate-400">
                Compare multi-city conditions, temperature dynamics, and air metrics side-by-side
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* City Input Toolbar */}
        <div className="p-4 sm:px-6 bg-slate-950/50 border-b border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <form onSubmit={handleAddCity} className="w-full sm:w-auto flex-1 max-w-md flex items-center gap-2">
            <input
              type="text"
              value={newCityInput}
              onChange={(e) => setNewCityInput(e.target.value)}
              placeholder="Add another city to compare (e.g. Paris, Tokyo)..."
              disabled={cities.length >= 4 || loading}
              className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={cities.length >= 4 || loading || !newCityInput.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-glow-primary transition-colors"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>Add City</span>
            </button>
          </form>

          {error && <span className="text-xs text-rose-400 font-semibold">{error}</span>}

          <span className="text-xs text-slate-400">
            {cities.length}/4 cities compared
          </span>
        </div>

        {/* Comparison Matrix Grid */}
        <div className="flex-1 overflow-x-auto p-4 sm:p-6">
          {cities.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              No cities added yet. Search and add a city above to start comparing.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {cities.map((cityWeather, idx) => {
                const isWarmest = maxTempCity?.location.name === cityWeather.location.name && cities.length > 1;

                return (
                  <div
                    key={cityWeather.location.name + idx}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between relative group hover:border-indigo-500/40 transition-all"
                  >
                    {/* Remove button */}
                    <button
                      onClick={() => handleRemoveCity(idx)}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Remove from comparison"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Top City Info */}
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                        <span>{cityWeather.location.country || 'Station'}</span>
                        {isWarmest && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                            <Trophy className="w-2.5 h-2.5" /> Warmest
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-white truncate pr-6">
                        {cityWeather.location.name}
                      </h3>

                      {/* Temp & Icon */}
                      <div className="my-4 flex items-center justify-between">
                        <div>
                          <div className="text-3xl sm:text-4xl font-extrabold text-white">
                            {formatTemp(cityWeather.current.temperature)}
                          </div>
                          <div className="text-xs text-slate-400">
                            Feels {formatTemp(cityWeather.current.apparentTemperature)}
                          </div>
                        </div>

                        <WeatherIcon condition={cityWeather.current.condition} className="w-12 h-12" size={42} />
                      </div>

                      <div className="text-xs font-semibold text-slate-200 mb-4 px-2.5 py-1 rounded-lg bg-white/5 inline-block">
                        {cityWeather.current.condition.label}
                      </div>

                      {/* Metric Comparison Rows */}
                      <div className="space-y-2 text-xs border-t border-white/10 pt-3">
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-400">Humidity:</span>
                          <span className="font-bold text-white">{cityWeather.current.humidity}%</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-400">Wind:</span>
                          <span className="font-bold text-cyan-400">
                            {formatSpeed(cityWeather.current.windSpeed)}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-400">Air Quality:</span>
                          <span
                            className="font-bold px-1.5 py-0.5 rounded text-[10px]"
                            style={{
                              backgroundColor: `${cityWeather.airQuality.color}25`,
                              color: cityWeather.airQuality.color,
                            }}
                          >
                            AQI {cityWeather.airQuality.usAqi} ({cityWeather.airQuality.status})
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-400">UV Index:</span>
                          <span className="font-bold text-amber-400">{cityWeather.current.uvIndex} / 12</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-slate-400">Precip Chance:</span>
                          <span className="font-bold text-sky-400">
                            {cityWeather.daily[0]?.precipitationProbabilityMax || 0}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Switch to this city button */}
                    <button
                      onClick={() => handleJumpToCity(cityWeather)}
                      className="w-full mt-4 py-2 rounded-xl bg-white/5 hover:bg-indigo-600/30 border border-white/10 hover:border-indigo-500/40 text-xs font-bold text-slate-200 hover:text-white transition-all flex items-center justify-center gap-1"
                    >
                      <span>View Full Dashboard</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
