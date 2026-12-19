<script lang="ts">
  /**
   * Breaking the piggy bank: the hammer comes in and strikes three times (the
   * piggy wobbles, the phone buzzes), on the third it breaks, coins burst out,
   * then the reward and the bonus are shown. Plays after the server already
   * broke it, so leaving half-way loses nothing.
   *
   * Old Android WebViews (Chrome 88+): plain top/right/bottom/left, px sizes,
   * CSS transforms and keyframes only (no inset, aspect-ratio, svh).
   */
  import type { PiggyBreakDto } from '@choreapp/shared';
  import { onDestroy } from 'svelte';
  import { takeBack } from '../back.svelte.js';
  import { haptic } from '../native.js';
  import { t } from '../i18n.svelte.js';

  let {
    result,
    goalName,
    cost,
    kind,
    itemKind = 'sticker',
    ondone,
  }: {
    result: PiggyBreakDto;
    goalName: string;
    cost: number;
    kind: 'reward' | 'item';
    itemKind?: 'sticker' | 'avatar' | 'frame';
    ondone: () => void;
  } = $props();
  const TITLE = { sticker: 'piggy_break.title_sticker', avatar: 'piggy_break.title_avatar', frame: 'piggy_break.title_frame' } as const;

  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Strike pacing (ms): raise, hit, settle. */
  const STRIKE = 620;
  const STRIKES = 3;

  let phase = $state<'in' | 'strike' | 'broken' | 'done'>(reduce ? 'done' : 'in');
  let hit = $state(0);
  let down = $state(false);
  const timers: ReturnType<typeof setTimeout>[] = [];
  const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
  onDestroy(() => timers.forEach(clearTimeout));
  // Android back: nothing while the hammer works (like a pack opening), then
  // the same as "Super!", so the reward screen and a sticker's pack aren't skipped.
  onDestroy(takeBack(() => phase === 'done' && ondone()));

  if (!reduce) {
    // Loaded now, so the broken piggy doesn't blink in empty after the third strike.
    new Image().src = '/piggy/piggy-broken.webp';
    let when = 650;
    for (let i = 1; i <= STRIKES; i++) {
      at(when, () => {
        phase = 'strike';
        down = true;
        hit = i;
        void haptic(i === STRIKES ? 'heavy' : 'medium');
      });
      at(when + 170, () => (down = false));
      when += STRIKE;
    }
    at(when - STRIKE + 200, () => {
      phase = 'broken';
      void haptic('success');
    });
    at(when + 900, () => (phase = 'done'));
  }

  /** Coins flying out of the broken piggy: direction and delay per coin. */
  const COINS = [
    [-120, -150, 0],
    [-60, -190, 40],
    [0, -210, 10],
    [70, -185, 60],
    [125, -140, 20],
    [-150, -60, 80],
    [150, -70, 50],
    [-90, -110, 110],
    [95, -115, 90],
    [20, -150, 130],
  ];
  const surplus = $derived(result.returned - cost);
</script>

<div class="overlay" role="dialog" aria-modal="true" aria-label={t('piggy_break.dialog_aria')}>
  <div class="stage">
    {#if phase === 'broken' || phase === 'done'}
      <img class="pig broken" src="/piggy/piggy-broken.webp" alt={t('piggy_break.broken_alt')} width="230" height="230" />
      {#if !reduce}
        {#each COINS as [dx, dy, delay], i (i)}
          <span class="coin" style="--dx:{dx}px;--dy:{dy}px;animation-delay:{delay}ms"></span>
        {/each}
      {/if}
    {:else}
      {#key hit}
        <img class="pig" class:wobble={hit > 0} src="/piggy/piggy-full.webp" alt={t('piggy_break.piggy_alt')} width="230" height="230" />
      {/key}
      {#if hit > 0 && down}<span class="bang">{hit === STRIKES ? t('piggy_break.final_hit') : t('piggy_break.hit')}</span>{/if}
    {/if}
    {#if phase === 'in' || phase === 'strike'}
      <img class="hammer" class:enter={phase === 'in'} class:down src="/piggy/hammer.webp" alt="" width="170" height="170" />
    {/if}
  </div>

  {#if phase === 'done'}
    <div class="caption">
      <h2>{kind === 'item' ? t(TITLE[itemKind]) : t('piggy_break.title_reward')}</h2>
      <p class="goal">{goalName}</p>
      {#if kind === 'reward'}<p class="small">{t('piggy_break.parent_notified')}</p>{:else if itemKind !== 'sticker'}<p class="small">{t('piggy_break.set_in_profile')}</p>{/if}
      <p class="bonus">{t('piggy_break.bonus', { count: result.bonus })}</p>
      {#if surplus > 0}<p class="small">{t('piggy_break.surplus', { points: surplus })}</p>{/if}
      <button class="btn primary block" onclick={ondone}>{t('piggy_break.done')}</button>
    </div>
  {/if}
</div>

<style>
  .overlay {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 100;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: calc(var(--safe-top) + 16px) 20px calc(var(--safe-bottom) + 16px);
    background: radial-gradient(ellipse at 50% 40%, #fff3c4 0%, #f7c948 55%, #c98a00 100%);
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    animation: fade-in 300ms ease-out;
  }
  .stage {
    position: relative;
    width: 300px;
    height: 300px;
    flex: none;
  }
  .pig {
    position: absolute;
    left: 50px;
    top: 60px;
    width: 230px;
    height: 230px;
  }
  .wobble {
    animation: wobble 420ms ease-out;
  }
  .broken {
    animation: pop 450ms cubic-bezier(0.2, 1.6, 0.4, 1);
  }
  /* Head up-right, handle down-left: it swings around the end of the handle. */
  .hammer {
    position: absolute;
    left: -30px;
    top: -20px;
    width: 170px;
    height: 170px;
    transform-origin: 18% 84%;
    transform: rotate(-28deg);
    transition: transform 160ms ease-in;
    filter: drop-shadow(0 6px 6px rgb(0 0 0 / 25%));
  }
  .hammer.down {
    transform: rotate(38deg);
    transition-duration: 110ms;
  }
  .hammer.enter {
    animation: hammer-in 600ms ease-out;
  }
  .bang {
    position: absolute;
    left: 150px;
    top: 10px;
    font-family: var(--font-display);
    font-weight: 900;
    font-size: 1.6rem;
    color: #fff;
    -webkit-text-stroke: 1.5px #7a4b00;
    text-shadow: 0 3px 0 #7a4b00;
    animation: bang 300ms ease-out;
  }
  .coin {
    position: absolute;
    left: 150px;
    top: 200px;
    width: 26px;
    height: 26px;
    margin: -13px 0 0 -13px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #fff3a6, #e0a800 60%, #a87400);
    box-shadow: 0 2px 0 #8a5d00;
    opacity: 0;
    animation: coin-fly 900ms cubic-bezier(0.2, 0.7, 0.4, 1) forwards;
  }
  .caption {
    width: 100%;
    max-width: 360px;
    margin-top: 8px;
    padding: 18px;
    border-radius: 20px;
    background: var(--surface);
    color: var(--text);
    text-align: center;
    box-shadow: 0 8px 24px rgb(0 0 0 / 20%);
    animation: rise 400ms ease-out;
  }
  .caption h2 {
    margin: 0 0 4px;
    font-family: var(--font-display);
    font-size: 1.6rem;
  }
  .caption p {
    margin: 4px 0;
  }
  .goal {
    font-weight: 800;
    font-size: 1.1rem;
  }
  .bonus {
    font-weight: 800;
    color: #7a4b00;
    background: linear-gradient(#fff6cc, #ffe08a);
    border: 1px solid #e0a800;
    border-radius: 12px;
    padding: 8px 10px;
  }
  .small {
    color: var(--muted);
    font-size: 0.9rem;
  }
  .caption .btn {
    margin-top: 10px;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes hammer-in {
    from {
      transform: translate(-160px, -120px) rotate(-70deg);
      opacity: 0;
    }
  }
  @keyframes wobble {
    0% {
      transform: scale(1.06, 0.9);
    }
    30% {
      transform: rotate(-6deg);
    }
    55% {
      transform: rotate(5deg);
    }
    80% {
      transform: rotate(-2deg);
    }
    100% {
      transform: none;
    }
  }
  @keyframes pop {
    from {
      transform: scale(0.7);
    }
  }
  @keyframes bang {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }
  @keyframes coin-fly {
    0% {
      opacity: 1;
      transform: translate(0, 0) scale(0.6);
    }
    70% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy)) scale(1);
    }
  }
  @keyframes rise {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }
</style>
