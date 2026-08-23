import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

export type TempUnit = 'celsius' | 'fahrenheit';
export type SpeedUnit = 'kmh' | 'mph' | 'ms';
export type PressureUnit = 'hpa' | 'inhg';
export type ThemeMode = 'dark' | 'light' | 'weather';

interface SettingsContextType {
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  pressureUnit: PressureUnit;
  themeMode: ThemeMode;
  setTempUnit: (unit: TempUnit) => void;
  setSpeedUnit: (unit: SpeedUnit) => void;
  setPressureUnit: (unit: PressureUnit) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTempUnit: () => void;
  formatTemp: (celsius: number) => string;
  formatTempRaw: (celsius: number) => number;
  formatSpeed: (kmh: number) => string;
  formatPressure: (hpa: number) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tempUnit, setTempUnitState] = useState<TempUnit>(() => {
    return (localStorage.getItem('ws_temp_unit') as TempUnit) || 'celsius';
  });

  const [speedUnit, setSpeedUnitState] = useState<SpeedUnit>(() => {
    return (localStorage.getItem('ws_speed_unit') as SpeedUnit) || 'kmh';
  });

  const [pressureUnit, setPressureUnitState] = useState<PressureUnit>(() => {
    return (localStorage.getItem('ws_pressure_unit') as PressureUnit) || 'hpa';
  });

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('ws_theme_mode') as ThemeMode) || 'dark';
  });

  const setTempUnit = (unit: TempUnit) => {
    setTempUnitState(unit);
    localStorage.setItem('ws_temp_unit', unit);
  };

  const setSpeedUnit = (unit: SpeedUnit) => {
    setSpeedUnitState(unit);
    localStorage.setItem('ws_speed_unit', unit);
  };

  const setPressureUnit = (unit: PressureUnit) => {
    setPressureUnitState(unit);
    localStorage.setItem('ws_pressure_unit', unit);
  };

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem('ws_theme_mode', mode);
  };

  const toggleTempUnit = () => {
    setTempUnit(tempUnit === 'celsius' ? 'fahrenheit' : 'celsius');
  };

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [themeMode]);

  const formatTempRaw = (celsius: number): number => {
    if (tempUnit === 'fahrenheit') {
      return Math.round((celsius * 9) / 5 + 32);
    }
    return Math.round(celsius);
  };

  const formatTemp = (celsius: number): string => {
    const val = formatTempRaw(celsius);
    return `${val}°${tempUnit === 'celsius' ? 'C' : 'F'}`;
  };

  const formatSpeed = (kmh: number): string => {
    if (speedUnit === 'mph') {
      return `${Math.round(kmh * 0.621371)} mph`;
    }
    if (speedUnit === 'ms') {
      return `${(kmh / 3.6).toFixed(1)} m/s`;
    }
    return `${Math.round(kmh)} km/h`;
  };

  const formatPressure = (hpa: number): string => {
    if (pressureUnit === 'inhg') {
      return `${(hpa * 0.02953).toFixed(2)} inHg`;
    }
    return `${Math.round(hpa)} hPa`;
  };

  const value = useMemo(
    () => ({
      tempUnit,
      speedUnit,
      pressureUnit,
      themeMode,
      setTempUnit,
      setSpeedUnit,
      setPressureUnit,
      setThemeMode,
      toggleTempUnit,
      formatTemp,
      formatTempRaw,
      formatSpeed,
      formatPressure,
    }),
    [tempUnit, speedUnit, pressureUnit, themeMode]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
