import React from 'react';
import { Sparkles } from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';

export const QuickCityPills: React.FC = () => {
  const { fetchWeatherByCity, weatherData } = useWeather();

  const cities = [
    { name: 'Tokyo', country: 'Japan', query: 'Tokyo' },
    { name: 'London', country: 'UK', query: 'London' },
    { name: 'New York', country: 'USA', query: 'New York' },
    { name: 'Paris', country: 'France', query: 'Paris' },
    { name: 'Dubai', country: 'UAE', query: 'Dubai' },
    { name: 'Sydney', country: 'Australia', query: 'Sydney' },
    { name: 'Singapore', country: 'Singapore', query: 'Singapore' },
    { name: 'Mumbai', country: 'India', query: 'Mumbai' },
    { name: 'San Francisco', country: 'USA', query: 'San Francisco' },
  ];

  const currentCity = weatherData?.location.name?.toLowerCase();

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
      <div className="flex items-center gap-1.5 text-xs text-indigo-300 font-bold shrink-0 px-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Popular:</span>
      </div>
      {cities.map((city) => {
        const isActive = currentCity === city.name.toLowerCase();
        return (
          <button
            key={city.name}
            onClick={() => fetchWeatherByCity(city.query)}
            className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-all duration-200 border ${
              isActive
                ? 'bg-indigo-600 border-indigo-400 text-white shadow-glow-primary scale-105'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            {city.name}
          </button>
        );
      })}
    </div>
  );
};
