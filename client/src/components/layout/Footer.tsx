import React from 'react';
import { Sparkles, Globe2, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-white/10 bg-slate-950/70 backdrop-blur-md py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-slate-200">
            WeatherSphere <span className="text-sky-400">Intelligence</span>
          </span>
          <span className="text-slate-600">|</span>
          <span>Hyper-local atmospheric telemetry</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Globe2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Open-Meteo High Resolution Model</span>
          </span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>JWT Secure Cloud Sync</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
