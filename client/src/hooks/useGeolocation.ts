import { useState, useCallback } from 'react';

interface GeolocationState {
  loading: boolean;
  error: string | null;
  latitude: number | null;
  longitude: number | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    error: null,
    latitude: null,
    longitude: null,
  });

  const getLocation = useCallback(
    (): Promise<{ latitude: number; longitude: number }> => {
      return new Promise((resolve, reject) => {
        if (!('geolocation' in navigator)) {
          const err = 'Geolocation is not supported by your browser.';
          setState({ loading: false, error: err, latitude: null, longitude: null });
          reject(new Error(err));
          return;
        }

        setState((prev) => ({ ...prev, loading: true, error: null }));

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const coords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            setState({
              loading: false,
              error: null,
              latitude: coords.latitude,
              longitude: coords.longitude,
            });
            resolve(coords);
          },
          (error) => {
            let message = 'Failed to get current location.';
            if (error.code === error.PERMISSION_DENIED) {
              message = 'Location access was denied. Please allow location permissions in your browser.';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
              message = 'Location information is currently unavailable.';
            } else if (error.code === error.TIMEOUT) {
              message = 'Location request timed out.';
            }

            setState({
              loading: false,
              error: message,
              latitude: null,
              longitude: null,
            });
            reject(new Error(message));
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      });
    },
    []
  );

  return { ...state, getLocation };
}
