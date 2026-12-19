<script lang="ts">
  import BackHeader from '#lib/components/BackHeader.svelte';
  import ThemePicker from '#lib/components/ThemePicker.svelte';
  import { doneLabel } from '#lib/doneLabel.svelte.js';
  import { t } from '#lib/i18n.svelte.js';
  import { CHILD_THEMES } from '#lib/themes/pickable.js';
</script>

<main class="screen">
  <BackHeader title={t('child_themes.title')} back="/child/profile" />

  {#if doneLabel.hasForms}
    <!-- Only where "I did it" depends on who says it (Polish: two forms). -->
    <section class="card stack">
      <h2>{t('child_themes.button_says_heading')}</h2>
      <div class="segmented">
        <button aria-pressed={doneLabel.form === 'm'} onclick={() => doneLabel.set('m')}>{doneLabel.text('m')}</button>
        <button aria-pressed={doneLabel.form === 'f'} onclick={() => doneLabel.set('f')}>{doneLabel.text('f')}</button>
      </div>
    </section>
  {/if}

  <h2 class="section-title">{t('child_themes.pick_theme_heading')}</h2>
  <ThemePicker themes={CHILD_THEMES} buttonLabel={(theme) => doneLabel.for(theme.id)} />
</main>
