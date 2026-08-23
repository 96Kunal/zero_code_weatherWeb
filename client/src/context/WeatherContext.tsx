import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { FullWeatherData, SearchLocationResult } from '../types/weather';

interface WeatherContextType {
  weatherData: FullWeatherData | null;
  isLoading: boolean;
  error: string | null;
  recentSearches: SearchLocationResult[];
  comparisonData: FullWeatherData[];
  isComparing: boolean;
  fetchWeatherByCoords: (lat: number, lon: number, name?: string, country?: string, admin1?: string) => Promise<void>;
  fetchWeatherByCity: (city: string) => Promise<void>;
  refreshWeather: () => Promise<void>;
  compareCitiesList: (cities: string[]) => Promise<void>;
  clearComparison: () => void;
  removeRecentSearch: (idOrName: string | number) => void;
  clearRecentSearches: () => void;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [weatherData, setWeatherData] = useState<FullWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [comparisonData, setComparisonData] = useState<FullWeatherData[]>([]);
  const [isComparing, setIsComparing] = useState<boolean>(false);

  const [recentSearches, setRecentSearches] = useState<SearchLocationResult[]>(() => {
    const saved = localStorage.getItem('weathersphere_recent_searches');
    return saved ? JSON.parse(saved) : [];
  });

  const saveRecentSearch = (item: SearchLocationResult) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter((r) => r.name.toLowerCase() !== item.name.toLowerCase());
      const updated = [item, ...filtered].slice(0, 8);
      localStorage.setItem('weathersphere_recent_searches', JSON.stringify(updated));
      return updated;
    });

    // Also record in backend history
    api.post('/history', {
      searchQuery: item.name,
      cityName: item.name,
      country: item.country,
      latitude: item.latitude,
      longitude: item.longitude,
    }).catch(() => {});
  };

  const removeRecentSearch = (idOrName: string | number) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((r) => r.id !== idOrName && r.name !== idOrName);
      localStorage.setItem('weathersphere_recent_searches', JSON.stringify(updated));
      return updated;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('weathersphere_recent_searches');
    api.delete('/history').catch(() => {});
  };

  const fetchWeatherByCoords = useCallback(
    async (lat: number, lon: number, name?: string, country?: string, admin1?: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const params: Record<string, any> = { lat, lon };
        if (name) params.cityName = name;
        if (country) params.country = country;
        if (admin1) params.admin1 = admin1;

        const res = await api.get('/weather', { params });
        if (res.data.success) {
          setWeatherData(res.data.data);
          if (name) {
            saveRecentSearch({
              id: Date.now(),
              name,
              country,
              admin1,
              latitude: lat,
              longitude: lon,
              timezone: res.data.data.location.timezone,
            });
          }
        } else {
          setError(res.data.message || 'Failed to retrieve weather data.');
        }
      } catch (err: any) {
        console.error('Weather fetch error:', err);
        setError(err.response?.data?.message || 'Could not connect to weather service.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const fetchWeatherByCity = useCallback(async (city: string) => {
    if (!city || city.trim().length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/weather', { params: { city: city.trim() } });
      if (res.data.success) {
        setWeatherData(res.data.data);
        const loc = res.data.data.location;
        saveRecentSearch({
          id: Date.now(),
          name: loc.name,
          country: loc.country,
          admin1: loc.admin1,
          latitude: loc.latitude,
          longitude: loc.longitude,
          timezone: loc.timezone,
        });
      } else {
        setError(res.data.message || `Could not find weather for ${city}`);
      }
    } catch (err: any) {
      console.error('City weather fetch error:', err);
      setError(err.response?.data?.message || `Failed to fetch weather for "${city}".`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshWeather = useCallback(async () => {
    if (!weatherData) return;
    const { latitude, longitude, name, country, admin1 } = weatherData.location;
    await fetchWeatherByCoords(latitude, longitude, name, country, admin1);
  }, [weatherData, fetchWeatherByCoords]);

  const compareCitiesList = async (cities: string[]) => {
    if (!cities || cities.length === 0) return;
    setIsComparing(true);
    try {
      const res = await api.get('/weather/compare', {
        params: { cities: cities.join(',') },
      });
      if (res.data.success) {
        setComparisonData(res.data.data);
      }
    } catch (err) {
      console.error('Compare cities failed:', err);
    } finally {
      setIsComparing(false);
    }
  };

  const clearComparison = () => {
    setComparisonData([]);
  };

  // Initial load: Try geolocation or fallback to a default major city (New York / Tokyo / London)
  useEffect(() => {
    const initLocation = () => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
          },
          (err) => {
            console.log('Geolocation denied/unavailable, loading default city (London):', err.message);
            fetchWeatherByCity('London');
          },
          { timeout: 8000 }
        );
      } else {
        fetchWeatherByCity('London');
      }
    };

    initLocation();
  }, [fetchWeatherByCoords, fetchWeatherByCity]);

  return (
    <WeatherContext.Provider
      value={{
        weatherData,
        isLoading,
        error,
        recentSearches,
        comparisonData,
        isComparing,
        fetchWeatherByCoords,
        fetchWeatherByCity,
        refreshWeather,
        compareCitiesList,
        clearComparison,
        removeRecentSearch,
        clearRecentSearches,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
};
