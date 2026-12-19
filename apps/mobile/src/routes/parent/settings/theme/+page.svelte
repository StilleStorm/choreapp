<script lang="ts">
  import BackHeader from '#lib/components/BackHeader.svelte';
  import ThemePicker from '#lib/components/ThemePicker.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { ADULT_THEMES } from '#lib/themes/pickable.js';
</script>

<main class="screen">
  <BackHeader title={t('parent_settings_theme.title')} back="/parent/settings" />
  <p class="muted">{t('parent_settings_theme.hint')}</p>
  <ThemePicker themes={ADULT_THEMES} buttonLabel={() => t('parent_settings_theme.apply_button')} />
</main>
