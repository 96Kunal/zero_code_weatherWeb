import React, { useRef, useState } from 'react';
import { Share2, X, Download, Copy, Check, Sparkles, MapPin } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useWeather } from '../../context/WeatherContext';
import { useSettings } from '../../context/SettingsContext';
import { WeatherIcon } from '../common/WeatherIcon';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareWeatherModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { weatherData } = useWeather();
  const { formatTemp } = useSettings();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen || !weatherData) return null;

  const { location, current, daily, airQuality } = weatherData;

  const handleCopyText = () => {
    const text = `🌤️ WeatherSphere Report for ${location.name}, ${location.country || ''}:
🌡️ Current: ${formatTemp(current.temperature)} (Feels like ${formatTemp(current.apparentTemperature)})
✨ Condition: ${current.condition.label}
💧 Humidity: ${current.humidity}% | 💨 Wind: ${current.windSpeed} km/h
🌱 Air Quality: AQI ${airQuality.usAqi} (${airQuality.status})
Powered by WeatherSphere Atmospheric Intelligence`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0f172a',
        scale: 2,
        useCORS: true,
      });
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `weathersphere-${location.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-lg bg-slate-900/95 border border-white/20 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Share Weather Card</h3>
              <p className="text-xs text-slate-400">Export high-resolution badge or copy text summary</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* The Visual Exportable Card */}
        <div className="my-6">
          <div
            ref={cardRef}
            className="relative p-6 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-white/20 shadow-2xl overflow-hidden"
          >
            {/* Background glowing gradient */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-extrabold text-sm tracking-tight text-white">
                  Weather<span className="text-sky-400">Sphere</span>
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300/80 bg-white/5 px-2 py-0.5 rounded-full">
                Live Report
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  <span>{location.name}</span>
                  {location.country && <span>· {location.country}</span>}
                </div>

                <div className="text-5xl font-black text-white tracking-tighter my-2">
                  {formatTemp(current.temperature)}
                </div>

                <p className="text-xs font-semibold text-slate-300">
                  {current.condition.label} · Feels {formatTemp(current.apparentTemperature)}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <WeatherIcon condition={current.condition} className="w-12 h-12" size={48} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-white/10 text-xs">
              <div className="p-2 rounded-xl bg-white/5 text-center">
                <span className="text-slate-400 text-[10px] block">Humidity</span>
                <span className="font-bold text-white">{current.humidity}%</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 text-center">
                <span className="text-slate-400 text-[10px] block">Wind</span>
                <span className="font-bold text-cyan-400">{current.windSpeed} km/h</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 text-center">
                <span className="text-slate-400 text-[10px] block">Air Quality</span>
                <span className="font-bold text-emerald-400">AQI {airQuality.usAqi}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleCopyText}
            className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center justify-center gap-2 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Summary'}</span>
          </button>

          <button
            onClick={handleDownloadImage}
            disabled={isExporting}
            className="p-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center justify-center gap-2 shadow-glow-primary transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating Image...' : 'Save PNG Card'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
