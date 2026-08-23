import React, { useState, useEffect } from 'react';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { DynamicWeatherBackground } from './components/background/DynamicWeatherBackground';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CurrentWeatherHero } from './components/dashboard/CurrentWeatherHero';
import { WeatherMetricsGrid } from './components/dashboard/WeatherMetricsGrid';
import { AirQualityCard } from './components/dashboard/AirQualityCard';
import { UVIndexGauge } from './components/dashboard/UVIndexGauge';
import { SunMoonCard } from './components/dashboard/SunMoonCard';
import { WindCompassCard } from './components/dashboard/WindCompassCard';
import { HourlyForecastSlider } from './components/forecast/HourlyForecastSlider';
import { DailyForecastList } from './components/forecast/DailyForecastList';
import { WeatherChartSection } from './components/forecast/WeatherChartSection';
import { WeatherAlertsBanner } from './components/alerts/WeatherAlertsBanner';
import { QuickCityPills } from './components/search/QuickCityPills';
import { SearchModal } from './components/search/SearchModal';
import { FavoritesDrawer } from './components/favorites/FavoritesDrawer';
import { CityComparisonModal } from './components/compare/CityComparisonModal';
import { InteractiveWeatherMap } from './components/map/InteractiveWeatherMap';
import { ShareWeatherModal } from './components/share/ShareWeatherModal';
import { AuthModal } from './components/auth/AuthModal';
import { UserProfileModal } from './components/auth/UserProfileModal';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

const DashboardContent: React.FC = () => {
  const { weatherData, isLoading, error, refreshWeather } = useWeather();

  // Modal States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Global Keyboard Shortcuts (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Real-Time Particle Canvas & Atmospheric Background */}
      <DynamicWeatherBackground
        condition={weatherData?.current.condition}
        isDay={weatherData?.current.isDay}
      />

      <div>
        {/* Navigation Bar */}
        <Navbar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenFavorites={() => setIsFavoritesOpen(true)}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenMap={() => setIsMapOpen(true)}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenShare={() => setIsShareOpen(true)}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-6">
          {/* Quick Popular Cities Bar */}
          <QuickCityPills />

          {/* Loading Skeleton View */}
          {isLoading && !weatherData ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4 text-slate-300">
              <div className="relative w-16 h-16 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shadow-glow-primary">
                <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-white">Acquiring Atmospheric Telemetry...</h3>
                <p className="text-xs text-slate-400 mt-1">Connecting to Open-Meteo High Resolution Radar</p>
              </div>
            </div>
          ) : error && !weatherData ? (
            /* Error State */
            <div className="py-20 flex flex-col items-center justify-center gap-4 text-center max-w-md mx-auto">
              <div className="p-4 rounded-3xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
                <AlertCircle className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-white">Station Connectivity Error</h3>
              <p className="text-xs text-slate-300">{error}</p>
              <button
                onClick={refreshWeather}
                className="mt-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-glow-primary transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Connection</span>
              </button>
            </div>
          ) : weatherData ? (
            <>
              {/* Severe Weather Alerts (if any) */}
              <WeatherAlertsBanner alerts={weatherData.alerts} />

              {/* 1. Hero Weather Card */}
              <CurrentWeatherHero />

              {/* 2. Primary Atmospheric Metrics (6 Grid) */}
              <WeatherMetricsGrid />

              {/* 3. Secondary Detailed Telemetry Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <AirQualityCard airQuality={weatherData.airQuality} />
                <UVIndexGauge uvIndex={weatherData.current.uvIndex} />
                <SunMoonCard
                  sunrise={weatherData.sunDetails.sunrise}
                  sunset={weatherData.sunDetails.sunset}
                  daylightDuration={weatherData.sunDetails.daylightDuration}
                />
                <WindCompassCard
                  windSpeed={weatherData.current.windSpeed}
                  windDirection={weatherData.current.windDirection}
                  windGusts={weatherData.current.windGusts}
                />
              </div>

              {/* 4. Hourly Forecast Slider */}
              <HourlyForecastSlider hourly={weatherData.hourly} />

              {/* 5. Interactive Analytics Charts (Temperature Curve, Precip Bars, Wind) */}
              <WeatherChartSection hourly={weatherData.hourly} />

              {/* 6. 14-Day Extended Forecast with Temperature Range Bars */}
              <DailyForecastList daily={weatherData.daily} />
            </>
          ) : null}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <FavoritesDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />
      <CityComparisonModal isOpen={isCompareOpen} onClose={() => setIsCompareOpen(false)} />
      <InteractiveWeatherMap isOpen={isMapOpen} onClose={() => setIsMapOpen(false)} />
      <ShareWeatherModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <UserProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <WeatherProvider>
          <DashboardContent />
        </WeatherProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
