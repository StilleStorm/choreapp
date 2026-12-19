<script lang="ts">
  import { t } from '../i18n.svelte.js';
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';

  let { title, back, action }: { title: string; back?: string; action?: Snippet } = $props();
</script>

<header class="back-header">
  {#if back}
    <a class="icon-btn" href={back} aria-label={t('back_header.back_aria')}><Icon name="back" /></a>
  {/if}
  <h1>{title}</h1>
  <span class="spacer"></span>
  {#if action}{@render action()}{/if}
</header>

<style>
  .back-header {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: -8px;
  }
  h1 {
    font-size: 1.35rem;
  }
</style>
