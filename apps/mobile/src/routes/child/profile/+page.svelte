<script lang="ts">
  import type { CollectionDto, ItemDto } from '@choreapp/shared';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import type { Home } from '#lib/homes.js';
  import { api } from '#lib/api.js';
  import AlbumBook from '#lib/components/AlbumBook.svelte';
  import AlbumShelf from '#lib/components/AlbumShelf.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Avatar from '#lib/components/Avatar.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import ItemImage from '#lib/components/ItemImage.svelte';
  import LanguagePicker from '#lib/components/LanguagePicker.svelte';
  import ParentReturn from '#lib/components/ParentReturn.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import ThemeAvatarGrid from '#lib/components/ThemeAvatarGrid.svelte';
  import { metaJoin } from '#lib/format.js';
  import { itemName, withoutPrefix } from '#lib/catalogNames.js';
  import { i18n, t, type JaScript } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';

  const me = $derived(session.me!);
  let collection = $state<CollectionDto | null>(null);
  /** Free avatars of every app theme (the child's own theme is shown first). */
  let themeAvatars = $state<ItemDto[]>([]);
  let error = $state('');

  async function load() {
    try {
      [collection, themeAvatars] = await Promise.all([
        api.get<CollectionDto>('/v1/members/me/collection'),
        api.get<ItemDto[]>('/v1/avatars/themes'),
      ]);
    } catch (e) {
      error = errorMessage(e);
    }
  }
  $effect(() => {
    void load();
  });

  const totals = $derived(
    (collection?.albums ?? []).reduce((acc, a) => ({ owned: acc.owned + a.owned, total: acc.total + a.total }), { owned: 0, total: 0 }),
  );
  // A favourite whose album is gone is just not shown (the API already drops it).
  const favorite = $derived(collection?.albums.find((a) => a.name === collection?.favoriteAlbum) ?? null);
  const ownedAvatars = $derived((collection?.avatars ?? []).filter((a) => a.owned));
  const ownedFrames = $derived((collection?.frames ?? []).filter((f) => f.owned));

  // Name (children have avatars only, no photos: Google Play Families policy)
  let editOpen = $state(false);
  let name = $state('');
  let busy = $state(false);
  let editError = $state('');
  function openEdit() {
    name = me.name;
    editError = '';
    editOpen = true;
  }
  async function saveEdit() {
    if (busy) return;
    busy = true;
    editError = '';
    try {
      if (name.trim() && name.trim() !== me.name) await api.patch('/v1/me', { name: name.trim() });
      await session.refresh();
      editOpen = false;
    } catch (e) {
      editError = errorMessage(e);
    } finally {
      busy = false;
    }
  }

  // Language (saved on the account), and for Japanese how it is written (kept on this phone).
  async function setLanguage(code: string) {
    await session.setLanguage(code);
    await load(); // album and sticker names come translated from the server
  }
  /**
   * Japanese writing modes, labelled in Japanese whatever the app language
   * (they are only shown in Japanese): kana only / kanji with readings above
   * (furigana) / standard kanji.
   */
  const JA_SCRIPTS: readonly { value: JaScript; label: string }[] = [
    { value: 'kana', label: 'かな' },
    { value: 'furigana', label: '漢字＋ふりがな' },
    { value: 'kanji', label: '漢字' },
  ];

  // Avatar item / frame
  let lookOpen = $state(false);
  /** One look change at a time (a child tapping through avatars sends one request, not a race). */
  let wearing = false;
  async function wear(avatarItemId: string | null, frameItemId: string | null) {
    if (wearing) return;
    wearing = true;
    try {
      await api.put('/v1/me/appearance', { avatarItemId, frameItemId });
      await session.refresh();
    } catch (e) {
      error = errorMessage(e);
    } finally {
      wearing = false;
    }
  }
  // Homes ("domy"): a phone can belong to mum's home, dad's home, grandparents'…
  let homeError = $state('');
  let switching = $state('');
  let leaving = $state<Home | null>(null);
  let leaveOpen = $state(false);
  // Once per visit. Never from an $effect: it reads `homes` and may save it.
  onMount(() => {
    void session.checkHomes();
  });
  async function switchTo(h: Home) {
    if (switching) return;
    homeError = '';
    switching = h.token;
    try {
      await session.switchTo(h.token);
      await goto('/child/today', { replace: true });
    } catch (e) {
      homeError = errorMessage(e);
    } finally {
      switching = '';
    }
  }
  function askLeave(h: Home) {
    leaving = h;
    leaveOpen = true;
  }
  async function leave() {
    const h = leaving;
    leaveOpen = false;
    if (h) await session.leaveHome(h.token);
  }

  /** Stands in for a value while its sentence is fetched, to show that value in bold. */
  const MARK = '\uE000';

  function isWorn(i: ItemDto): boolean {
    return i.kind === 'avatar' ? me.avatarItemId === i.id : me.frameItemId === i.id;
  }
</script>

<main class="screen">
  {#if session.swapped}
    <!-- A parent's phone lent to this child: the way back comes first, no scrolling (no other homes here). -->
    <div class="swap-back">
      <ParentReturn />
    </div>
  {/if}
  <section class="profile-head">
    <div class="hero">
      <span></span>
      <button class="avatar-btn" onclick={() => (lookOpen = true)} aria-label={t('child_profile.change_look_aria')}>
        <Avatar name={me.name} url={me.avatarUrl} frameUrl={me.frameUrl} size={112} />
      </button>
      {#if favorite}
        <!-- The favourite album lies next to the avatar, nudged at its top-left corner. -->
        <div class="favorite"><AlbumBook album={favorite} tone="c1" label={t('child_profile.favorite_album_label')} /></div>
      {/if}
    </div>
    <h1>{me.name}</h1>
    <div class="inline">
      <button class="btn small" onclick={openEdit}><Icon name="edit" size={18} /> {t('child_profile.name_button')}</button>
      <button class="btn small" onclick={() => (lookOpen = true)}><Icon name="user" size={18} /> {t('child_profile.avatar_frame')}</button>
    </div>
    <a class="btn small ghost" href="/child/themes"><Icon name="palette" size={18} /> {t('child_profile.app_look_button')}</a>
  </section>

  {#if error}<div class="error-box">{error}</div>{/if}

  <!-- Notesik: the child's own sticker notebook (stickers from the collection, never used up). -->
  <a class="card nb-tile" href="/child/notebook">
    <span class="nb-icon" aria-hidden="true"><Icon name="book" size={28} /></span>
    <span class="nb-body">
      <span class="nb-title">{t('child_profile.notebook_title')}</span>
      <span class="nb-sub">{t('child_profile.notebook_hint')}</span>
    </span>
    <Icon name="chevron" />
  </a>

  <section class="section">
    <div class="inline">
      <h2 class="section-title grow">{t('child_profile.my_collection')}</h2>
      {#if collection}<span class="badge accent">{t('child_profile.collection_count', { owned: totals.owned, total: totals.total })}</span>{/if}
    </div>
    {#if collection}
      <AlbumShelf albums={collection.albums} />
    {:else if !error}
      <BusyDuck />
    {/if}
  </section>

  {#if !session.swapped}
  <section class="section">
    <h2 class="section-title">{t('child_profile.homes_heading')}</h2>
    <div class="card homes">
      {#each session.homes.list as h (h.token)}
        {@const active = h.token === session.homes.active}
        <div class="home-row">
          <button class="home-pick" aria-current={active} disabled={active || !!switching} onclick={() => switchTo(h)}>
            <Icon name="home" size={22} />
            <span class="home-text">
              <strong>{h.familyName || session.family?.name}</strong>
              <span class="muted small">
                {metaJoin([
                  t(active ? 'child_profile.home_active' : switching === h.token ? 'child_profile.home_switching' : 'child_profile.home_tap_to_switch'),
                  h.memberName || me.name,
                ])}
              </span>
            </span>
            {#if active}<Icon name="check" size={20} />{/if}
          </button>
          <button class="icon-btn" aria-label={t('child_profile.remove_home')} onclick={() => askLeave(h)}><Icon name="trash" size={20} /></button>
        </div>
      {/each}
    </div>
    {#if homeError}<div class="error-box">{homeError}</div>{/if}
    <a class="btn block" href="/join?add=1"><Icon name="plus" size={18} /> {t('child_profile.add_home_button')}</a>
    <p class="muted small">{t('child_profile.add_home_hint')}</p>
  </section>
  {/if}

  <section class="section">
    <div class="list">
      <LanguagePicker value={me.locale ?? i18n.locale} onpick={setLanguage} />
    </div>
    {#if i18n.locale === 'ja'}
      <h2 class="section-title">{t('lang.script_title')}</h2>
      <div class="segmented scripts" lang="ja">
        {#each JA_SCRIPTS as s (s.value)}
          <button aria-pressed={i18n.script === s.value} onclick={() => session.setJaScript(s.value)}>{s.label}</button>
        {/each}
      </div>
    {/if}
  </section>

  <a class="btn ghost small" href="/about">{t('child_profile.about_link')}</a>
</main>

<Sheet bind:open={editOpen} title={t('child_profile.name_button')}>
  <label class="field">
    <span>{t('child_profile.your_name_label')}</span>
    <input type="text" bind:value={name} maxlength="40" autocomplete="off" />
    <span class="hint muted small">{t('child_profile.nickname_hint')}</span>
  </label>
  {#if editError}<div class="error-box">{editError}</div>{/if}
  <button class="btn primary block" onclick={saveEdit} use:pending={busy}>{t('child_profile.save_button')}</button>
</Sheet>

<Sheet bind:open={leaveOpen} title={t('child_profile.remove_home')}>
  {#if leaving}
    <!-- The home's name stays bold wherever the sentence puts it. -->
    {@const [before, after = ''] = t('child_profile.leave_home_text', { home: MARK }).split(MARK)}
    <p>{before}<strong>{leaving.familyName || session.family?.name}</strong>{after}</p>
    <p class="muted small">{t('child_profile.leave_home_info')}</p>
    <div class="inline">
      <button class="btn grow" onclick={() => (leaveOpen = false)}>{t('child_profile.cancel_button')}</button>
      <button class="btn danger grow" onclick={leave}>{t('child_profile.remove_button')}</button>
    </div>
  {/if}
</Sheet>

<Sheet bind:open={lookOpen} title={t('child_profile.avatar_frame')}>
  <ThemeAvatarGrid avatars={themeAvatars} theme={me.theme} selectedId={me.avatarItemId} onpick={(a) => wear(a.id, me.frameItemId)}>
    <h3 class="section-title">{t('child_profile.my_avatars')}</h3>
    <div class="pick-grid">
      <button class="pick" aria-pressed={!me.avatarItemId} onclick={() => wear(null, me.frameItemId)}>
        <Avatar name={me.name} size={64} />
        <span>{t('child_profile.default_avatar')}</span>
      </button>
      {#each ownedAvatars as a (a.id)}
        <button class="pick" aria-pressed={isWorn(a)} onclick={() => wear(a.id, me.frameItemId)}>
          <img src={a.imageUrl} alt="" width="64" height="64" />
          <span>{itemName(a)}</span>
        </button>
      {/each}
    </div>
    {#if ownedAvatars.length === 0}<p class="muted small">{t('child_profile.more_avatars_hint')}</p>{/if}

    <h3 class="section-title">{t('child_profile.frame_heading')}</h3>
    <div class="pick-grid">
      <button class="pick" aria-pressed={!me.frameItemId} onclick={() => wear(me.avatarItemId, null)}>
        <span class="no-frame">{t('child_profile.no_frame')}</span>
      </button>
      {#each ownedFrames as f (f.id)}
        <button class="pick" aria-pressed={isWorn(f)} onclick={() => wear(me.avatarItemId, f.id)}>
          <ItemImage url={f.imageUrl} name={itemName(f)} rarity={f.rarity} size={64} />
          <span>{withoutPrefix(itemName(f), t('child_profile.frame_name_prefix'))}</span>
        </button>
      {/each}
    </div>
    {#if ownedFrames.length === 0}<p class="muted small">{t('child_profile.frames_hint')}</p>{/if}
  </ThemeAvatarGrid>
</Sheet>

<style>
  .swap-back {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .profile-head {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding-top: 8px;
  }
  /* Avatar centred; the favourite album in the right-hand column. */
  .hero {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    width: 100%;
  }
  .favorite {
    width: 84px;
    max-width: 100%;
    margin-bottom: 14px;
    justify-self: start;
    /* Pushed with a finger at the top-left corner, the bottom-right one stays put. */
    transform: rotate(9deg);
    transform-origin: bottom right;
  }
  .favorite :global(.book),
  .favorite :global(.book.done) {
    min-height: 128px;
    padding-top: 18px;
  }
  .avatar-btn {
    appearance: none;
    border: 0;
    background: none;
    padding: 16px;
    cursor: pointer;
  }
  .grow {
    flex: 1;
  }
  .nb-tile {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    color: var(--text);
    text-decoration: none;
    border: var(--card-border, 0);
  }
  .nb-icon {
    flex: none;
    width: 52px;
    height: 52px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent-soft);
    color: var(--accent-ink);
  }
  .nb-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .nb-title {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.05rem;
  }
  .nb-sub {
    font-size: 0.85rem;
    color: var(--muted);
    line-height: 1.25;
  }
  .homes {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px;
  }
  .home-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .home-pick {
    appearance: none;
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 8px 10px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: none;
    font: inherit;
    color: var(--text);
    text-align: left;
    cursor: pointer;
  }
  .home-pick[aria-current='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
    cursor: default;
  }
  .home-pick:disabled:not([aria-current='true']) {
    opacity: 0.6;
  }
  .home-text {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  /* The middle label (kanji with furigana) is the longest of the three. */
  .scripts button {
    font-size: 0.9rem;
    padding: 0 4px;
  }
  .pick-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
    gap: 8px;
  }
  .pick {
    appearance: none;
    border: 2px solid transparent;
    background: var(--surface-2);
    border-radius: 14px;
    padding: 8px 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font: inherit;
    font-size: 0.7rem;
    color: var(--text);
    cursor: pointer;
  }
  .pick[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .pick img {
    border-radius: 50%;
  }
  .no-frame {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    border: 2px dashed var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.65rem;
    color: var(--muted);
  }
</style>
