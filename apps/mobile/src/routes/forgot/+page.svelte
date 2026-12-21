<script lang="ts">
  import type { SessionDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import PasswordInput from '#lib/components/PasswordInput.svelte';
  import { t, tHtml } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';

  let step = $state<'email' | 'code'>('email');
  let email = $state(page.url.searchParams.get('email') ?? '');
  let code = $state('');
  let password = $state('');
  let password2 = $state('');
  let error = $state('');
  let busy = $state(false);
  const SENDER = 'noreply@stillestormstudio.com';

  async function sendCode(e?: SubmitEvent) {
    e?.preventDefault();
    if (busy) return;
    error = '';
    busy = true;
    try {
      await api.post('/v1/auth/forgot', { email }, { public: true });
      step = 'code';
    } catch (err) {
      error = errorMessage(err);
    } finally {
      busy = false;
    }
  }

  async function reset(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    error = '';
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      error = t('auth.code_six_digits');
      return;
    }
    if (password.length < 8) {
      error = t('auth.password_too_short');
      return;
    }
    if (password !== password2) {
      error = t('auth.passwords_differ');
      return;
    }
    busy = true;
    try {
      const s = await api.post<SessionDto>('/v1/auth/reset', { email, code: digits, newPassword: password }, { public: true });
      await session.signIn(s);
      await goto(session.home(), { replace: true });
    } catch (err) {
      error = errorMessage(err);
    } finally {
      busy = false;
    }
  }
</script>

<main class="screen no-tabs auth">
  <BackHeader title={t('forgot.title')} back="/login" />

  {#if step === 'email'}
    <p class="muted">{t('forgot.intro')}</p>
    <form class="stack" onsubmit={sendCode}>
      <label class="field">
        <span>{t('auth.email_label')}</span>
        <input type="email" bind:value={email} required autocomplete="email" />
      </label>
      {#if error}<div class="error-box" role="alert">{error}</div>{/if}
      <button class="btn primary block" use:pending={busy}>{t('forgot.send_code')}</button>
    </form>
  {:else}
    <p>{@html tHtml('forgot.code_sent', { email })}</p>
    <form class="stack" onsubmit={reset}>
      <input
        class="code-input"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="7"
        placeholder={t('join.code_placeholder')}
        bind:value={code}
        aria-label={t('auth.code_input_aria')}
      />
      <label class="field">
        <span>{t('auth.new_password_label')}</span>
        <PasswordInput bind:value={password} minlength={8} autocomplete="new-password" />
        <span class="hint">{t('auth.password_hint')}</span>
      </label>
      <label class="field">
        <span>{t('auth.repeat_new_password_label')}</span>
        <PasswordInput bind:value={password2} minlength={8} autocomplete="new-password" />
      </label>
      {#if error}<div class="error-box" role="alert">{error}</div>{/if}
      <button class="btn primary block" use:pending={busy}>{t('forgot.submit')}</button>
    </form>
    <button class="btn ghost block" type="button" onclick={() => sendCode()} disabled={busy}>{t('forgot.resend')}</button>
  {/if}

  <p class="muted small">{t('forgot.sender_hint', { sender_email: SENDER })}</p>
</main>

<style>
  .code-input {
    text-align: center;
    font-size: 2rem;
    letter-spacing: 0.3em;
    font-variant-numeric: tabular-nums;
    min-height: 64px;
  }
</style>
