/**
 * The native self-updater of the sideloaded APK (android/app/src/sideload).
 * Not in the Google Play build: there selfUpdates is false and nothing calls it.
 */
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { t, tMaybe } from './i18n.svelte.js';

export interface DownloadResult {
  size: number;
  sha256: string;
  versionCode: number;
}

interface AppUpdaterPlugin {
  canInstall(): Promise<{ granted: boolean }>;
  openInstallSettings(): Promise<void>;
  download(opts: { url: string; size?: number; sha256?: string }): Promise<DownloadResult>;
  install(): Promise<void>;
  addListener(event: 'progress', fn: (p: { downloaded: number; total: number }) => void): Promise<PluginListenerHandle>;
}

export const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

/** Message in the app language for a native error code (Capacitor puts it in `code`; keys `updater_err.<code>`). */
export function updaterError(e: unknown): string {
  const code = (e as { code?: string } | null)?.code ?? '';
  if (code.startsWith('http_')) return t('updater_err.network');
  return (code && tMaybe(`updater_err.${code}`)) || t('updater_err.unknown');
}
