<script lang="ts">
  import BackHeader from '#lib/components/BackHeader.svelte';
  import { number } from '#lib/format.js';
  import { t, tHtml } from '#lib/i18n.svelte.js';
  import { session } from '#lib/session.svelte.js';
  import { selfUpdates, update } from '#lib/update.svelte.js';
  import { AppUpdater, updaterError } from '#lib/updater.js';

  /**
   * The app downloads the new APK itself (no browser, no links out, also for
   * children), checks it and opens the system installer.
   */
  type Step = 'idle' | 'downloading' | 'permission' | 'ready' | 'error';
  let step = $state<Step>('idle');
  let progress = $state(0);
  let total = $state(0);
  let error = $state('');

  $effect(() => {
    void update.check();
  });

  // Back from the system settings: carry on if installing is now allowed.
  $effect(() => {
    const onVisible = async () => {
      if (document.visibilityState !== 'visible' || step !== 'permission') return;
      const { granted } = await AppUpdater.canInstall();
      if (granted) await install();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  });

  const mb = (n: number) => `${number(n / 1_048_576, 1)} MB`;
  const percent = $derived(total > 0 ? Math.min(100, Math.round((progress / total) * 100)) : 0);

  async function start() {
    const latest = update.latest;
    if (!latest || step === 'downloading') return;
    step = 'downloading';
    error = '';
    progress = 0;
    total = latest.size ?? 0;
    const sub = await AppUpdater.addListener('progress', (p) => {
      progress = p.downloaded;
      if (p.total > 0) total = p.total;
    });
    try {
      await AppUpdater.download({ url: latest.url, size: latest.size ?? undefined, sha256: latest.sha256 ?? undefined });
      await install();
    } catch (e) {
      error = updaterError(e);
      step = 'error';
    } finally {
      await sub.remove();
    }
  }

  async function install() {
    const { granted } = await AppUpdater.canInstall();
    if (!granted) {
      step = 'permission';
      return;
    }
    step = 'ready';
    try {
      await AppUpdater.install();
    } catch (e) {
      error = updaterError(e);
      step = 'error';
    }
  }
</script>

<main class="screen no-tabs">
  <BackHeader title={t('update.title')} back={session.home()} />
  <div class="card stack">
    <p>{@html tHtml('update.installed_version', { version: update.installed.name })}</p>
    {#if !selfUpdates}
      <p class="muted">{t('update.play_only')}</p>
    {:else if update.latest}
      <p>{@html tHtml('update.latest_version', { version: update.latest.versionName })}</p>
      {#if update.latest.notes}<p class="muted">{update.latest.notes}</p>{/if}
      {#if update.available}
        {#if step === 'idle' || step === 'error'}
          {#if error}<div class="error-box">{error}</div>{/if}
          <button class="btn primary block" onclick={start}>{step === 'error' ? t('update.retry') : t('update.download_install')}</button>
          <p class="muted small">
            {update.latest.size ? t('update.explain_with_size', { size: mb(update.latest.size) }) : t('update.explain')}
          </p>
        {:else if step === 'downloading'}
          <p>{t('update.downloading', { percent })}</p>
          <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}>
            <span style:width="{percent}%"></span>
          </div>
          {#if total > 0}<p class="muted small">{t('update.progress_of', { done: mb(progress), total: mb(total) })}</p>{/if}
        {:else if step === 'permission'}
          <p><strong>{t('update.permission_title')}</strong></p>
          <p>{@html tHtml('update.permission_body')}</p>
          {#if !session.isParent}<p class="muted small">{t('update.ask_parent')}</p>{/if}
          <button class="btn primary block" onclick={() => AppUpdater.openInstallSettings()}>{t('update.open_settings')}</button>
          <button class="btn ghost block" onclick={install}>{t('update.already_enabled')}</button>
        {:else if step === 'ready'}
          <p class="success-text">{t('update.ready')}</p>
          <p class="muted small">{t('update.ready_hint')}</p>
          <button class="btn primary block" onclick={install}>{t('update.install')}</button>
        {/if}
      {:else}
        <p class="success-text">{t('update.up_to_date')}</p>
      {/if}
    {:else}
      <p class="muted">{t('update.no_info')}</p>
    {/if}
  </div>
</main>

<style>
  .success-text {
    color: var(--success);
    font-weight: 700;
  }
  .bar {
    height: 12px;
    border-radius: 999px;
    background: var(--surface-2, rgba(127, 127, 127, 0.2));
    overflow: hidden;
  }
  .bar > span {
    display: block;
    height: 100%;
    background: var(--accent);
    transition: width 0.2s;
  }
</style>
