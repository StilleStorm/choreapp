import { i18n } from '../i18n.svelte.js';

/**
 * Theme fonts without Vietnamese (no 'vietnamese' subset at Google Fonts) and the look-alike each theme
 * uses instead under :lang(vi) (themes-vi.css; files in static/fonts/vi). fonts.test.ts keeps the two equal.
 */
export const VI_FONT_SWAP: Readonly<Record<string, string>> = {
  Cinzel: 'Cormorant SC',
  'Courier Prime': 'IBM Plex Mono',
  Fredoka: 'M PLUS Rounded 1c',
  'Kaushan Script': 'Pacifico',
  'Lilita One': 'Paytone One',
  Outfit: 'Onest',
  'Pixelify Sans': 'VT323',
  Poppins: 'Be Vietnam Pro',
  Righteous: 'Rowdies',
  Rubik: 'Be Vietnam Pro',
  'Titan One': 'Paytone One',
};

/** A font stack written outside the theme's CSS (the theme picker's previews), in the app language. */
export function themeFont(stack: string): string {
  if (i18n.locale !== 'vi') return stack;
  return stack.replace(/'([^']+)'/g, (whole, family: string) => (VI_FONT_SWAP[family] ? `'${VI_FONT_SWAP[family]}'` : whole));
}
