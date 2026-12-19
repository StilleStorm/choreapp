/**
 * Manual updates for the sideloaded APK: compare the installed build with the
 * latest release. The Google Play build (VITE_DISTRIBUTION=play, `pnpm aab`)
 * never checks: Play forbids updating apps outside the store. Neither does the
 * test-server build (VITE_DISTRIBUTION=staging, `pnpm apk:staging`).
 */
import type { AppReleaseDto } from '@choreapp/shared';
import { api } from './api.js';
import { t } from './i18n.svelte.js';
import { appVersion, isNative } from './native.js';
import { notices } from './notices.svelte.js';
import { session } from './session.svelte.js';

export const selfUpdates = !['play', 'staging'].includes(import.meta.env.VITE_DISTRIBUTION ?? '');

class Update {
  latest = $state<AppReleaseDto | null>(null);
  installed = $state<{ name: string; code: number }>({ name: 'web', code: 0 });
  available = $state(false);
  private checked = false;

  async check(): Promise<void> {
    if (this.checked) return;
    this.checked = true;
    try {
      this.installed = await appVersion();
      if (!selfUpdates) return;
      this.latest = await api.get<AppReleaseDto | null>('/v1/app/latest');
      this.available = isNative && !!this.latest && this.latest.versionCode > this.installed.code;
      if (!this.available) return;
      // A child on a parent's phone can't open the update screen (adult screens
      // are out of reach); the parent gets the notice after switching back.
      if (session.swapped) {
        this.checked = false;
        return;
      }
      // A child stays with the notice until tapped or closed (not 6 s); it also waits for any pack being opened.
      notices.show(t('update_notice.title'), t('update_notice.body', { version: this.latest!.versionName }), '/update', {
        sticky: !session.isParent,
      });
    } catch {
      this.checked = false;
    }
  }
}

export const update = new Update();
