<script lang="ts">
  /** A piggy goal's picture: the reward's icon, or the sticker itself. */
  import { DEFAULT_REWARD_ICON } from '../taskIcons.js';
  import TaskIcon from './TaskIcon.svelte';

  let { goal, size = 24 }: { goal: { icon: string | null; imageUrl: string | null; name: string }; size?: number } = $props();
</script>

{#if goal.imageUrl}
  <img src={goal.imageUrl} alt="" width={size} height={size} style="width:{size}px;height:{size}px;object-fit:contain;flex:none" />
{:else}
  <TaskIcon icon={goal.icon ?? DEFAULT_REWARD_ICON} {size} />
{/if}
