<script lang="ts">
  import type { SessionDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { api, PRIVACY_URL } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import LanguagePicker from '#lib/components/LanguagePicker.svelte';
  import PasswordInput from '#lib/components/PasswordInput.svelte';
  import { i18n, t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';
  import { leaveIfSignedIn } from '#lib/guards.svelte.js';

  leaveIfSignedIn();

  let familyName = $state('');
  let parentName = $state('');
  let email = $state('');
  let password = $state('');
  let password2 = $state('');
  let error = $state('');
  let busy = $state(false);
  /** The sentence carries the link as <link>…</link>: text before, link text, text after. */
  const consent = $derived(t('register.privacy_consent').split(/<\/?link>/));

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    error = '';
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
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Warsaw';
      const s = await api.post<SessionDto>('/v1/auth/register', { familyName, parentName, email, password, timezone, locale: i18n.locale }, { public: true });
      await session.signIn(s);
      await goto('/parent', { replace: true });
    } catch (err) {
      error = errorMessage(err);
    } finally {
      busy = false;
    }
  }
</script>

<main class="screen no-tabs auth">
  <BackHeader title={t('register.title')} back="/welcome">
    {#snippet action()}<LanguagePicker compact />{/snippet}
  </BackHeader>
  <p class="muted">{t('register.intro')}</p>
  <form class="stack" onsubmit={submit}>
    <label class="field">
      <span>{t('register.family_name_label')}</span>
      <input type="text" bind:value={familyName} placeholder={t('register.family_name_placeholder')} required maxlength="40" />
    </label>
    <label class="field">
      <span>{t('auth.your_name_label')}</span>
      <input type="text" bind:value={parentName} placeholder={t('register.parent_name_placeholder')} required maxlength="40" autocomplete="given-name" />
    </label>
    <label class="field">
      <span>{t('auth.email_label')}</span>
      <input type="email" bind:value={email} required autocomplete="email" />
    </label>
    <label class="field">
      <span>{t('auth.password_label')}</span>
      <PasswordInput bind:value={password} minlength={8} autocomplete="new-password" />
      <span class="hint">{t('auth.password_hint')}</span>
    </label>
    <label class="field">
      <span>{t('auth.repeat_password_label')}</span>
      <PasswordInput bind:value={password2} minlength={8} autocomplete="new-password" />
    </label>
    {#if error}<div class="error-box" role="alert">{error}</div>{/if}
    <button class="btn primary block" use:pending={busy}>{t('register.submit')}</button>
    <p class="muted small">
      {consent[0]}<a href={PRIVACY_URL} target="_blank" rel="noopener">{consent[1]}</a>{consent[2]}
    </p>
  </form>
</main>
