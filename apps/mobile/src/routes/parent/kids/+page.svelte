<script lang="ts">
  import type { PointsDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { t, tHtml } from '#lib/i18n.svelte.js';
  import { session } from '#lib/session.svelte.js';

  let summary = $state<Record<string, PointsDto>>({});

  /** A counted text from the dictionary with its number in bold (rendered with {@html}; dictionary texts are trusted). */
  function boldNumber(text: string, n: number): string {
    return text.replace(String(n), `<strong>${n}</strong>`);
  }

  // Only a changed list of children reloads, not every /me refresh.
  const childIds = $derived(session.children.map((c) => c.id).join(','));
  $effect(() => {
    for (const id of childIds ? childIds.split(',') : []) {
      api
        .get<PointsDto>(`/v1/members/${id}/points`)
        .then((p) => (summary = { ...summary, [id]: p }))
        .catch(() => {});
    }
  });
</script>

<main class="screen">
  <header class="screen-header"><h1>{t('parent_kids.title')}</h1></header>

  <div class="stack">
    {#each session.children as child (child.id)}
      {@const p = summary[child.id]}
      <a class="card kid" href="/parent/kids/{child.id}">
        <Avatar name={child.name} url={child.avatarUrl} frameUrl={child.frameUrl} size={56} />
        <div class="grow">
          <h2>{child.name}</h2>
          {#if p}
            <div class="facts">
              <span>{@html boldNumber(tHtml('parent_kids.balance', { points: p.balance }), p.balance)}</span>
              <span class="flame"><Icon name="flame" size={16} /> {@html boldNumber(tHtml('parent_kids.streak_days', { count: p.streak.current }), p.streak.current)}</span>
              <span class="muted">{t('parent_kids.streak_record', { count: p.streak.longest })}</span>
            </div>
          {/if}
        </div>
        <Icon name="chevron" />
      </a>
    {:else}
      <div class="card empty">
        <p>{t('parent_kids.empty')}</p>
        <a class="btn primary" style="margin-top: 12px" href="/parent/settings?add=child">{t('parent_kids.add_child_button')}</a>
      </div>
    {/each}
    {#if session.children.length > 0}
      <!-- Adding a child lives in Settings; this opens its sheet straight away. -->
      <a class="btn block" href="/parent/settings?add=child"><Icon name="plus" /> {t('parent_kids.add_child_button')}</a>
    {/if}
  </div>
</main>

<style>
  .kid {
    display: flex;
    align-items: center;
    gap: 14px;
    /* A card: its own --text (themes give cards their own text colours). */
    color: var(--text);
    text-decoration: none;
  }
  .grow {
    flex: 1;
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin-top: 4px;
    font-size: 0.9rem;
  }
  .flame {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: #c2410c;
  }
</style>
