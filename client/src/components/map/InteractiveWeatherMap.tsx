import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Map as MapIcon, X, Layers, Crosshair, Thermometer, Droplets } from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';

// Fix Leaflet's default icon path issues in React bundlers
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// Sub-component to handle map clicks
const MapClickHandler: React.FC<{ onMapClick: (lat: number, lon: number) => void }> = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

export const InteractiveWeatherMap: React.FC<Props> = ({ isOpen, onClose }) => {
  const { weatherData, fetchWeatherByCoords } = useWeather();
  const { formatTemp } = useSettings();
  const [mapLayer, setMapLayer] = useState<'dark' | 'satellite' | 'precipitation'>('dark');

  if (!isOpen || !weatherData) return null;

  const { latitude, longitude, name, country } = weatherData.location;

  const handleMapClick = async (lat: number, lon: number) => {
    await fetchWeatherByCoords(lat, lon);
  };

  const tileLayerUrls = {
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    precipitation: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-5xl h-[85vh] bg-slate-900/95 border border-white/20 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between z-10 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <MapIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Interactive Meteorological Radar & Map
              </h2>
              <p className="text-xs text-slate-400">
                Click anywhere on the globe to inspect real-time weather at that coordinate
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Layer switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 text-xs">
              <button
                onClick={() => setMapLayer('dark')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  mapLayer === 'dark' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Dark Theme
              </button>
              <button
                onClick={() => setMapLayer('satellite')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  mapLayer === 'satellite' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Satellite
              </button>
              <button
                onClick={() => setMapLayer('precipitation')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  mapLayer === 'precipitation' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Terrain / Standard
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Map Viewport Container */}
        <div className="flex-1 relative w-full h-full bg-slate-950">
          <MapContainer
            center={[latitude, longitude]}
            zoom={6}
            style={{ width: '100%', height: '100%' }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url={tileLayerUrls[mapLayer]}
            />

            <Marker position={[latitude, longitude]} icon={customIcon}>
              <Popup className="custom-weather-popup">
                <div className="p-1 text-slate-900">
                  <div className="font-bold text-sm">{name}</div>
                  <div className="text-xs text-slate-600">{country}</div>
                  <div className="mt-1 text-base font-extrabold text-indigo-600">
                    {formatTemp(weatherData.current.temperature)}
                  </div>
                  <div className="text-xs text-slate-700">{weatherData.current.condition.label}</div>
                </div>
              </Popup>
            </Marker>

            <MapClickHandler onMapClick={handleMapClick} />
          </MapContainer>

          {/* Floating Current Location Info HUD */}
          <div className="absolute bottom-5 left-5 z-[400] p-4 rounded-2xl bg-slate-900/90 border border-white/20 shadow-2xl backdrop-blur-xl max-w-xs text-xs">
            <div className="flex items-center gap-2 font-bold text-white text-sm">
              <Crosshair className="w-4 h-4 text-emerald-400" />
              <span>{name} Station</span>
            </div>
            <div className="text-slate-400 mt-0.5">
              Lat: {latitude.toFixed(2)}°, Lon: {longitude.toFixed(2)}°
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 font-semibold">
              <span className="text-amber-400 text-sm">{formatTemp(weatherData.current.temperature)}</span>
              <span className="text-slate-300">{weatherData.current.condition.label}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
