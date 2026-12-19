<script lang="ts">
  import '../app.css';
  import '#lib/themes/themes.css';
  import '#lib/themes/decorations.css';
  import { onMount, untrack } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { startFurigana } from '#lib/furigana.js';
  import { i18n, t } from '#lib/i18n.svelte.js';
  import { installNativeHandlers } from '#lib/native.js';
  import BackNotice from '#lib/components/BackNotice.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import NoticeBanner from '#lib/components/NoticeBanner.svelte';
  import { setupPush } from '#lib/push.js';
  import { update } from '#lib/update.svelte.js';
  import { session } from '#lib/session.svelte.js';
  import { swapRedirect } from '#lib/swap.js';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();

  // Register for push whenever someone logs in (not on every /me refresh).
  const signedInAs = $derived(session.ready ? (session.me?.id ?? null) : null);
  $effect(() => {
    if (!signedInAs) return;
    untrack(() => {
      void setupPush();
      void update.check();
    });
  });

  // A child using a parent's phone: adult screens, login and joining are out of reach (deep links too).
  const swapTarget = $derived(session.ready && session.swapped ? swapRedirect(page.url.pathname, !!session.me && !session.isParent) : null);
  $effect(() => {
    if (swapTarget) void goto(swapTarget, { replace: true });
  });

  // Japanese writing chosen by the child (an adult always reads standard spelling, `i18n.script`
  // says kanji then): line heights and line breaking (themes-ja.css) and readings above kanji.
  // Here and not in the child's layout: a child also opens screens outside it (about, licences,
  // joining another home, the way back to the adult on the welcome screen).
  $effect(() => {
    const script = i18n.locale === 'ja' ? i18n.script : 'kanji';
    if (script === 'kanji') return;
    document.documentElement.dataset.jaScript = script;
    const stop = script === 'furigana' ? startFurigana() : undefined;
    return () => {
      stop?.();
      delete document.documentElement.dataset.jaScript;
    };
  });

  onMount(() => {
    void session.init();
    void installNativeHandlers((token) => {
      // A child scanned the QR with the system camera: open the join flow.
      void goto(`/join?t=${encodeURIComponent(token)}`);
    });
    const onVisible = () => document.visibilityState === 'visible' && void session.resume();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  });
</script>

<svelte:head>
  <title>{t('app.name')}</title>
</svelte:head>

{#if session.ready && !swapTarget}
  {@render children()}
  <NoticeBanner />
  <BackNotice />
{:else}
  <!-- Session restore waits for /v1/me: on a slow server the duck shows after 300 ms. -->
  <div class="splash"><BusyDuck /></div>
{/if}

<style>
  .splash {
    min-height: 100vh;
    min-height: 100dvh;
    background: var(--bg);
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
