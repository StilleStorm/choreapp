<script lang="ts" module>
  import type { ChildTaskState } from '@choreapp/core';

  import { t } from '../i18n.svelte.js';

  /** Dictionary keys, not texts: render with t(STATE_LABELS[state]). */
  export const STATE_LABELS = {
    upcoming: 'state_badge.upcoming',
    todo: 'state_badge.todo',
    overdue: 'state_badge.overdue',
    reported: 'state_badge.reported',
    approved: 'state_badge.approved',
    closed: 'state_badge.closed',
  } as const satisfies Record<ChildTaskState, string>;
  const CLASSES: Record<ChildTaskState, string> = {
    upcoming: '',
    todo: '',
    overdue: 'danger',
    reported: 'warning',
    approved: 'success',
    closed: 'success',
  };

  /**
   * The state to show: a task added after its deadline (a parent put it on a
   * past day, `addedLate` since API 1.0.23) is not late, just to do.
   */
  export function shownState(state: ChildTaskState, addedLate: boolean | undefined): ChildTaskState {
    return state === 'overdue' && addedLate ? 'todo' : state;
  }
</script>

<script lang="ts">
  let { state }: { state: ChildTaskState } = $props();
</script>

<span class="badge {CLASSES[state]}">{t(STATE_LABELS[state])}</span>
