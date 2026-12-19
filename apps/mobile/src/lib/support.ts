import { i18n, t } from './i18n.svelte.js';
import { selfUpdates } from './update.svelte.js';

/** Suppi is a Polish tipping service; every other language gets Buy Me a Coffee. */
const SUPPI_URL = 'https://suppi.pl/stillestormstudio';
const COFFEE_URL = 'https://buymeacoffee.com/stillestorq';

/** Where adults can tip the developer, for the app language. Shown to adults only, never in the child UI. */
export function supportUrl(): string {
  return i18n.locale === 'pl' ? SUPPI_URL : COFFEE_URL;
}

export function supportLabel(): string {
  return t('support.label');
}

/**
 * Shown in both builds. The sideloaded (GitHub) build shows it via selfUpdates;
 * the Play build (`pnpm aab`) sets VITE_SHOW_SUPPORT=1. Voluntary tips to the
 * developer are peer-to-peer payments outside the app's content, which the Play
 * Payments policy FAQ exempts from Play Billing. Parent settings only.
 */
export const showSupport = selfUpdates || import.meta.env.VITE_SHOW_SUPPORT === '1';
