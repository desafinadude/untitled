import { useEffect, type ReactNode } from 'react';
import settingsData from './settings.json';

interface SettingsFile {
  cssVariables: Record<string, string>;
}

const settings = settingsData as SettingsFile;

export function applySettings() {
  const root = document.documentElement;
  Object.entries(settings.cssVariables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    applySettings();
  }, []);

  return <>{children}</>;
}

export { settings };
