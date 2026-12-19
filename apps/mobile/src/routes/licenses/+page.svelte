<script lang="ts">
  import type { LicenseDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import { serverText } from '#lib/catalogNames.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { session } from '#lib/session.svelte.js';

  let list = $state<LicenseDto[]>([]);
  let error = $state('');
  $effect(() => {
    api
      .get<LicenseDto[]>('/v1/licenses')
      .then((l) => (list = l))
      .catch((e) => (error = errorMessage(e)));
  });
</script>

<main class="screen no-tabs">
  <BackHeader title={t('licenses.title')} back="/about" />
  <p class="muted small">{t('licenses.intro')}</p>
  {#if error}<div class="error-box">{error}</div>{/if}
  <div class="list">
    {#each list as l (l.pack)}
      <div class="row lic">
        <strong>{serverText(l.pack, l.packKana)}</strong>
        <span class="small">{t('licenses.license_line', { license: l.license === 'private' ? t('licenses.private') : l.license })}</span>
        {#if l.attribution}<span class="small muted">{serverText(l.attribution, l.attributionKana)}</span>{/if}
        {#if session.isParent && l.source.startsWith('http')}<a class="small" href={l.source} target="_blank" rel="noopener">{l.source}</a>{:else}<span class="small muted">{serverText(l.source, l.sourceKana)}</span>{/if}
      </div>
    {/each}
  </div>
</main>

<style>
  .lic {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
  .lic a {
    word-break: break-all;
  }
</style>
