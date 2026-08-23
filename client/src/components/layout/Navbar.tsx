import React from 'react';
import {
  Search,
  MapPin,
  RefreshCw,
  Bookmark,
  Scale,
  Map as MapIcon,
  User,
  LogOut,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { useGeolocation } from '../../hooks/useGeolocation';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenFavorites: () => void;
  onOpenCompare: () => void;
  onOpenMap: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenShare: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onOpenFavorites,
  onOpenCompare,
  onOpenMap,
  onOpenAuth,
  onOpenProfile,
  onOpenShare,
}) => {
  const { weatherData, isLoading, refreshWeather, fetchWeatherByCoords } = useWeather();
  const { tempUnit, toggleTempUnit } = useSettings();
  const { isAuthenticated, user, favorites } = useAuth();
  const { getLocation, loading: geoLoading } = useGeolocation();

  const handleGeolocation = async () => {
    try {
      const coords = await getLocation();
      await fetchWeatherByCoords(coords.latitude, coords.longitude);
    } catch (err) {
      console.warn('Geolocation error:', err);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-8 py-3.5 backdrop-blur-xl bg-slate-950/70 border-b border-white/10 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Brand Logo & Current City badge */}
        <div className="flex items-center gap-3 md:gap-5">
          <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-sky-500 to-amber-400 p-[1px] shadow-glow-primary group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-indigo-400 group-hover:text-amber-300 transition-colors" />
              </div>
            </div>
            <div>
              <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-indigo-200">
                Weather<span className="text-sky-400">Sphere</span>
              </span>
              <span className="hidden lg:block text-[10px] uppercase font-semibold tracking-widest text-indigo-300/70 -mt-1">
                Atmospheric Intelligence
              </span>
            </div>
          </div>

          {/* Quick city chip */}
          {weatherData && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-medium truncate max-w-[140px]">{weatherData.location.name}</span>
              {weatherData.location.country && (
                <span className="text-slate-500">· {weatherData.location.country}</span>
              )}
            </div>
          )}
        </div>

        {/* Center: Search Bar Trigger */}
        <button
          onClick={onOpenSearch}
          className="flex-1 max-w-md mx-2 sm:mx-4 flex items-center justify-between px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-white/10 hover:border-indigo-500/40 text-slate-400 hover:text-slate-200 transition-all duration-200 shadow-inner group"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            <span className="truncate">Search any city, airport or coordinate...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-800 rounded border border-white/10">
            <span>⌘</span>K
          </kbd>
        </button>

        {/* Right: Actions and Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Geolocation Button */}
          <button
            onClick={handleGeolocation}
            disabled={geoLoading}
            title="Use current device location"
            className="p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors relative"
          >
            <MapPin className={`w-4 h-4 ${geoLoading ? 'animate-bounce text-sky-400' : ''}`} />
          </button>

          {/* Refresh Button */}
          <button
            onClick={refreshWeather}
            disabled={isLoading}
            title="Refresh live weather"
            className="p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {/* Unit Toggle Button */}
          <button
            onClick={toggleTempUnit}
            title={`Switch to ${tempUnit === 'celsius' ? 'Fahrenheit' : 'Celsius'}`}
            className="px-2.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 font-bold text-xs transition-colors"
          >
            °{tempUnit === 'celsius' ? 'C' : 'F'}
          </button>

          {/* Compare cities trigger */}
          <button
            onClick={onOpenCompare}
            title="Compare weather across cities"
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <Scale className="w-4 h-4 text-purple-400" />
            <span>Compare</span>
          </button>

          {/* Interactive Map Radar trigger */}
          <button
            onClick={onOpenMap}
            title="Open Interactive Weather Map"
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <MapIcon className="w-4 h-4 text-emerald-400" />
            <span>Map</span>
          </button>

          {/* Share Card Trigger */}
          <button
            onClick={onOpenShare}
            title="Share Weather Card"
            className="hidden lg:flex p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
          >
            <Share2 className="w-4 h-4 text-pink-400" />
          </button>

          {/* Favorites Drawer Toggle */}
          <button
            onClick={onOpenFavorites}
            title="Saved Favorite Locations"
            className="p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors relative"
          >
            <Bookmark className="w-4 h-4 text-amber-400" />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-[10px] font-bold text-slate-950 flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </button>

          {/* User Profile / Auth Button */}
          {isAuthenticated ? (
            <button
              onClick={onOpenProfile}
              title={`Logged in as ${user?.name}`}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-xs font-medium text-white hover:border-indigo-400 transition-colors"
            >
              <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                {user?.name.charAt(0)}
              </div>
              <span className="hidden sm:inline truncate max-w-[90px]">{user?.name}</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-glow-primary transition-all duration-200 hover:scale-[1.02]"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
