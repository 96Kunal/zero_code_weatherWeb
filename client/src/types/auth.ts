export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  favoritesCount?: number;
}

export interface FavoriteLocation {
  id: string;
  userId?: string;
  cityName: string;
  country?: string | null;
  state?: string | null;
  latitude: number;
  longitude: number;
  createdAt?: string;
}

export interface SearchHistoryItem {
  id: string;
  searchQuery: string;
  cityName?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
}
