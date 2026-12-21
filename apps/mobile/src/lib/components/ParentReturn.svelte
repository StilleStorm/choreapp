<script lang="ts">
  /**
   * "Wróć do rodzica": shown only while a child uses an adult's phone. Needs the
   * phone's own unlock (fingerprint/face or screen-lock PIN); a phone without a
   * screen lock asks for the adult's app password instead.
   */
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';
  import { t } from '../i18n.svelte.js';
  import { errorMessage } from '../messages.js';
  import { pending } from '../pending.js';
  import { session } from '../session.svelte.js';
  import { unlockPhone } from '../unlock.js';
  import PasswordInput from '#lib/components/PasswordInput.svelte';

  let { prominent = false }: { prominent?: boolean } = $props();

  let busy = $state(false);
  let error = $state('');
  let passwordOpen = $state(false);
  let password = $state('');
  let passwordError = $state('');

  async function start() {
    if (busy) return;
    error = '';
    busy = true;
    try {
      const r = await unlockPhone();
      if (r === 'ok') await session.returnToParent();
      else if (r === 'password') {
        password = '';
        passwordError = '';
        passwordOpen = true;
      }
    } catch (e) {
      error = errorMessage(e);
    } finally {
      busy = false;
    }
  }

  async function withPassword(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    passwordError = '';
    busy = true;
    try {
      await session.verifyParentPassword(password);
      passwordOpen = false;
      await session.returnToParent();
    } catch (err) {
      passwordError = errorMessage(err);
    } finally {
      busy = false;
    }
  }
</script>

{#if session.swapped}
  <button class="btn {prominent ? 'primary block' : 'ghost small'}" onclick={start} use:pending={busy}>
    <Icon name="key" size={18} /> {t('parent_return.button')}
  </button>
  {#if error}<div class="error-box" role="alert">{error}</div>{/if}

  <Sheet bind:open={passwordOpen} title={t('parent_return.button')}>
    <form class="stack" onsubmit={withPassword}>
      <p class="muted small">{t('parent_return.no_screen_lock')}</p>
      <label class="field">
        <span>{t('parent_return.password_label')}</span>
        <PasswordInput bind:value={password} autocomplete="current-password" />
      </label>
      {#if passwordError}<div class="error-box" role="alert">{passwordError}</div>{/if}
      <div class="inline">
        <button type="button" class="btn grow" onclick={() => (passwordOpen = false)}>{t('parent_return.cancel')}</button>
        <button class="btn primary grow" use:pending={{ busy, disabled: !password }}>{t('parent_return.submit')}</button>
      </div>
    </form>
  </Sheet>
{/if}

<style>
  .grow {
    flex: 1;
  }
</style>
