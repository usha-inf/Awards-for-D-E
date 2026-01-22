import fs from 'fs';
import path from 'path';
import type { AppSettings } from './categories';

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'settings.json');

function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

export function getSettings(): AppSettings {
  ensureDataDir();

  if (!fs.existsSync(SETTINGS_FILE)) {
    const defaultSettings: AppSettings = {
      phase: 'nominations',
      adminSetupComplete: false,
    };
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2));
    return defaultSettings;
  }

  const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
  return JSON.parse(data);
}

export function updateSettings(settings: Partial<AppSettings>): void {
  ensureDataDir();

  const currentSettings = getSettings();
  const newSettings = { ...currentSettings, ...settings };

  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(newSettings, null, 2));
}
