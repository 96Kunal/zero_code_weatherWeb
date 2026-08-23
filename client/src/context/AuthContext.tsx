import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { User, FavoriteLocation } from '../types/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  favorites: FavoriteLocation[];
  fetchFavorites: () => Promise<void>;
  addFavorite: (loc: { cityName: string; country?: string; state?: string; latitude: number; longitude: number }) => Promise<boolean>;
  removeFavorite: (idOrCity: string, lat?: number, lon?: number) => Promise<boolean>;
  isFavorite: (cityName: string, lat?: number, lon?: number) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('weathersphere_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('weathersphere_token') || null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [favorites, setFavorites] = useState<FavoriteLocation[]>(() => {
    const saved = localStorage.getItem('weathersphere_local_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchFavorites = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get('/favorites');
      if (res.data.success) {
        setFavorites(res.data.favorites);
        localStorage.setItem('weathersphere_local_favorites', JSON.stringify(res.data.favorites));
      }
    } catch (err) {
      console.error('Error fetching favorites:', err);
    }
  }, [token]);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/profile');
          if (res.data.success) {
            setUser(res.data.user);
            if (res.data.user.favoriteLocations) {
              setFavorites(res.data.user.favoriteLocations);
              localStorage.setItem('weathersphere_local_favorites', JSON.stringify(res.data.user.favoriteLocations));
            }
          }
        } catch (err) {
          console.warn('Session expired or invalid token');
          localStorage.removeItem('weathersphere_token');
          localStorage.removeItem('weathersphere_user');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [token]);

  const loginUser = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem('weathersphere_token', res.data.token);
        localStorage.setItem('weathersphere_user', JSON.stringify(res.data.user));
        fetchFavorites();
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      return { success: false, message: msg };
    }
  };

  const registerUser = async (name: string, email: string, password: string) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem('weathersphere_token', res.data.token);
        localStorage.setItem('weathersphere_user', JSON.stringify(res.data.user));
        fetchFavorites();
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to register account';
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('weathersphere_token');
    localStorage.removeItem('weathersphere_user');
  };

  const addFavorite = async (loc: { cityName: string; country?: string; state?: string; latitude: number; longitude: number }) => {
    if (token) {
      try {
        const res = await api.post('/favorites', loc);
        if (res.data.success) {
          fetchFavorites();
          return true;
        }
      } catch (err) {
        console.error('Error saving favorite to cloud:', err);
      }
    }

    // Guest fallback / optimistic local store
    const newFav: FavoriteLocation = {
      id: `local-${Date.now()}`,
      cityName: loc.cityName,
      country: loc.country,
      state: loc.state,
      latitude: loc.latitude,
      longitude: loc.longitude,
      createdAt: new Date().toISOString(),
    };
    const updated = [newFav, ...favorites.filter((f) => f.cityName.toLowerCase() !== loc.cityName.toLowerCase())];
    setFavorites(updated);
    localStorage.setItem('weathersphere_local_favorites', JSON.stringify(updated));
    return true;
  };

  const removeFavorite = async (idOrCity: string, lat?: number, lon?: number) => {
    const target = favorites.find(
      (f) => f.id === idOrCity || (f.cityName.toLowerCase() === idOrCity.toLowerCase() && (!lat || Math.abs(f.latitude - lat) < 0.05))
    );

    if (token && target && !target.id.startsWith('local-')) {
      try {
        await api.delete(`/favorites/${target.id}`);
      } catch (err) {
        console.error('Error removing favorite from backend:', err);
      }
    }

    const updated = favorites.filter((f) => f.id !== idOrCity && f.cityName.toLowerCase() !== idOrCity.toLowerCase());
    setFavorites(updated);
    localStorage.setItem('weathersphere_local_favorites', JSON.stringify(updated));
    return true;
  };

  const isFavorite = (cityName: string, lat?: number, lon?: number) => {
    if (!cityName) return false;
    return favorites.some((f) => {
      if (f.cityName.toLowerCase() === cityName.toLowerCase()) {
        if (lat !== undefined && lon !== undefined) {
          return Math.abs(f.latitude - lat) < 0.05 && Math.abs(f.longitude - lon) < 0.05;
        }
        return true;
      }
      return false;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login: loginUser,
        register: registerUser,
        logout,
        favorites,
        fetchFavorites,
        addFavorite,
        removeFavorite,
        isFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
