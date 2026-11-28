<script lang="ts">
  import { api } from '#lib/api.js';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import { errorMessage } from '#lib/messages.js';
  import { session } from '#lib/session.svelte.js';
  import type { ThemeInfo } from '#lib/themes/themes.js';

  /** Picks the signed-in person's own theme (saved on the server, so it follows them to every phone). */
  let { themes, buttonLabel }: { themes: ThemeInfo[]; buttonLabel: (theme: ThemeInfo) => string } = $props();

  let error = $state('');
  let busy = $state<string | null>(null);

  async function choose(id: string) {
    if (id === session.me?.theme || busy) return;
    busy = id;
    error = '';
    try {
      await api.patch('/v1/me', { theme: id });
      await session.refresh();
    } catch (e) {
      error = errorMessage(e);
    } finally {
      busy = null;
    }
  }
</script>

{#if error}<div class="error-box">{error}</div>{/if}

<div class="themes">
  {#each themes as t (t.id)}
    <button
      class="theme"
      aria-pressed={session.me?.theme === t.id}
      onclick={() => choose(t.id)}
      disabled={busy !== null}
      aria-busy={busy === t.id || undefined}
      style:background={t.preview.bg}
    >
      <span
        class="mini-card"
        style:background={t.preview.card}
        style:color={t.preview.text}
        style:border={t.preview.border}
        style:border-radius="min({t.preview.radius}, 14px)"
        style:font-family={t.preview.font}
      >
        <span class="mini-title">Pokój</span>
        <span class="mini-btn" style:background={t.preview.accent}>{buttonLabel(t)}</span>
      </span>
      <span class="name">{t.title}{#if busy === t.id} <BusyDuck inline size={20} delay={0} />{/if}</span>
      {#if session.me?.theme === t.id}<span class="current">Wybrany</span>{/if}
    </button>
  {/each}
</div>

<style>
  .themes {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .theme {
    appearance: none;
    border: 3px solid transparent;
    border-radius: 18px;
    padding: 12px 10px 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    cursor: pointer;
    position: relative;
    text-align: left;
    font: inherit;
    min-height: 150px;
    background-size: auto;
  }
  .theme[aria-pressed='true'] {
    border-color: var(--accent);
    outline: 3px solid var(--surface);
  }
  .mini-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    box-shadow: 0 1px 3px rgb(0 0 0 / 15%);
  }
  .mini-title {
    font-weight: 800;
    font-size: 0.95rem;
  }
  .mini-btn {
    color: #fff;
    border-radius: 8px;
    padding: 4px 8px;
    font-size: 0.75rem;
    font-weight: 800;
    text-align: center;
    text-shadow: 0 1px 1px rgb(0 0 0 / 30%);
  }
  .name {
    font-size: 0.8rem;
    font-weight: 700;
    color: #1a1a1a;
    background: rgb(255 255 255 / 85%);
    border-radius: 8px;
    padding: 2px 6px;
    width: fit-content;
  }
  .current {
    position: absolute;
    top: -8px;
    right: 8px;
    background: var(--accent);
    color: var(--accent-text);
    font-size: 0.7rem;
    font-weight: 800;
    border-radius: 999px;
    padding: 2px 8px;
  }
</style>
