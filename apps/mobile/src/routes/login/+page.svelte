<script lang="ts">
  import type { SessionDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { api } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import LanguagePicker from '#lib/components/LanguagePicker.svelte';
  import PasswordInput from '#lib/components/PasswordInput.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';
  import { leaveIfSignedIn } from '#lib/guards.svelte.js';

  leaveIfSignedIn();

  let email = $state('');
  let password = $state('');
  let error = $state('');
  let busy = $state(false);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    error = '';
    busy = true;
    try {
      const s = await api.post<SessionDto>('/v1/auth/login', { email, password }, { public: true });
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
  <BackHeader title={t('login.title')} back="/welcome">
    {#snippet action()}<LanguagePicker compact />{/snippet}
  </BackHeader>
  <form class="stack" onsubmit={submit}>
    <label class="field">
      <span>{t('auth.email_label')}</span>
      <input type="email" bind:value={email} required autocomplete="email" />
    </label>
    <label class="field">
      <span>{t('auth.password_label')}</span>
      <PasswordInput bind:value={password} autocomplete="current-password" />
    </label>
    {#if error}<div class="error-box" role="alert">{error}</div>{/if}
    <button class="btn primary block" use:pending={busy}>{t('login.submit')}</button>
  </form>
  <a class="btn ghost block" href={email ? `/forgot?email=${encodeURIComponent(email)}` : '/forgot'}>{t('login.forgot_button')}</a>
  <p class="muted small">{t('login.reset_hint')}</p>
</main>
