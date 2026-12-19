<script lang="ts">
  import { CUSTOM_PACKS_ENABLED } from '@choreapp/shared';
  import type { FamilyDto, PackDto, RedemptionDto, RewardDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { api } from '#lib/api.js';
  import { itemName } from '#lib/catalogNames.js';
  import { pendingCounts } from '#lib/badges.svelte.js';
  import { Busy } from '#lib/busy.svelte.js';
  import Icon from '#lib/components/Icon.svelte';
  import IconPicker from '#lib/components/IconPicker.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { dateTime, nameList } from '#lib/format.js';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';
  import { saversNote } from '#lib/piggy.js';
  import { DEFAULT_REWARD_ICON } from '#lib/taskIcons.js';

  let rewards = $state<RewardDto[]>([]);
  let redemptions = $state<RedemptionDto[]>([]);
  let packs = $state<PackDto[]>([]);
  let error = $state('');
  let toast = $state('');

  async function load() {
    try {
      [rewards, redemptions, packs] = await Promise.all([
        api.get<RewardDto[]>('/v1/rewards'),
        api.get<RedemptionDto[]>('/v1/redemptions'),
        api.get<PackDto[]>('/v1/packs'),
      ]);
      pendingCounts.redemptions = redemptions.filter((r) => r.status === 'requested').length;
    } catch (e) {
      error = errorMessage(e);
    }
  }
  $effect(() => {
    void load();
  });

  function flash(msg: string) {
    toast = msg;
    setTimeout(() => (toast = ''), 2500);
  }

  const requested = $derived(redemptions.filter((r) => r.status === 'requested'));
  /** Requests in flight; keys: redemption id, `reward`, `restore:<id>`, `prices`, `pack:<id>`, `newPack`. */
  const busy = new Busy();
  const recent = $derived(redemptions.filter((r) => r.status !== 'requested').slice(0, 10));

  const resolve = (r: RedemptionDto, action: 'deliver' | 'cancel') => busy.run(() => doResolve(r, action), r.id);
  async function doResolve(r: RedemptionDto, action: 'deliver' | 'cancel') {
    try {
      await api.post(`/v1/redemptions/${r.id}/${action}`);
      flash(action === 'deliver' ? t('parent_rewards.toast_delivered') : t('parent_rewards.toast_cancelled', { name: r.memberName, points: r.cost }));
      await load();
    } catch (e) {
      flash(errorMessage(e));
    }
  }

  // Reward editor
  let rewardOpen = $state(false);
  let editing = $state<RewardDto | null>(null);
  let rName = $state('');
  let rIcon = $state(DEFAULT_REWARD_ICON);
  let rCost = $state(100);
  let rActive = $state(true);
  let rOneTime = $state(false);
  let rError = $state('');
  /** A reward children save for asks once more before it goes. */
  let confirmDelete = $state(false);
  const savers = $derived(editing ? saversNote(editing) : '');
  function openReward(r: RewardDto | null) {
    editing = r;
    rName = r?.name ?? '';
    rIcon = r?.icon ?? DEFAULT_REWARD_ICON;
    rCost = r?.cost ?? 100;
    rActive = r?.active ?? true;
    rOneTime = r?.oneTime ?? false;
    rError = '';
    confirmDelete = false;
    rewardOpen = true;
  }
  function saveReward(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doSaveReward, 'reward');
  }
  async function doSaveReward() {
    rError = '';
    const json = { name: rName.trim(), icon: rIcon, cost: Number(rCost), active: rActive, oneTime: rOneTime };
    try {
      if (editing) await api.patch(`/v1/rewards/${editing.id}`, json);
      else await api.post('/v1/rewards', json);
      rewardOpen = false;
      await load();
    } catch (err) {
      rError = errorMessage(err);
    }
  }
  /** Puts a used one-time reward back on the shelf. */
  const reenable = (r: RewardDto) => busy.run(() => doReenable(r), `restore:${r.id}`);
  async function doReenable(r: RewardDto) {
    try {
      await api.post(`/v1/rewards/${r.id}/restore`);
      flash(r.active ? t('parent_rewards.toast_restored_visible', { reward: r.name }) : t('parent_rewards.toast_restored_hidden', { reward: r.name }));
      await load();
    } catch (e) {
      flash(errorMessage(e));
    }
  }

  const deleteReward = () => busy.run(doDeleteReward, 'reward');
  async function doDeleteReward() {
    if (!editing) return;
    if (savers && !confirmDelete) {
      confirmDelete = true;
      return;
    }
    try {
      await api.del(`/v1/rewards/${editing.id}`);
      rewardOpen = false;
      await load();
    } catch (err) {
      rError = errorMessage(err);
    }
  }

  // Prices
  const prices = session.family!.prices;
  let pCommon = $state(prices.common);
  let pRare = $state(prices.rare);
  let pLegendary = $state(prices.legendary);
  function savePrices(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doSavePrices, 'prices');
  }
  async function doSavePrices() {
    try {
      await api.patch<FamilyDto>('/v1/family', { priceCommon: Number(pCommon), priceRare: Number(pRare), priceLegendary: Number(pLegendary) });
      await session.refresh();
      flash(t('parent_rewards.toast_prices_saved'));
    } catch (err) {
      flash(errorMessage(err));
    }
  }

  // Packs
  const togglePack = (p: PackDto) => busy.run(() => doTogglePack(p), `pack:${p.id}`);
  async function doTogglePack(p: PackDto) {
    try {
      await api.patch(`/v1/packs/${p.id}`, { active: !p.active });
      await load();
    } catch (e) {
      flash(errorMessage(e));
    }
  }
  let packOpen = $state(false);
  let pkName = $state('');
  let pkLicense = $state('private');
  let pkSource = $state('');
  let pkAttribution = $state('');
  let pkError = $state('');
  function createPack(e: SubmitEvent) {
    e.preventDefault();
    void busy.run(doCreatePack, 'newPack');
  }
  async function doCreatePack() {
    pkError = '';
    try {
      const r = await api.post<{ id: string }>('/v1/packs', {
        name: pkName.trim(),
        license: pkLicense,
        source: pkSource.trim() || (pkLicense === 'private' ? t('parent_rewards.pack_source_own') : '—'),
        attribution: pkAttribution.trim() || null,
      });
      packOpen = false;
      await goto(`/parent/packs/${r.id}`);
    } catch (err) {
      pkError = errorMessage(err);
    }
  }
</script>

<main class="screen">
  <header class="screen-header"><h1>{t('parent_rewards.title')}</h1></header>
  {#if error}<div class="error-box">{error}</div>{/if}

  <section class="section">
    <h2 class="section-title">{t('parent_rewards.section_to_deliver')} {requested.length ? `(${requested.length})` : ''}</h2>
    {#each requested as r (r.id)}
      <article class="card redemption">
        <div class="inline">
          <TaskIcon icon={r.rewardIcon} size={40} />
          <div class="grow">
            <strong>{r.rewardName}</strong>
            <p class="muted small">{t('parent_rewards.request_meta', { name: r.memberName, points: r.cost, date: dateTime(r.createdAt, session.family!.timezone) })}</p>
          </div>
        </div>
        <div class="actions">
          <button class="btn danger" onclick={() => resolve(r, 'cancel')} use:pending={busy.is(r.id)}>{t('parent_rewards.cancel_refund_button')}</button>
          <button class="btn success" onclick={() => resolve(r, 'deliver')} use:pending={busy.is(r.id)}><Icon name="check" size={20} /> {t('parent_rewards.delivered_button')}</button>
        </div>
      </article>
    {:else}
      <p class="card muted small">{t('parent_rewards.no_requests')}</p>
    {/each}
  </section>

  <section class="section">
    <div class="inline">
      <h2 class="section-title grow">{t('parent_rewards.section_your_rewards')}</h2>
      <button class="btn small primary" onclick={() => openReward(null)}><Icon name="plus" size={18} /> {t('parent_rewards.add_button')}</button>
    </div>
    <div class="list">
      {#each rewards as r (r.id)}
        <div class="row reward-row" class:used={r.used}>
          <button class="plain reward-main" onclick={() => openReward(r)}>
            <TaskIcon icon={r.icon} size={36} />
            <span class="grow">
              <span class="title">{r.name}</span>
              {#if r.oneTime}<span class="meta">{r.used ? t('parent_rewards.one_time_used') : t('parent_rewards.one_time')}</span>{/if}
              {#if r.savers && r.savers.length > 0}<span class="meta">{t('parent_rewards.savers', { names: nameList(r.savers.map((x) => x.name)) })}</span>{/if}
            </span>
            {#if !r.active}<span class="badge">{t('parent_rewards.hidden_badge')}</span>{/if}
            <span class="badge accent">{t('parent_rewards.cost_badge', { points: r.cost })}</span>
          </button>
          {#if r.used}
            <button class="btn small" onclick={() => reenable(r)} use:pending={busy.is(`restore:${r.id}`)}>{t('parent_rewards.restore_button')}</button>
          {/if}
        </div>
      {:else}
        <p class="empty small">{t('parent_rewards.empty')}</p>
      {/each}
    </div>
  </section>

  {#if recent.length > 0}
    <section class="section">
      <h2 class="section-title">{t('parent_rewards.section_recent')}</h2>
      <div class="list">
        {#each recent as r (r.id)}
          <div class="row">
            <TaskIcon icon={r.rewardIcon} size={28} />
            <span class="grow small">{t('parent_rewards.recent_row', { name: r.memberName, reward: r.rewardName })}</span>
            <span class="badge {r.status === 'delivered' ? 'success' : ''}">{r.status === 'delivered' ? t('parent_rewards.status_delivered') : t('parent_rewards.status_cancelled')}</span>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <form class="section" onsubmit={savePrices}>
    <h2 class="section-title">{t('parent_rewards.section_prices')}</h2>
    <div class="card prices">
      <label class="field"><span>{t('parent_rewards.price_common')}</span><input type="number" min="1" bind:value={pCommon} /></label>
      <label class="field"><span>{t('parent_rewards.price_rare')}</span><input type="number" min="1" bind:value={pRare} /></label>
      <label class="field"><span>{t('parent_rewards.price_legendary')}</span><input type="number" min="1" bind:value={pLegendary} /></label>
      <button class="btn primary" use:pending={busy.is('prices')}>{t('parent_rewards.save_prices_button')}</button>
    </div>
  </form>

  <section class="section">
    <div class="inline">
      <h2 class="section-title grow">{t('parent_rewards.section_packs')}</h2>
      {#if CUSTOM_PACKS_ENABLED}
        <button class="btn small" onclick={() => (packOpen = true)}><Icon name="plus" size={18} /> {t('parent_rewards.custom_pack')}</button>
      {/if}
    </div>
    <div class="list">
      {#each packs as p (p.id)}
        <div class="row">
          <a class="grow pack-link" href="/parent/packs/{p.id}">
            <span class="title">{itemName(p)}</span>
            <span class="meta">{t('parent_rewards.pack_meta', { count: p.itemCount, license: p.license === 'private' ? t('parent_rewards.license_private') : p.license, built_in: p.builtIn ? t('parent_rewards.built_in_suffix') : '' })}</span>
          </a>
          <label class="switch" aria-label={t('parent_rewards.pack_enabled_aria')}>
            <input type="checkbox" checked={p.active} disabled={busy.is(`pack:${p.id}`)} onchange={() => togglePack(p)} />
            <span></span>
          </label>
        </div>
      {/each}
    </div>
    <a class="btn ghost small" href="/licenses">{t('parent_rewards.licenses_link')}</a>
  </section>
</main>

<Sheet bind:open={rewardOpen} title={editing ? t('parent_rewards.edit_reward_title') : t('parent_rewards.new_reward_title')}>
  <form class="stack" onsubmit={saveReward}>
    <label class="field">
      <span>{t('parent_rewards.name_label')}</span>
      <input type="text" bind:value={rName} maxlength="60" required placeholder={t('parent_rewards.reward_name_placeholder')} />
    </label>
    <IconPicker bind:value={rIcon} forRewards />
    <label class="field">
      <span>{t('parent_rewards.cost_label')}</span>
      <input type="number" min="1" max="100000" bind:value={rCost} required />
      <span class="hint">{t('parent_rewards.cost_hint')}</span>
    </label>
    <fieldset class="field kind">
      <span>{t('parent_rewards.kind_label')}</span>
      <div class="segmented">
        <button type="button" aria-pressed={!rOneTime} onclick={() => (rOneTime = false)}>{t('parent_rewards.kind_permanent')}</button>
        <button type="button" aria-pressed={rOneTime} onclick={() => (rOneTime = true)}>{t('parent_rewards.kind_one_time')}</button>
      </div>
      <span class="hint">
        {#if rOneTime}
          {t('parent_rewards.one_time_hint')}
        {:else}
          {t('parent_rewards.permanent_hint')}
        {/if}
      </span>
    </fieldset>
    <label class="inline"><input type="checkbox" bind:checked={rActive} /> <span>{t('parent_rewards.visible_in_shop')}</span></label>
    {#if savers && (confirmDelete || !rActive)}
      <div class="warning-box">
        {t(confirmDelete ? 'parent_rewards.savers_warning_delete' : 'parent_rewards.savers_warning_hide', { savers_note: savers })}
      </div>
    {:else if savers}
      <p class="saver-hint">{savers}</p>
    {/if}
    {#if rError}<div class="error-box">{rError}</div>{/if}
    <button class="btn primary block" use:pending={busy.is('reward')}>{t('parent_rewards.save_button')}</button>
    {#if editing}<button type="button" class="btn ghost block danger-text" onclick={deleteReward} disabled={busy.is('reward')}>{confirmDelete ? t('parent_rewards.delete_anyway_button') : t('parent_rewards.delete_reward_button')}</button>{/if}
  </form>
</Sheet>

<Sheet bind:open={packOpen} title={t('parent_rewards.custom_pack')}>
  <form class="stack" onsubmit={createPack}>
    <label class="field"><span>{t('parent_rewards.name_label')}</span><input type="text" bind:value={pkName} maxlength="60" required placeholder={t('parent_rewards.pack_name_placeholder')} /></label>
    <label class="field">
      <span>{t('parent_rewards.license_label')}</span>
      <select bind:value={pkLicense}>
        <option value="private">{t('parent_rewards.license_opt_private')}</option>
        <option value="CC0-1.0">{t('parent_rewards.license_opt_cc0')}</option>
        <option value="CC-BY-4.0">{t('parent_rewards.license_opt_cc_by')}</option>
        <option value="MIT">MIT</option>
        <option value="other">{t('parent_rewards.license_opt_other')}</option>
      </select>
    </label>
    {#if pkLicense !== 'private'}
      <label class="field"><span>{t('parent_rewards.source_label')}</span><input type="text" bind:value={pkSource} maxlength="300" required /></label>
      <label class="field"><span>{t('parent_rewards.attribution_label')}</span><input type="text" bind:value={pkAttribution} maxlength="500" /></label>
    {/if}
    {#if pkError}<div class="error-box">{pkError}</div>{/if}
    <button class="btn primary block" use:pending={busy.is('newPack')}>{t('parent_rewards.create_pack_button')}</button>
  </form>
</Sheet>

{#if toast}<div class="toast" role="status">{toast}</div>{/if}

<style>
  .saver-hint {
    color: var(--muted);
    font-size: 0.85rem;
    margin: 0;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .redemption {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .actions .btn {
    white-space: nowrap;
    padding: 0 8px;
  }
  .plain {
    appearance: none;
    border: 0;
    background: none;
    width: 100%;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }
  .reward-row {
    gap: 8px;
  }
  .reward-main {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
  }
  .reward-row.used .reward-main {
    opacity: 0.6;
  }
  .reward-main .title,
  .reward-main .meta {
    display: block;
  }
  .kind {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  .prices {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    align-items: end;
  }
  .prices .btn {
    grid-column: 1 / -1;
  }
  .pack-link {
    display: flex;
    flex-direction: column;
    color: inherit;
    text-decoration: none;
  }
  .switch {
    position: relative;
    width: 48px;
    height: 28px;
    flex: none;
  }
  .switch input {
    opacity: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    position: absolute;
    cursor: pointer;
    z-index: 1;
  }
  .switch span {
    position: absolute;
    inset: 0;
    border-radius: 14px;
    background: var(--border);
    transition: background 0.15s;
  }
  .switch span::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.15s;
  }
  .switch input:checked + span {
    background: var(--success);
  }
  .switch input:checked + span::after {
    transform: translateX(20px);
  }
  .danger-text {
    color: var(--danger);
  }
  .toast {
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 12px);
    z-index: 30;
    background: #20242b;
    color: #fff;
    border-radius: 14px;
    padding: 12px 16px;
    text-align: center;
    font-weight: 600;
  }
</style>
