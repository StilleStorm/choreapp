<script lang="ts">
  import type { InviteInfoDto, SessionDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api, ApiFailure } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import LanguagePicker from '#lib/components/LanguagePicker.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import PasswordInput from '#lib/components/PasswordInput.svelte';
  import { i18n, t, tHtml } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { inviteTokenFrom, isNative, scanQr } from '#lib/native.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';

  let ref = $state<{ token?: string; code?: string } | null>(null);
  let info = $state<InviteInfoDto | null>(null);
  let code = $state('');
  let name = $state('');
  let email = $state('');
  let password = $state('');
  let password2 = $state('');
  let error = $state('');
  /** One request at a time: a child tapping again while the server is slow hit the rate limit. */
  const busy = new Busy();
  /** A child already logged in is adding another home (mum's, dad's, grandparents'). */
  const addingHome = !!session.me && !session.isParent;
  /** Came from "Drugi rodzic? Mam kod" on the welcome screen: a second parent or guardian. */
  const asParent = page.url.searchParams.get('as') === 'parent';
  // Logged in and not here on purpose ("Dodaj kolejny dom" or a scanned QR link), e.g. Back from home.
  if (session.me && !page.url.searchParams.has('add') && !page.url.searchParams.has('t')) {
    void goto(session.home(), { replace: true });
  }
  /** Joining a family this phone is already in makes a second, empty profile there. */
  const alreadyHere = $derived(info?.kind === 'join' && session.homes.list.some((h) => h.familyName === info!.familyName));

  $effect(() => {
    const token = page.url.searchParams.get('t');
    if (token && !ref) void busy.runSolo(() => inspect({ token }), 'code');
  });

  /** Too many wrong codes from this network (the whole household shares it): say how long to wait. */
  function joinError(e: unknown): string {
    if (e instanceof ApiFailure && e.code === 'too_many_attempts') {
      return t('join.too_many_attempts');
    }
    return errorMessage(e);
  }

  async function inspect(r: { token?: string; code?: string }) {
    error = '';
    try {
      info = await api.post<InviteInfoDto>('/v1/invites/inspect', r, { public: true });
      ref = r;
    } catch (e) {
      error = joinError(e);
    }
  }

  /** Busy from opening the camera until the code is checked (no second scanner, no second request). */
  const scan = () => busy.runSolo(scanAndInspect, 'scan');
  async function scanAndInspect() {
    error = '';
    try {
      const text = await scanQr();
      if (!text) return;
      const token = inviteTokenFrom(text);
      if (!token) {
        error = t('join.not_invite_code');
        return;
      }
      await inspect({ token });
    } catch (e) {
      error =
        e instanceof Error && e.message === 'scanner_installing'
          ? t('join.scanner_installing')
          : t('join.scanner_failed');
    }
  }

  function submitCode(e: SubmitEvent) {
    e.preventDefault();
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      error = t('auth.code_six_digits');
      return;
    }
    void busy.runSolo(() => inspect({ code: digits }), 'code');
  }

  function redeem(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doRedeem);
  }
  async function doRedeem() {
    if (!ref || !info) return;
    error = '';
    if ((info.kind === 'reset' || (info.kind === 'join' && info.role === 'parent')) && password.length < 8) {
      error = t('auth.password_too_short');
      return;
    }
    if ((info.kind === 'reset' || (info.kind === 'join' && info.role === 'parent')) && password !== password2) {
      error = t('auth.passwords_differ');
      return;
    }
    try {
      const s = await api.post<SessionDto>(
        '/v1/invites/redeem',
        {
          ...ref,
          // Used when a new member joins; an existing one keeps their own language.
          locale: i18n.locale,
          ...(info.kind === 'join' ? { name } : {}),
          ...(info.kind === 'join' && info.role === 'parent' ? { email, password } : {}),
          ...(info.kind === 'reset' ? { password } : {}),
        },
        { public: true },
      );
      await session.signIn(s);
      await goto(session.home(), { replace: true });
    } catch (err) {
      error = joinError(err);
      // The code died meanwhile (expired, used on another phone): back to entering a new one.
      if (err instanceof ApiFailure && (err.code === 'invite_expired' || err.code === 'invite_invalid')) {
        info = null;
        ref = null;
        code = '';
      }
    }
  }
</script>

<main class="screen no-tabs auth">
  <BackHeader title={t(info ? (info.kind === 'reset' ? 'join.title_reset' : 'join.title_welcome') : addingHome ? 'join.title_add_home' : asParent ? 'join.title_as_parent' : 'join.title_default')} back={addingHome ? '/child/profile' : '/welcome'}>
    <!-- Before login only: a signed-in child adding a home keeps the account's language. -->
    {#snippet action()}{#if !session.me}<LanguagePicker compact />{/if}{/snippet}
  </BackHeader>

  {#if !info}
    {#if addingHome}
      <p class="muted">{t('join.intro_add_home')}</p>
    {:else if asParent}
      <p class="muted">{t('join.intro_as_parent')}</p>
    {:else}
      <p class="muted">{t('join.intro_child')}</p>
    {/if}
    {#if isNative}
      <button class="btn primary block big" onclick={scan} use:pending={{ busy: busy.is('scan'), disabled: busy.on }}>
        <Icon name="qr" size={28} /> {t('join.scan_button')}
      </button>
      <p class="center muted small">{t('join.or_type_code')}</p>
    {/if}
    <form class="stack" onsubmit={submitCode}>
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
      <button class="btn block" class:primary={!isNative} use:pending={{ busy: busy.is('code'), disabled: busy.on }}>{t('join.next_button')}</button>
    </form>
  {:else}
    <div class="card family">
      <span class="muted small">{t('join.family_label')}</span>
      <strong>{info.familyName}</strong>
    </div>
    {#if alreadyHere}
      <p class="error-box">{t('join.already_here_warning', { family_name: info.familyName })}</p>
    {/if}

    <form class="stack" onsubmit={redeem}>
      {#if info.kind === 'join' && info.role === 'child'}
        <label class="field">
          <span>{t('join.child_name_label')}</span>
          <input type="text" bind:value={name} required maxlength="40" autocomplete="off" />
          <span class="hint muted small">{t('join.child_name_hint')}</span>
        </label>
        <p class="muted small">{t('join.avatar_later')}</p>
      {:else if info.kind === 'join'}
        <p class="muted">{t('join.parent_intro')}</p>
        <label class="field">
          <span>{t('auth.your_name_label')}</span>
          <input type="text" bind:value={name} required maxlength="40" />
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
      {:else if info.kind === 'reconnect'}
        <p>{@html tHtml('join.reconnect_intro', { name: info.memberName ?? '' })}</p>
        {#if info.addDevice}
          <p class="muted small">{t('join.reconnect_add_device')}</p>
        {:else}
          <p class="muted small">{t('join.reconnect_replace_device')}</p>
        {/if}
      {:else}
        <p>{@html tHtml('join.reset_intro', { name: info.memberName ?? '' })}</p>
        <label class="field">
          <span>{t('auth.new_password_label')}</span>
          <PasswordInput bind:value={password} minlength={8} autocomplete="new-password" />
        </label>
        <label class="field">
          <span>{t('auth.repeat_new_password_label')}</span>
          <PasswordInput bind:value={password2} minlength={8} autocomplete="new-password" />
        </label>
      {/if}
      {#if error}<div class="error-box" role="alert">{error}</div>{/if}
      <button class="btn primary block" use:pending={busy.on}>
        {t(info.kind === 'reset' ? 'join.submit_reset' : info.kind === 'reconnect' ? 'join.submit_reconnect' : 'join.submit_join')}
      </button>
    </form>
  {/if}

  {#if error && !info}<div class="error-box" role="alert">{error}</div>{/if}
</main>

<style>
  .big {
    min-height: 72px;
    font-size: 1.15rem;
  }
  .code-input {
    text-align: center;
    font-size: 2rem;
    letter-spacing: 0.3em;
    font-variant-numeric: tabular-nums;
    min-height: 64px;
  }
  .family {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
</style>
