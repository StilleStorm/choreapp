<script lang="ts">
  import { CUSTOM_PACKS_ENABLED } from '@choreapp/shared';
  import type { Rarity } from '@choreapp/core';
  import type { ItemDto, PackDto } from '@choreapp/shared';
  import { page } from '$app/state';
  import { api, request } from '#lib/api.js';
  import { itemAlbum, itemName } from '#lib/catalogNames.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import ItemImage from '#lib/components/ItemImage.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import { metaJoin } from '#lib/format.js';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { kindLabel, rarityLabel } from '#lib/rarity.js';

  let pack = $state<PackDto | null>(null);
  let items = $state<ItemDto[]>([]);
  let error = $state('');
  let loaded = $state(false);
  /** Keys: `upload`, `item` (save or delete). */
  const busy = new Busy();

  async function load() {
    try {
      const [packs, list] = await Promise.all([api.get<PackDto[]>('/v1/packs'), api.get<ItemDto[]>(`/v1/packs/${page.params.id}/items`)]);
      pack = packs.find((p) => p.id === page.params.id) ?? null;
      items = list;
    } catch (e) {
      error = errorMessage(e);
    }
    loaded = true;
  }
  $effect(() => {
    void load();
  });

  const albums = $derived([...new Set(items.map((i) => i.album))]);

  // Upload
  let files = $state<FileList | null>(null);
  let album = $state('');
  let rarity = $state<Rarity>('common');
  let kind = $state<'sticker' | 'avatar' | 'frame'>('sticker');
  let availability = $state<'drop' | 'shop' | 'both'>('drop');
  let progress = $state('');
  let uploadError = $state('');

  function upload(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doUpload, 'upload');
  }
  async function doUpload() {
    if (!files || files.length === 0) return void (uploadError = t('parent_pack.err_pick_images'));
    if (!album.trim()) return void (uploadError = t('parent_pack.err_album_name'));
    uploadError = '';
    const list = [...files];
    let done = 0;
    for (const f of list) {
      progress = t('parent_pack.upload_progress', { current: done + 1, total: list.length });
      const name = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 60) || t('parent_pack.default_sticker_name');
      const qs = new URLSearchParams({ name, album: album.trim(), rarity, kind, availability });
      try {
        await request('POST', `/v1/packs/${page.params.id}/items?${qs}`, { raw: f, contentType: f.type });
        done++;
      } catch (err) {
        uploadError = t('parent_pack.upload_file_error', { file: f.name, error: errorMessage(err) });
      }
    }
    progress = t('parent_pack.upload_done', { done, total: list.length });
    await load();
  }

  // Item editor
  let editOpen = $state(false);
  let editing = $state<ItemDto | null>(null);
  let eName = $state('');
  let eAlbum = $state('');
  let eRarity = $state<Rarity>('common');
  let eAvail = $state<'drop' | 'shop' | 'both'>('drop');
  function openItem(i: ItemDto) {
    if (pack?.builtIn) return;
    editing = i;
    eName = i.name;
    eAlbum = i.album;
    eRarity = i.rarity;
    eAvail = i.price === null ? 'drop' : i.droppable ? 'both' : 'shop';
    editOpen = true;
  }
  const saveItem = () => busy.run(doSaveItem, 'item');
  async function doSaveItem() {
    if (!editing) return;
    try {
      await api.patch(`/v1/items/${editing.id}`, {
        name: eName.trim(),
        album: eAlbum.trim(),
        rarity: eRarity,
        price: eAvail === 'drop' ? null : 0,
        droppable: editing.kind === 'sticker' && eAvail !== 'shop',
      });
      editOpen = false;
      await load();
    } catch (e) {
      error = errorMessage(e);
    }
  }
  const deleteItem = () => busy.run(doDeleteItem, 'item');
  async function doDeleteItem() {
    if (!editing) return;
    try {
      await api.del(`/v1/items/${editing.id}`);
      editOpen = false;
      await load();
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title={pack ? itemName(pack) : t('parent_pack.fallback_title')} back="/parent/rewards" />
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if pack}
    <p class="muted small">
      {t('parent_pack.info_line', {
        license: pack.license === 'private' ? t('parent_pack.license_private') : pack.license,
        source: pack.source,
        // The catalogue wants the separator inside the variable: join with an empty first part.
        attribution: pack.attribution ? metaJoin([' ', pack.attribution]).slice(1) : '',
        built_in: pack.builtIn ? t('parent_pack.built_in_suffix') : '',
      })}
    </p>

    {#if !pack.builtIn && CUSTOM_PACKS_ENABLED}
      <form class="card stack" onsubmit={upload}>
        <h2>{t('parent_pack.add_images_heading')}</h2>
        <input type="file" accept="image/png,image/webp,image/jpeg,image/svg+xml" multiple onchange={(e) => (files = e.currentTarget.files)} />
        <label class="field">
          <span>{t('parent_pack.album_label')}</span>
          <input type="text" bind:value={album} list="albums" maxlength="60" placeholder={t('parent_pack.album_placeholder')} />
          <datalist id="albums">{#each albums as a (a)}<option value={a}></option>{/each}</datalist>
        </label>
        <div class="field">
          <span>{t('parent_pack.kind_label')}</span>
          <select bind:value={kind}>
            <option value="sticker">{t('parent_pack.kind_stickers')}</option>
            <option value="avatar">{t('parent_pack.kind_avatars')}</option>
            <option value="frame">{t('parent_pack.kind_frames')}</option>
          </select>
        </div>
        <div class="field">
          <span>{t('parent_pack.rarity_label')}</span>
          <div class="segmented">
            {#each ['common', 'rare', 'legendary'] as const as r (r)}
              <button type="button" aria-pressed={rarity === r} onclick={() => (rarity = r)}>{rarityLabel(r)}</button>
            {/each}
          </div>
        </div>
        {#if kind === 'sticker'}
          <div class="field">
            <span>{t('parent_pack.availability_label')}</span>
            <select bind:value={availability}>
              <option value="drop">{t('parent_pack.avail_drop')}</option>
              <option value="shop">{t('parent_pack.avail_shop')}</option>
              <option value="both">{t('parent_pack.avail_both')}</option>
            </select>
          </div>
        {/if}
        <p class="hint muted small">{t('parent_pack.upload_hint')}</p>
        {#if uploadError}<div class="error-box">{uploadError}</div>{/if}
        {#if progress}<p class="small">{progress}</p>{/if}
        <button class="btn primary" use:pending={busy.is('upload')}>{t('parent_pack.send_button')}</button>
      </form>
    {/if}

    {#each albums as a (a)}
      {@const inAlbum = items.filter((i) => i.album === a)}
      <section class="section">
        <h2 class="section-title">{inAlbum[0] ? itemAlbum(inAlbum[0]) : a}</h2>
        <div class="grid">
          {#each inAlbum as i (i.id)}
            <button class="cell" onclick={() => openItem(i)} disabled={pack.builtIn}>
              <ItemImage url={i.imageUrl} name={itemName(i)} rarity={i.rarity} size={64} />
              <span class="name">{itemName(i)}</span>
              <span class="meta">{i.price === null ? t('parent_pack.item_meta_drop', { kind: kindLabel(i.kind) }) : t('parent_pack.item_meta_price', { kind: kindLabel(i.kind), price: i.price })}</span>
            </button>
          {/each}
        </div>
      </section>
    {:else}
      <p class="empty">{t('parent_pack.empty')}</p>
    {/each}
  {:else if !error && !loaded}
    <BusyDuck />
  {/if}
</main>

<Sheet bind:open={editOpen} title={t('parent_pack.edit_sheet_title')}>
  {#if editing}
    <ItemImage url={editing.imageUrl} name={editing.name} rarity={eRarity} size={96} />
    <label class="field"><span>{t('parent_pack.name_label')}</span><input type="text" bind:value={eName} maxlength="60" /></label>
    <label class="field"><span>{t('parent_pack.album_label')}</span><input type="text" bind:value={eAlbum} maxlength="60" /></label>
    <div class="segmented">
      {#each ['common', 'rare', 'legendary'] as const as r (r)}
        <button type="button" aria-pressed={eRarity === r} onclick={() => (eRarity = r)}>{rarityLabel(r)}</button>
      {/each}
    </div>
    {#if editing.kind === 'sticker'}
      <select bind:value={eAvail}>
        <option value="drop">{t('parent_pack.avail_drop')}</option>
        <option value="shop">{t('parent_pack.avail_shop')}</option>
        <option value="both">{t('parent_pack.avail_both')}</option>
      </select>
    {/if}
    <button class="btn primary block" onclick={saveItem} use:pending={busy.is('item')}>{t('parent_pack.save_button')}</button>
    <button class="btn ghost block danger-text" onclick={deleteItem} disabled={busy.is('item')}>{t('parent_pack.remove_button')}</button>
  {/if}
</Sheet>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
    gap: 8px;
  }
  .cell {
    appearance: none;
    border: 0;
    background: var(--surface);
    border-radius: 12px;
    padding: 6px 2px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  .cell:disabled {
    cursor: default;
  }
  .name {
    font-size: 0.7rem;
    text-align: center;
  }
  .meta {
    font-size: 0.6rem;
    color: var(--muted);
  }
  .danger-text {
    color: var(--danger);
  }
</style>
