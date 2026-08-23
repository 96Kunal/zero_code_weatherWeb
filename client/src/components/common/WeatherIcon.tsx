import React from 'react';
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudHail,
  Wind,
} from 'lucide-react';
import { WeatherCondition } from '../../types/weather';

interface WeatherIconProps {
  condition: WeatherCondition;
  className?: string;
  size?: number;
  animate?: boolean;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  condition,
  className = 'w-8 h-8',
  size,
  animate = true,
}) => {
  const { code, isDay = true, category } = condition;

  const animationClass = animate ? 'transition-transform duration-300 hover:scale-110' : '';

  // WMO Code or category selection
  if (category === 'thunderstorm' || code >= 95) {
    return (
      <div className={`relative inline-flex items-center justify-center text-amber-400 ${animationClass}`}>
        <CloudLightning className={`${className} text-purple-300 drop-shadow-[0_0_12px_rgba(168,85,247,0.6)]`} size={size} />
      </div>
    );
  }

  if (category === 'snow' || (code >= 71 && code <= 77) || code === 85 || code === 86 || code === 56 || code === 66) {
    return (
      <div className={`relative inline-flex items-center justify-center text-blue-200 ${animationClass}`}>
        <CloudSnow className={`${className} text-sky-200 drop-shadow-[0_0_10px_rgba(186,230,253,0.5)]`} size={size} />
      </div>
    );
  }

  if (category === 'rain' || (code >= 61 && code <= 65) || (code >= 80 && code <= 82)) {
    return (
      <div className={`relative inline-flex items-center justify-center text-sky-400 ${animationClass}`}>
        <CloudRain className={`${className} text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]`} size={size} />
      </div>
    );
  }

  if (code >= 51 && code <= 55) {
    return (
      <div className={`relative inline-flex items-center justify-center text-cyan-300 ${animationClass}`}>
        <CloudDrizzle className={`${className} text-cyan-300 drop-shadow-[0_0_8px_rgba(103,232,249,0.4)]`} size={size} />
      </div>
    );
  }

  if (category === 'fog' || code === 45 || code === 48) {
    return (
      <div className={`relative inline-flex items-center justify-center text-slate-300 ${animationClass}`}>
        <CloudFog className={`${className} text-slate-300 drop-shadow-[0_0_8px_rgba(203,213,225,0.4)]`} size={size} />
      </div>
    );
  }

  if (code === 3) {
    return (
      <div className={`relative inline-flex items-center justify-center text-slate-400 ${animationClass}`}>
        <Cloud className={`${className} text-slate-400 drop-shadow-[0_0_10px_rgba(148,163,184,0.4)]`} size={size} />
      </div>
    );
  }

  if (code === 1 || code === 2) {
    if (isDay) {
      return (
        <div className={`relative inline-flex items-center justify-center text-amber-400 ${animationClass}`}>
          <CloudSun className={`${className} text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]`} size={size} />
        </div>
      );
    }
    return (
      <div className={`relative inline-flex items-center justify-center text-indigo-300 ${animationClass}`}>
        <CloudMoon className={`${className} text-indigo-300 drop-shadow-[0_0_10px_rgba(165,180,252,0.5)]`} size={size} />
      </div>
    );
  }

  // Clear Sky
  if (isDay) {
    return (
      <div className={`relative inline-flex items-center justify-center text-amber-400 ${animationClass}`}>
        <Sun className={`${className} text-amber-400 animate-spin-slow drop-shadow-[0_0_18px_rgba(251,191,36,0.8)]`} size={size} />
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center text-indigo-200 ${animationClass}`}>
      <Moon className={`${className} text-indigo-200 drop-shadow-[0_0_14px_rgba(199,210,254,0.7)]`} size={size} />
    </div>
  );
};
