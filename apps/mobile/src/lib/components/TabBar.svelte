<script lang="ts">
  import { page } from '$app/state';
  import { t } from '../i18n.svelte.js';
  import Icon, { type IconName } from './Icon.svelte';

  export interface Tab {
    href: string;
    label: string;
    icon: IconName;
    badge?: number;
    /** Match only the exact path (for the section root). */
    exact?: boolean;
  }

  let { tabs }: { tabs: Tab[] } = $props();

  function active(tab: Tab): boolean {
    const p = page.url.pathname.replace(/\/$/, '');
    return tab.exact ? p === tab.href : p === tab.href || p.startsWith(`${tab.href}/`);
  }
</script>

<nav class="tabbar" aria-label={t('tab_bar.nav_aria')}>
  {#each tabs as tab (tab.href)}
    <a href={tab.href} aria-current={active(tab) ? 'page' : undefined}>
      <Icon name={tab.icon} size={24} stroke={active(tab) ? 2.4 : 2} />
      <span>{tab.label}</span>
      {#if tab.badge}<span class="dot">{tab.badge}</span>{/if}
    </a>
  {/each}
</nav>
