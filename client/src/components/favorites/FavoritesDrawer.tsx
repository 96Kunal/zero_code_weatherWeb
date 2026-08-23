import React, { useState, useEffect } from 'react';
import { Bookmark, X, Trash2, MapPin, Plus, Cloud, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';
import api from '../../services/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

interface FavoriteMiniWeather {
  temp: number;
  condition: string;
  weatherCode: number;
}

export const FavoritesDrawer: React.FC<Props> = ({ isOpen, onClose, onOpenSearch }) => {
  const { favorites, removeFavorite, isAuthenticated } = useAuth();
  const { fetchWeatherByCoords } = useWeather();
  const { formatTemp } = useSettings();
  const [miniData, setMiniData] = useState<Record<string, FavoriteMiniWeather>>({});

  useEffect(() => {
    if (isOpen && favorites.length > 0) {
      // Fetch current temperature preview for each favorite
      favorites.forEach((fav) => {
        api
          .get('/weather', {
            params: { lat: fav.latitude, lon: fav.longitude },
          })
          .then((res) => {
            if (res.data.success) {
              const current = res.data.data.current;
              setMiniData((prev) => ({
                ...prev,
                [fav.id]: {
                  temp: current.temperature,
                  condition: current.condition.label,
                  weatherCode: current.weatherCode,
                },
              }));
            }
          })
          .catch(() => {});
      });
    }
  }, [isOpen, favorites]);

  if (!isOpen) return null;

  const handleSelectCity = async (fav: any) => {
    onClose();
    await fetchWeatherByCoords(fav.latitude, fav.longitude, fav.cityName, fav.country || undefined, fav.state || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-md h-full bg-slate-900/95 border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl backdrop-blur-2xl animate-slide-in-right overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <Bookmark className="w-5 h-5 fill-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Favorite Stations</h3>
                <span className="text-xs text-slate-400">
                  {favorites.length} {favorites.length === 1 ? 'location' : 'locations'} saved ·{' '}
                  {isAuthenticated ? 'Cloud Synced' : 'Local Storage'}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Add Button */}
          <button
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="w-full mt-4 p-3 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Search & Add Location</span>
          </button>
        </div>

        {/* Favorites List */}
        <div className="flex-1 overflow-y-auto my-4 space-y-2.5 pr-1">
          {favorites.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Cloud className="w-12 h-12 text-slate-600 mb-3" />
              <p className="font-bold text-white mb-1">No saved locations</p>
              <p className="text-xs leading-relaxed max-w-xs">
                Search for any city and click the bookmark star to pin it here for rapid telemetry.
              </p>
            </div>
          ) : (
            favorites.map((fav) => {
              const live = miniData[fav.id];
              return (
                <div
                  key={fav.id}
                  className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center justify-between group"
                >
                  <div
                    onClick={() => handleSelectCity(fav)}
                    className="flex-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      <span className="font-bold text-sm sm:text-base text-white group-hover:text-sky-300 transition-colors">
                        {fav.cityName}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {[fav.state, fav.country].filter(Boolean).join(', ')}
                    </div>

                    {live && (
                      <div className="text-xs font-semibold text-slate-300 mt-1 flex items-center gap-2">
                        <span className="text-amber-400 font-bold">{formatTemp(live.temp)}</span>
                        <span className="text-slate-500">·</span>
                        <span>{live.condition}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 ml-3">
                    <button
                      onClick={() => handleSelectCity(fav)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                      title="View Weather"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeFavorite(fav.id, fav.latitude, fav.longitude)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Remove Favorite"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-white/10 text-[11px] text-slate-400 text-center">
          {isAuthenticated
            ? 'Your favorites are securely stored and synced to your cloud account.'
            : 'Sign in to sync your favorite stations across all your devices.'}
        </div>
      </div>
    </div>
  );
};
