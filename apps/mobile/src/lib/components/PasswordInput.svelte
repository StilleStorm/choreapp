<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import { t } from '#lib/i18n.svelte.js';

  /**
   * A password field with a button that shows what was typed. The button is
   * not a submit and stays out of the tab order of the form's main path.
   */
  let {
    value = $bindable(''),
    autocomplete,
    minlength,
    required = true,
  }: { value?: string; autocomplete: 'current-password' | 'new-password'; minlength?: number; required?: boolean } = $props();

  let shown = $state(false);
</script>

<span class="password">
  <input type={shown ? 'text' : 'password'} bind:value {required} {minlength} {autocomplete} autocapitalize="off" autocorrect="off" spellcheck="false" />
  <!-- tabindex -1: the keyboard's "next" goes to the following field, not here; TalkBack still reaches the button. -->
  <button type="button" class="toggle" tabindex="-1" aria-pressed={shown} aria-label={shown ? t('auth.hide_password') : t('auth.show_password')} onclick={() => (shown = !shown)}>
    <Icon name={shown ? 'eye-off' : 'eye'} size={22} />
  </button>
</span>

<style>
  .password {
    position: relative;
    display: block;
    /* Inside .field the label text is a smaller, bold span; this one is the input itself. */
    font-size: 1rem;
    font-weight: 400;
  }
  .password input {
    padding-inline-end: 52px;
  }
  .toggle {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    width: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: 0;
    color: var(--muted);
    border-radius: var(--radius-sm);
  }
  .toggle:active,
  .toggle[aria-pressed='true'] {
    color: var(--text);
  }
</style>
