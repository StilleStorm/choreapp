<script lang="ts">
  import { showSupport, supportLabel, supportUrl } from '#lib/support.js';
  import type { FamilyDto, ItemDto, MemberDto, Role } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import AvatarPicker from '#lib/components/AvatarPicker.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import InviteSheet from '#lib/components/InviteSheet.svelte';
  import LanguagePicker from '#lib/components/LanguagePicker.svelte';
  import PasswordInput from '#lib/components/PasswordInput.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import ThemeAvatarGrid from '#lib/components/ThemeAvatarGrid.svelte';
  import { deviceStatus, devices, metaJoin } from '#lib/format.js';
  import { i18n, intlTag, t, tHtml } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { quietHoursForm } from '#lib/quietHours.js';
  import { session } from '#lib/session.svelte.js';
  import { ADULT_THEMES, NEUTRAL, themeTitle } from '#lib/themes/pickable.js';
  import { selfUpdates } from '#lib/update.svelte.js';

  /** Requests in flight, one per sheet/form (keys below); a second tap is ignored. */
  const busy = new Busy();

  // Invite sheet
  let inviteOpen = $state(false);
  let inviteRole = $state<Role>('child');
  let inviteMember = $state<MemberDto | null>(null);
  let inviteAddDevice = $state(false);
  function openInvite(role: Role, member: MemberDto | null = null, addDevice = false) {
    inviteRole = role;
    inviteMember = member;
    inviteAddDevice = addDevice;
    memberOpen = false;
    addChildOpen = false;
    inviteOpen = true;
  }

  /** The child's own devices (an adult's phone switched into the account doesn't count). */
  function deviceCount(m: MemberDto): number {
    return m.devices ?? (m.connected ? 1 : 0);
  }

  // "Dodaj dziecko": with their own phone (a code) or without one (created right away, uses this phone).
  let addChildOpen = $state(false);
  let addChildStep = $state<'choose' | 'name' | 'created'>('choose');
  let newChildName = $state('');
  let newChild = $state<MemberDto | null>(null);
  let addChildError = $state('');
  function openAddChild() {
    addChildStep = 'choose';
    newChildName = '';
    newChild = null;
    addChildError = '';
    addChildOpen = true;
  }
  // "Dodaj dziecko" on the Dzieci tab comes here with ?add=child: open the sheet
  // once and drop the parameter, so going back doesn't open it again.
  $effect(() => {
    if (page.url.searchParams.get('add') !== 'child') return;
    openAddChild();
    void goto('/parent/settings', { replaceState: true });
  });
  function createChild(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doCreateChild, 'addChild');
  }
  async function doCreateChild() {
    addChildError = '';
    try {
      newChild = await api.post<MemberDto>('/v1/members', { name: newChildName.trim() });
      await session.refresh();
      addChildStep = 'created';
    } catch (err) {
      addChildError = errorMessage(err);
    }
  }
  const swapToNewChild = () => busy.run(doSwapToNewChild, 'addChild');
  async function doSwapToNewChild() {
    if (!newChild) return;
    addChildError = '';
    try {
      await session.swapToChild(newChild.id);
      addChildOpen = false;
    } catch (err) {
      addChildError = errorMessage(err);
    }
  }

  // Member sheet
  let memberOpen = $state(false);
  let selected = $state<MemberDto | null>(null);
  let editName = $state('');
  let avatarBlob = $state<Blob | null>(null);
  let memberError = $state('');
  let confirmRemove = $state(false);
  /** "Przenieś na nowy telefon" asks first when the child's other devices would be logged out. */
  let confirmMove = $state(false);
  function openMember(m: MemberDto) {
    selected = m;
    editName = m.name;
    avatarBlob = null;
    memberError = '';
    confirmRemove = false;
    confirmMove = false;
    memberOpen = true;
  }
  function moveToNewPhone() {
    if (!selected) return;
    if (deviceCount(selected) > 0 && !confirmMove) confirmMove = true;
    else openInvite('child', selected, false);
  }
  const isMe = $derived(selected?.id === session.me?.id);
  /** Children are everyone's; other adults are managed by the family administrator. */
  const canEdit = $derived(isMe || selected?.role === 'child' || session.isAdmin);

  const saveMember = () => busy.run(doSaveMember, 'member');
  async function doSaveMember() {
    if (!selected) return;
    memberError = '';
    try {
      if (editName.trim() && editName.trim() !== selected.name) {
        if (isMe) await api.patch('/v1/me', { name: editName.trim() });
        else await api.patch(`/v1/members/${selected.id}`, { name: editName.trim() });
      }
      if (isMe && avatarBlob) await api.upload('/v1/me/avatar', avatarBlob);
      await session.refresh();
      memberOpen = false;
    } catch (e) {
      memberError = errorMessage(e);
    }
  }

  // Language: the adult's own, and each child's (in the child's sheet).
  /** Translators hear about mistakes by e-mail; the subject is for the developers, not translated. */
  const reportHref = $derived(`mailto:hello@stillestormstudio.com?subject=${encodeURIComponent(`[Zadania] Translation: ${i18n.locale}`)}`);
  async function setMyLanguage(code: string) {
    await session.setLanguage(code);
    themeAvatars = []; // their names came in the previous language
  }
  async function setChildLanguage(child: MemberDto, code: string) {
    await session.setMemberLanguage(child.id, code);
    if (selected?.id === child.id) selected = session.member(child.id) ?? selected;
  }

  /**
   * Sharing notebook pages: a child's setting that only adults change (any
   * adult, like the rest of a child's profile). Off by default; saved at once.
   */
  async function setNotebookShare(child: MemberDto, box: HTMLInputElement) {
    const on = box.checked;
    memberError = '';
    await busy.run(async () => {
      try {
        await api.patch<MemberDto>(`/v1/members/${child.id}`, { notebookShare: on });
        await session.refresh();
        if (selected?.id === child.id) selected = session.member(child.id) ?? selected;
      } catch (e) {
        box.checked = !on;
        memberError = errorMessage(e);
      }
    }, 'notebook-share');
  }

  // Theme avatars: adults may wear them too, instead of a photo.
  let avatarsOpen = $state(false);
  let themeAvatars = $state<ItemDto[]>([]);
  let avatarsError = $state('');
  async function openAvatars() {
    memberOpen = false;
    avatarsError = '';
    avatarsOpen = true;
    try {
      if (!themeAvatars.length) themeAvatars = await api.get<ItemDto[]>('/v1/avatars/themes');
    } catch (e) {
      avatarsError = errorMessage(e);
    }
  }
  const wearAvatar = (itemId: string | null) => busy.run(() => doWearAvatar(itemId), 'wear');
  async function doWearAvatar(itemId: string | null) {
    avatarsError = '';
    try {
      await api.put('/v1/me/appearance', { avatarItemId: itemId, frameItemId: session.me?.frameItemId ?? null });
      await session.refresh();
      avatarsOpen = false;
    } catch (e) {
      avatarsError = errorMessage(e);
    }
  }

  const removeMember = () => busy.run(doRemoveMember, 'member');
  async function doRemoveMember() {
    if (!selected) return;
    try {
      await api.del(`/v1/members/${selected.id}`);
      await session.refresh();
      memberOpen = false;
    } catch (e) {
      memberError = errorMessage(e);
    }
  }

  // Own login (e-mail, password)
  let loginOpen = $state(false);
  let loginKind = $state<'email' | 'password'>('email');
  let currentPassword = $state('');
  let newEmail = $state('');
  let newPassword = $state('');
  let newPassword2 = $state('');
  let loginError = $state('');
  let loginDone = $state('');
  function openLogin(what: 'email' | 'password') {
    currentPassword = '';
    newEmail = what === 'email' ? (session.me?.email ?? '') : '';
    newPassword = '';
    newPassword2 = '';
    loginError = '';
    loginDone = '';
    loginKind = what;
    loginOpen = true;
  }

  function saveLogin(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doSaveLogin, 'login');
  }
  async function doSaveLogin() {
    loginError = '';
    if (loginKind === 'password' && newPassword.length < 8) {
      loginError = t('parent_settings.err_password_too_short');
      return;
    }
    if (loginKind === 'password' && newPassword !== newPassword2) {
      loginError = t('parent_settings.err_passwords_differ');
      return;
    }
    try {
      if (loginKind === 'email') {
        await api.post('/v1/me/email', { currentPassword, newEmail: newEmail.trim() });
        await session.refresh();
        loginDone = t('parent_settings.email_changed');
      } else {
        await api.post('/v1/me/password', { currentPassword, newPassword });
        loginDone = t('parent_settings.password_changed');
      }
    } catch (err) {
      loginError = errorMessage(err);
    }
  }

  /** Adults the administrator can hand the role to (the role is per family). */
  const otherAdults = $derived(session.parents.filter((m) => m.id !== session.me?.id));

  // Hand the administrator role to another adult
  let adminOpen = $state(false);
  let adminTarget = $state('');
  let adminPassword = $state('');
  let adminError = $state('');
  function openAdmin() {
    adminTarget = otherAdults[0]?.id ?? '';
    adminPassword = '';
    adminError = '';
    adminOpen = true;
  }
  function transferAdmin(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doTransferAdmin, 'admin');
  }
  async function doTransferAdmin() {
    adminError = '';
    try {
      await api.post('/v1/family/admin', { memberId: adminTarget, currentPassword: adminPassword });
      await session.refresh();
      adminOpen = false;
    } catch (err) {
      adminError = errorMessage(err);
    }
  }

  // An adult deletes their own account; the administrator can only delete the whole family
  // (or hand the role on first, in its own sheet, and then delete their account).
  let logoutOpen = $state(false);
  const logout = () =>
    busy.run(async () => {
      try {
        await session.signOut();
      } finally {
        logoutOpen = false;
      }
    }, 'logout');

  let deleteOpen = $state(false);
  let deleteMode = $state<'me' | 'family'>('me');
  let deletePassword = $state('');
  let deleteConfirmName = $state('');
  const deleteNameOk = $derived(
    deleteMode !== 'family' || deleteConfirmName.trim().toLocaleLowerCase(intlTag()) === (session.family?.name ?? '').trim().toLocaleLowerCase(intlTag()),
  );
  let deleteError = $state('');
  function openDelete() {
    deleteMode = session.isAdmin ? 'family' : 'me';
    deletePassword = '';
    deleteConfirmName = '';
    deleteError = '';
    deleteOpen = true;
  }

  function deleteAccount(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doDeleteAccount, 'delete');
  }
  async function doDeleteAccount() {
    deleteError = '';
    try {
      await api.post(deleteMode === 'family' ? '/v1/family/delete' : '/v1/me/delete', { currentPassword: deletePassword });
      deleteOpen = false;
      // The server has already ended every session.
      await session.signOut(false);
    } catch (err) {
      deleteError = errorMessage(err);
    }
  }

  // A child without a phone uses this phone: switch into their account.
  let swapOpen = $state(false);
  let swapError = $state('');
  let swapBusy = $state('');
  function openSwap() {
    swapError = '';
    swapOpen = true;
  }
  async function swapTo(m: MemberDto) {
    if (swapBusy) return;
    swapError = '';
    swapBusy = m.id;
    try {
      await session.swapToChild(m.id);
      swapOpen = false;
    } catch (err) {
      swapError = errorMessage(err);
    } finally {
      swapBusy = '';
    }
  }

  // Family settings
  const f = session.family!;
  let familyName = $state(f.name);
  // Off is stored as the same start and end: the fields then start at 22:00–07:00.
  const quiet = quietHoursForm(f.quietFrom, f.quietTo);
  let quietFrom = $state(quiet.from);
  let quietTo = $state(quiet.to);
  let reminderTime = $state(f.reminderTime);
  let quietEnabled = $state(quiet.enabled);
  let saved = $state(false);
  let settingsError = $state('');

  function saveSettings(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doSaveSettings, 'settings');
  }
  async function doSaveSettings() {
    saved = false;
    settingsError = '';
    // The same start and end means "no quiet hours" to the server.
    if (quietEnabled && quietFrom === quietTo) {
      settingsError = t('parent_settings.err_quiet_hours_same');
      return;
    }
    try {
      await api.patch<FamilyDto>('/v1/family', {
        name: familyName.trim(),
        quietFrom: quietEnabled ? quietFrom : '00:00',
        quietTo: quietEnabled ? quietTo : '00:00',
        reminderTime,
      });
      await session.refresh();
      saved = true;
    } catch (err) {
      settingsError = errorMessage(err);
    }
  }
</script>

<main class="screen">
  <header class="screen-header">
    <div>
      <h1>{t('parent_settings.title')}</h1>
      <p class="sub">{t('parent_settings.family_subtitle', { family_name: session.family?.name ?? '' })}</p>
    </div>
  </header>

  <section class="section">
    <h2 class="section-title">{t('parent_settings.section_children')}</h2>
    <div class="list">
      {#each session.children as m (m.id)}
        <button class="row member" onclick={() => openMember(m)}>
          <Avatar name={m.name} url={m.avatarUrl} frameUrl={m.frameUrl} />
          <span class="grow">
            <span class="title">{m.name}</span>
            <span class="meta">{deviceStatus(deviceCount(m))}</span>
          </span>
          <Icon name="chevron" size={20} />
        </button>
      {:else}
        <p class="empty">{t('parent_settings.no_children')}</p>
      {/each}
    </div>
    <button class="btn primary block" onclick={openAddChild}><Icon name="plus" /> {t('parent_settings.add_child')}</button>
  </section>

  <section class="section">
    <h2 class="section-title">{t('parent_settings.section_adults')}</h2>
    <div class="list">
      {#each session.parents as m (m.id)}
        <button class="row member" onclick={() => openMember(m)}>
          <Avatar name={m.name} url={m.avatarUrl} />
          <span class="grow">
            <span class="title">{m.id === session.me?.id ? t('parent_settings.you_suffix', { name: m.name }) : m.name}</span>
            <span class="meta">{metaJoin([m.id === session.family?.adminMemberId && t('parent_settings.admin_label'), m.email])}</span>
          </span>
          <Icon name="chevron" size={20} />
        </button>
      {/each}
    </div>
    <button class="btn block" onclick={() => openInvite('parent')}><Icon name="plus" /> {t('parent_settings.add_adult_button')}</button>
    {#if session.isAdmin && otherAdults.length > 0}
      <button class="btn ghost block" onclick={openAdmin}><Icon name="key" /> {t('parent_settings.transfer_admin')}</button>
    {/if}
  </section>

  {#if session.isAdmin}
    <form class="section" onsubmit={saveSettings}>
      <h2 class="section-title">{t('parent_settings.section_family')}</h2>
      <div class="card stack">
        <label class="field">
          <span>{t('parent_settings.family_name_label')}</span>
          <input type="text" bind:value={familyName} maxlength="40" required />
        </label>
        <label class="field">
          <span>{t('parent_settings.reminder_label')}</span>
          <input type="time" bind:value={reminderTime} required />
          <span class="hint">{t('parent_settings.reminder_hint')}</span>
        </label>
        <label class="inline switch-row">
          <span class="grow">{t('parent_settings.quiet_hours_label')}</span>
          <span class="switch">
            <input type="checkbox" bind:checked={quietEnabled} />
            <span></span>
          </span>
        </label>
        {#if quietEnabled}
          <div class="inline times">
            <label class="field"><span>{t('parent_settings.quiet_from_label')}</span><input type="time" bind:value={quietFrom} required /></label>
            <label class="field"><span>{t('parent_settings.quiet_to_label')}</span><input type="time" bind:value={quietTo} required /></label>
          </div>
          <span class="hint muted small">{t('parent_settings.quiet_hours_hint')}</span>
        {/if}
        {#if settingsError}<div class="error-box">{settingsError}</div>{/if}
        <button class="btn primary" use:pending={busy.is('settings')}>{saved ? t('parent_settings.saved_button') : t('parent_settings.save_button')}</button>
      </div>
    </form>
  {/if}

  <section class="section">
    <h2 class="section-title">{t('parent_settings.section_account')}</h2>
    <div class="list">
      <button class="row member" onclick={() => openLogin('email')}>
        <Icon name="edit" />
        <span class="grow">
          <span class="title">{t('parent_settings.change_email')}</span>
          {#if session.me?.email}<span class="meta">{session.me.email}</span>{/if}
        </span>
        <Icon name="chevron" size={20} />
      </button>
      <button class="row member" onclick={() => openLogin('password')}>
        <Icon name="key" />
        <span class="grow title">{t('parent_settings.change_password')}</span>
        <Icon name="chevron" size={20} />
      </button>
      {#if session.children.length > 0}
        <button class="row member" onclick={openSwap}>
          <Icon name="phone" />
          <span class="grow">
            <span class="title">{t('parent_settings.switch_to_child')}</span>
            <span class="meta">{t('parent_settings.switch_to_child_sub')}</span>
          </span>
          <Icon name="chevron" size={20} />
        </button>
      {/if}
      <a class="row member" href="/parent/settings/theme">
        <Icon name="palette" />
        <span class="grow">
          <span class="title">{t('parent_settings.app_look')}</span>
          <span class="meta">{themeTitle(ADULT_THEMES.find((x) => x.id === session.me?.theme)?.id ?? NEUTRAL.id)}</span>
        </span>
        <Icon name="chevron" size={20} />
      </a>
      <LanguagePicker value={session.me?.locale ?? i18n.locale} onpick={setMyLanguage}>
        <!-- Adults only (a link out of the app), like the contact address in "O aplikacji". -->
        <a class="btn ghost small" href={reportHref}>{t('lang.report_error')}</a>
      </LanguagePicker>
      {#if selfUpdates}
        <a class="row member" href="/update">
          <Icon name="download" />
          <span class="grow title">{t('parent_settings.app_version')}</span>
          <Icon name="chevron" size={20} />
        </a>
      {/if}
      {#if showSupport}
        <a class="row member" href={supportUrl()} target="_blank" rel="noopener">
          <Icon name="heart" />
          <span class="grow title">{supportLabel()}<span class="muted small support-sub">{t('parent_settings.support_sub')}</span></span>
          <Icon name="chevron" size={20} />
        </a>
      {/if}
      <a class="row member" href="/about">
        <Icon name="info" />
        <span class="grow title">{t('parent_settings.about')}</span>
        <Icon name="chevron" size={20} />
      </a>
    </div>
  </section>

  <!-- Logout has its own spot away from the other rows and asks first: it used to get tapped by accident. -->
  <section class="section separate">
    <div class="list">
      <button class="row member" onclick={() => (logoutOpen = true)}>
        <Icon name="logout" />
        <span class="grow title">{t('parent_settings.logout')}</span>
      </button>
    </div>
  </section>

  <!-- Kept apart from "Wyloguj się" so it is not tapped by mistake; the sheet still asks for confirmation. -->
  <section class="section danger-zone">
    <div class="list">
      <button class="row member danger-text" onclick={() => openDelete()}>
        <Icon name="trash" />
        <span class="grow title">{session.isAdmin ? t('parent_settings.delete_family') : t('parent_settings.delete_account')}</span>
      </button>
    </div>
  </section>
</main>

<InviteSheet
  bind:open={inviteOpen}
  role={inviteRole}
  memberId={inviteMember?.id ?? null}
  memberName={inviteMember?.name ?? null}
  addDevice={inviteAddDevice}
/>

<Sheet bind:open={addChildOpen} title={t('parent_settings.add_child')}>
  {#if addChildStep === 'choose'}
    <p class="muted small">{t('parent_settings.add_child_question')}</p>
    <div class="list">
      <button class="row member" onclick={() => openInvite('child')}>
        <Icon name="qr" />
        <span class="grow">
          <span class="title">{t('parent_settings.has_phone')}</span>
          <span class="meta">{t('parent_settings.has_phone_sub')}</span>
        </span>
        <Icon name="chevron" size={20} />
      </button>
      <button class="row member" onclick={() => (addChildStep = 'name')}>
        <Icon name="user" />
        <span class="grow">
          <span class="title">{t('parent_settings.no_phone')}</span>
          <span class="meta">{t('parent_settings.no_phone_sub')}</span>
        </span>
        <Icon name="chevron" size={20} />
      </button>
    </div>
  {:else if addChildStep === 'name'}
    <form class="stack" onsubmit={createChild}>
      <label class="field">
        <span>{t('parent_settings.child_name_label')}</span>
        <input type="text" bind:value={newChildName} required maxlength="40" autocomplete="off" />
        <span class="hint muted small">{t('parent_settings.nickname_hint')}</span>
      </label>
      <p class="muted small">{t('parent_settings.add_child_no_phone_info')}</p>
      {#if addChildError}<div class="error-box" role="alert">{addChildError}</div>{/if}
      <div class="inline">
        <button type="button" class="btn grow" onclick={() => (addChildStep = 'choose')}>{t('parent_settings.back_button')}</button>
        <button class="btn primary grow" use:pending={{ busy: busy.is('addChild'), disabled: !newChildName.trim() }}>{t('parent_settings.add_button')}</button>
      </div>
    </form>
  {:else if newChild}
    <div class="created">
      <Avatar name={newChild.name} url={newChild.avatarUrl} size={72} />
      <p>{t('parent_settings.child_added', { name: newChild.name })}</p>
      <p class="muted small">{t('parent_settings.child_added_hint', { device_status: deviceStatus(0) })}</p>
    </div>
    {#if addChildError}<div class="error-box" role="alert">{addChildError}</div>{/if}
    <button class="btn primary block" onclick={swapToNewChild} use:pending={busy.is('addChild')}>
      <Icon name="phone" /> {t('parent_settings.switch_now_button')}
    </button>
    <button class="btn block" onclick={() => (addChildOpen = false)}>{t('parent_settings.close_button')}</button>
  {/if}
</Sheet>

<Sheet bind:open={memberOpen} title={selected?.name}>
  {#if selected}
    {#if isMe && selected.role === 'parent'}
      <!-- Photos are for adults only; children use avatars (Google Play Families policy). -->
      <AvatarPicker name={editName || selected.name} currentUrl={selected.avatarUrl} bind:blob={avatarBlob} />
      <div class="center"><button type="button" class="btn ghost small" onclick={openAvatars}><Icon name="user" size={18} /> {t('parent_settings.choose_avatar_button')}</button></div>
    {/if}
    {#if canEdit}
      <label class="field">
        <span>{selected.role === 'child' ? t('parent_settings.name_label_child') : t('parent_settings.name_label_adult')}</span>
        <input type="text" bind:value={editName} maxlength="40" autocomplete="off" />
        {#if selected.role === 'child'}<span class="hint muted small">{t('parent_settings.nickname_hint')}</span>{/if}
      </label>
      <button class="btn primary block" onclick={saveMember} use:pending={busy.is('member')}>{t('parent_settings.save_button')}</button>
    {:else}
      <p class="hint muted small">{t('parent_settings.others_edit_by_admin')}</p>
    {/if}
    {#if memberError}<div class="error-box">{memberError}</div>{/if}

    {#if selected.role === 'child'}
      {@const child = selected}
      <div class="list">
        <LanguagePicker value={child.locale ?? 'pl'} onpick={(code) => setChildLanguage(child, code)} />
      </div>
      <div class="share-setting">
        <label class="inline">
          <span class="grow">{t('parent_settings.notebook_share_label')}</span>
          <span class="switch">
            <input
              type="checkbox"
              checked={child.notebookShare === true}
              disabled={busy.is('notebook-share')}
              onchange={(e) => setNotebookShare(child, e.currentTarget)}
            />
            <span></span>
          </span>
        </label>
        <p class="hint muted small">{t('parent_settings.notebook_share_hint')}</p>
      </div>
      <p class="device-status"><Icon name="phone" size={18} /> {deviceStatus(deviceCount(selected))}</p>
      <button class="btn block" onclick={() => openInvite('child', selected, true)}>
        <Icon name="plus" /> {t('parent_settings.add_device_button')}
      </button>
      <p class="hint muted small">{t('parent_settings.add_device_hint')}</p>
      {#if confirmMove}
        <div class="error-box" role="alert">
          {t('parent_settings.move_confirm', { name: selected.name, devices: devices(deviceCount(selected)) })}
        </div>
        <div class="inline">
          <button class="btn grow" onclick={() => (confirmMove = false)}>{t('parent_settings.cancel_button')}</button>
          <button class="btn primary grow" onclick={moveToNewPhone}>{t('parent_settings.move_button')}</button>
        </div>
      {:else}
        <button class="btn block" onclick={moveToNewPhone}>
          <Icon name="phone" /> {t('parent_settings.move_to_new_phone')}
        </button>
        <p class="hint muted small">{t('parent_settings.move_hint')}</p>
      {/if}
    {:else if !isMe && session.isAdmin}
      <button class="btn block" onclick={() => openInvite('parent', selected)}>
        <Icon name="key" /> {t('parent_settings.password_reset_code')}
      </button>
    {/if}

    {#if !isMe && session.isAdmin}
      {#if confirmRemove}
        <div class="error-box">
          {#if selected.role === 'child'}
            {t('parent_settings.remove_child_confirm', { name: selected.name })}
          {:else}
            {t('parent_settings.remove_adult_confirm', { name: selected.name })}
          {/if}
        </div>
        <div class="inline">
          <button class="btn grow" onclick={() => (confirmRemove = false)}>{t('parent_settings.cancel_button')}</button>
          <button class="btn danger grow" onclick={removeMember} use:pending={busy.is('member')}>{t('parent_settings.remove_from_family')}</button>
        </div>
      {:else}
        <button class="btn ghost block danger-text" onclick={() => (confirmRemove = true)}>
          <Icon name="trash" size={20} /> {t('parent_settings.remove_from_family')}
        </button>
      {/if}
    {/if}
  {/if}
</Sheet>

<Sheet bind:open={swapOpen} title={t('parent_settings.switch_to_child')}>
  <p class="muted small">
    {t('parent_settings.switch_info')}
  </p>
  <div class="list">
    {#each session.children as m (m.id)}
      <button class="row member" onclick={() => swapTo(m)} disabled={!!swapBusy}>
        <Avatar name={m.name} url={m.avatarUrl} frameUrl={m.frameUrl} />
        <span class="grow title">{m.name}</span>
        {#if swapBusy === m.id}<BusyDuck inline size={24} delay={0} />{:else}<Icon name="chevron" size={20} />{/if}
      </button>
    {/each}
  </div>
  {#if swapError}<div class="error-box" role="alert">{swapError}</div>{/if}
</Sheet>

<Sheet bind:open={avatarsOpen} title={t('parent_settings.avatar_sheet_title')}>
  {#if avatarsError}<div class="error-box">{avatarsError}</div>{/if}
  {#if session.me}
    <ThemeAvatarGrid avatars={themeAvatars} theme={session.me.theme} selectedId={session.me.avatarItemId} onpick={(a) => wearAvatar(a.id)}>
      {#if session.me.avatarItemId}
        <button class="btn block" onclick={() => wearAvatar(null)} use:pending={busy.is('wear')}>{t('parent_settings.no_avatar_button')}</button>
      {/if}
    </ThemeAvatarGrid>
    {#if !themeAvatars.length && !avatarsError}<BusyDuck />{/if}
  {/if}
</Sheet>

<Sheet bind:open={loginOpen} title={loginKind === 'email' ? t('parent_settings.change_email') : t('parent_settings.change_password')}>
  {#if loginDone}
    <p>{loginDone}</p>
    <button class="btn primary block" onclick={() => (loginOpen = false)}>{t('parent_settings.close_button')}</button>
  {:else}
    <form class="stack" onsubmit={saveLogin}>
      {#if loginKind === 'email'}
        <label class="field">
          <span>{t('parent_settings.new_email_label')}</span>
          <input type="email" bind:value={newEmail} required autocomplete="email" />
        </label>
      {:else}
        <label class="field">
          <span>{t('parent_settings.new_password_label')}</span>
          <PasswordInput bind:value={newPassword} minlength={8} autocomplete="new-password" />
          <span class="hint">{t('parent_settings.new_password_hint')}</span>
        </label>
        <label class="field">
          <span>{t('parent_settings.repeat_password_label')}</span>
          <PasswordInput bind:value={newPassword2} minlength={8} autocomplete="new-password" />
        </label>
      {/if}
      <label class="field">
        <span>{t('parent_settings.current_password_label')}</span>
        <PasswordInput bind:value={currentPassword} autocomplete="current-password" />
      </label>
      {#if loginError}<div class="error-box" role="alert">{loginError}</div>{/if}
      <button class="btn primary block" use:pending={busy.is('login')}>{t('parent_settings.save_button')}</button>
    </form>
  {/if}
</Sheet>

<Sheet bind:open={adminOpen} title={t('parent_settings.transfer_admin')}>
  <form class="stack" onsubmit={transferAdmin}>
    <label class="field">
      <span>{t('parent_settings.new_admin_label')}</span>
      <select bind:value={adminTarget} required>
        {#each otherAdults as m (m.id)}<option value={m.id}>{m.email ? t('parent_settings.admin_option', { name: m.name, email: m.email }) : m.name}</option>{/each}
      </select>
    </label>
    <div class="error-box">
      {t('parent_settings.transfer_admin_warning', { name: session.member(adminTarget)?.name ?? t('parent_settings.this_person') })}
    </div>
    <label class="field">
      <span>{t('parent_settings.your_password_label')}</span>
      <PasswordInput bind:value={adminPassword} autocomplete="current-password" />
    </label>
    {#if adminError}<div class="error-box" role="alert">{adminError}</div>{/if}
    <div class="inline">
      <button type="button" class="btn grow" onclick={() => (adminOpen = false)}>{t('parent_settings.cancel_button')}</button>
      <button class="btn primary grow" use:pending={{ busy: busy.is('admin'), disabled: !adminPassword || !adminTarget }}>
        {t('parent_settings.transfer_admin_button')}
      </button>
    </div>
  </form>
</Sheet>

<Sheet bind:open={logoutOpen} title={t('parent_settings.logout_sheet_title')}>
  <div class="stack">
    <p class="muted">{t('parent_settings.logout_info')}</p>
    <div class="inline">
      <button type="button" class="btn grow" onclick={() => (logoutOpen = false)}>{t('parent_settings.cancel_button')}</button>
      <button type="button" class="btn danger grow" use:pending={busy.is('logout')} onclick={logout}>
        {t('parent_settings.logout')}
      </button>
    </div>
  </div>
</Sheet>

<Sheet bind:open={deleteOpen} title={deleteMode === 'family' ? t('parent_settings.delete_family_sheet_title') : t('parent_settings.delete_account')}>
  <form class="stack" onsubmit={deleteAccount}>
    <div class="error-box">
      {#if deleteMode === 'family'}
        {@html tHtml('parent_settings.delete_family_warning', { family_name: session.family?.name ?? '' })}
      {:else}
        {t('parent_settings.delete_account_warning')}
      {/if}
      <strong>{t('parent_settings.cannot_undo')}</strong>
    </div>
    {#if deleteMode === 'family' && otherAdults.length > 0}
      <p class="muted small">{t('parent_settings.leave_only_hint')}</p>
      <button
        type="button"
        class="btn ghost block"
        onclick={() => {
          deleteOpen = false;
          openAdmin();
        }}><Icon name="key" /> {t('parent_settings.transfer_admin')}</button
      >
    {/if}
    {#if deleteMode === 'family'}
      <label class="field">
        <span>{t('parent_settings.type_family_name_label', { family_name: session.family?.name ?? '' })}</span>
        <input type="text" bind:value={deleteConfirmName} required autocomplete="off" />
      </label>
    {/if}
    <label class="field">
      <span>{t('parent_settings.password_label')}</span>
      <PasswordInput bind:value={deletePassword} autocomplete="current-password" />
    </label>
    {#if deleteError}<div class="error-box" role="alert">{deleteError}</div>{/if}
    <div class="inline">
      <button type="button" class="btn grow" onclick={() => (deleteOpen = false)}>{t('parent_settings.cancel_button')}</button>
      <button class="btn danger grow" use:pending={{ busy: busy.is('delete'), disabled: !deletePassword || !deleteNameOk }}>
        {deleteMode === 'family' ? t('parent_settings.delete_family') : t('parent_settings.delete_account')}
      </button>
    </div>
  </form>
</Sheet>

<style>
  .support-sub {
    display: block;
    font-weight: 400;
  }
  .member {
    appearance: none;
    border: 0;
    background: none;
    width: 100%;
    text-align: left;
    font: inherit;
    color: inherit;
    text-decoration: none;
    cursor: pointer;
  }
  .member .grow {
    display: flex;
    flex-direction: column;
  }
  .times {
    flex-wrap: nowrap;
  }
  .times .field {
    flex: 1;
  }
  .grow {
    flex: 1;
  }
  .danger-text {
    color: var(--danger);
  }
  .separate,
  .danger-zone {
    margin-top: 24px;
  }
  /* The checkbox lines up with the first line of its label; the hint under the label. */
  /* The label, and the same on/off switch as the sticker packs (app.css), on the right. */
  .share-setting .inline,
  .switch-row {
    flex-wrap: nowrap;
    align-items: center;
    gap: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .share-setting .grow {
    flex: 1 1 auto;
    min-width: 0;
  }
  .share-setting .hint {
    margin: 2px 0 0;
  }
  .device-status {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 4px 0 0;
    font-weight: 600;
  }
  .created {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
  }
</style>
