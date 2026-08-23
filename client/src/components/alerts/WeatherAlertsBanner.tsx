import React, { useState } from 'react';
import { AlertTriangle, Info, AlertOctagon, X, ChevronRight } from 'lucide-react';
import { WeatherAlert } from '../../types/weather';

interface Props {
  alerts: WeatherAlert[];
}

export const WeatherAlertsBanner: React.FC<Props> = ({ alerts }) => {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  if (!alerts || alerts.length === 0) return null;

  const activeAlerts = alerts.filter((a) => !dismissed.includes(a.id));
  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      {activeAlerts.map((alert) => {
        const isExpanded = expandedAlert === alert.id;

        const severityStyles = {
          danger: 'bg-red-500/15 border-red-500/30 text-red-200 shadow-glow-primary',
          warning: 'bg-amber-500/15 border-amber-500/30 text-amber-200 shadow-glow-sun',
          info: 'bg-sky-500/15 border-sky-500/30 text-sky-200 shadow-glow-rain',
        };

        const Icon = alert.severity === 'danger' ? AlertOctagon : alert.severity === 'warning' ? AlertTriangle : Info;

        return (
          <div
            key={alert.id}
            className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
              severityStyles[alert.severity] || severityStyles.warning
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white/10 shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-white/10">
                      {alert.severity}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white">{alert.title}</h4>
                  </div>
                  <p className={`text-xs sm:text-sm text-slate-200 mt-1 ${isExpanded ? '' : 'line-clamp-2'}`}>
                    {alert.description}
                  </p>
                  {alert.description.length > 90 && (
                    <button
                      onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}
                      className="text-xs font-semibold underline mt-1.5 opacity-80 hover:opacity-100 flex items-center gap-1"
                    >
                      {isExpanded ? 'Show less' : 'Read full advisory'}
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={() => setDismissed((prev) => [...prev, alert.id])}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
