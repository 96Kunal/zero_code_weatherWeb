import React from 'react';
import { User as UserIcon, Mail, Calendar, Bookmark, LogOut, X, Settings2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user, logout, favorites } = useAuth();
  const { tempUnit, setTempUnit, speedUnit, setSpeedUnit } = useSettings();

  if (!isOpen || !user) return null;

  const memberSince = new Date(user.createdAt).toLocaleDateString([], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-md bg-slate-900/95 border border-white/20 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-extrabold text-lg uppercase shadow-glow-primary">
              {user.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{user.name}</h3>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Stats Grid */}
        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
              <Bookmark className="w-3.5 h-3.5 text-amber-400" />
              <span>Saved Stations</span>
            </div>
            <div className="text-xl font-bold text-white">{favorites.length}</div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Joined</span>
            </div>
            <div className="text-xs font-bold text-slate-200 mt-1 truncate">{memberSince}</div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Settings2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Unit Preferences</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Temperature Unit:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setTempUnit('celsius')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  tempUnit === 'celsius' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                °C
              </button>
              <button
                onClick={() => setTempUnit('fahrenheit')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  tempUnit === 'fahrenheit' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                °F
              </button>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Speed Metric:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSpeedUnit('kmh')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  speedUnit === 'kmh' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                km/h
              </button>
              <button
                onClick={() => setSpeedUnit('mph')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  speedUnit === 'mph' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                mph
              </button>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full py-3 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
