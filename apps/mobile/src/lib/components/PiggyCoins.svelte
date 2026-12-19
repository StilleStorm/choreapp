<script lang="ts">
  import { t } from '../i18n.svelte.js';

  /** Four golden coins, one lit per full quarter of the goal, and the bonus promised so far. */
  let { lit, bonus, big = false }: { lit: number; bonus: number; big?: boolean } = $props();
</script>

<span class="coins" class:big aria-label={t('piggy_coins.aria', { bonus })}>
  {#each [0, 1, 2, 3] as i (i)}<span class="coin" class:off={i >= lit}></span>{/each}
  <span class="plus">+{bonus}</span>
</span>

<style>
  .coins {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    flex: none;
    font-weight: 800;
    font-size: 0.8rem;
    color: #5c3d00;
    background: linear-gradient(#fff6cc, #ffe08a);
    border: 1px solid #e0a800;
    border-radius: 99px;
    padding: 2px 8px 2px 4px;
  }
  .coin {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    box-sizing: border-box;
    background: radial-gradient(circle at 35% 35%, #fff3a6, #e0a800 60%, #a87400);
  }
  .coin.off {
    background: transparent;
    border: 1.5px dashed #a87400;
  }
  .plus {
    margin-left: 3px;
  }
  .big {
    font-size: 1rem;
    gap: 5px;
    padding: 4px 12px 4px 6px;
  }
  .big .coin {
    width: 22px;
    height: 22px;
  }
</style>
