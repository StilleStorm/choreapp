/** Messages for API error codes, in the app language (keys `err.<code>`). */
import { ApiFailure } from './api.js';
import { t, tMaybe } from './i18n.svelte.js';

/** The server's own message is a last resort only: it is Polish. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiFailure) return tMaybe(`err.${e.code}`) ?? e.message ?? t('err.generic');
  console.error(e);
  return t('err.unexpected');
}
