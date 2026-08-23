import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Clock, Bookmark, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { SearchLocationResult } from '../../types/weather';
import { useWeather } from '../../context/WeatherContext';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchLocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const debouncedQuery = useDebounce(query, 300);
  const { fetchWeatherByCoords, recentSearches, removeRecentSearch, clearRecentSearches } = useWeather();
  const { favorites } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(-1);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  // Perform geocoding search
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      setIsSearching(true);
      api
        .get('/weather/search', { params: { q: debouncedQuery.trim() } })
        .then((res) => {
          if (res.data.success) {
            setResults(res.data.results || []);
          }
        })
        .catch((err) => {
          console.error('Search error:', err);
          setResults([]);
        })
        .finally(() => {
          setIsSearching(false);
        });
    } else {
      setResults([]);
    }
  }, [debouncedQuery]);

  const handleSelectLocation = async (item: SearchLocationResult) => {
    onClose();
    await fetchWeatherByCoords(item.latitude, item.longitude, item.name, item.country, item.admin1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelectLocation(results[selectedIndex]);
      } else if (results.length > 0) {
        handleSelectLocation(results[0]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-2xl bg-slate-900/90 border border-white/20 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center gap-3">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search by city name, country, or location..."
            className="w-full bg-transparent text-white placeholder-slate-400 text-base sm:text-lg font-medium focus:outline-none"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex px-2 py-0.5 text-xs text-slate-400 bg-white/5 rounded border border-white/10 font-semibold">
              ESC
            </kbd>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Live Search Results */}
          {isSearching ? (
            <div className="py-8 flex items-center justify-center gap-3 text-slate-400 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
              <span>Scanning global weather stations...</span>
            </div>
          ) : results.length > 0 ? (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 px-2">
                Matching Locations ({results.length})
              </div>
              <div className="space-y-1">
                {results.map((item, idx) => (
                  <button
                    key={`${item.id}-${idx}`}
                    onClick={() => handleSelectLocation(item)}
                    className={`w-full p-3 rounded-2xl flex items-center justify-between transition-colors text-left ${
                      selectedIndex === idx
                        ? 'bg-indigo-600/30 border border-indigo-500/50 text-white'
                        : 'hover:bg-white/5 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-white/5 text-indigo-400">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-sm sm:text-base text-white">{item.name}</div>
                        <div className="text-xs text-slate-400">
                          {[item.admin1, item.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : query.trim().length >= 2 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              No matching meteorological stations found for "{query}".
            </div>
          ) : null}

          {/* Favorites in Search */}
          {favorites.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 px-2 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                <span>Saved Favorites</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {favorites.map((fav) => (
                  <button
                    key={fav.id}
                    onClick={() =>
                      handleSelectLocation({
                        id: Date.now(),
                        name: fav.cityName,
                        country: fav.country || undefined,
                        latitude: fav.latitude,
                        longitude: fav.longitude,
                        timezone: 'auto',
                      })
                    }
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-left transition-colors flex items-center justify-between"
                  >
                    <span className="text-xs font-bold text-white truncate">{fav.cityName}</span>
                    <span className="text-[10px] text-slate-400 ml-1">{fav.country}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5 px-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Recent Searches</span>
                </div>
                <button
                  onClick={clearRecentSearches}
                  className="text-[11px] text-slate-400 hover:text-slate-200"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 text-xs text-slate-200 transition-colors"
                  >
                    <button
                      onClick={() => handleSelectLocation(item)}
                      className="font-medium hover:text-indigo-300"
                    >
                      {item.name}
                      {item.country && <span className="text-slate-400 ml-1">({item.country})</span>}
                    </button>
                    <button
                      onClick={() => removeRecentSearch(item.id)}
                      className="text-slate-500 hover:text-rose-400 p-0.5 rounded"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
