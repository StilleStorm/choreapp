<script lang="ts" module>
  import type { ChildTaskState } from '@choreapp/core';

  export const STATE_LABELS: Record<ChildTaskState, string> = {
    upcoming: 'Później',
    todo: 'Do zrobienia',
    overdue: 'Zaległe',
    reported: 'Do sprawdzenia',
    approved: 'Zrobione',
    closed: 'Zrobione przez rodzeństwo',
  };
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

<span class="badge {CLASSES[state]}">{STATE_LABELS[state]}</span>
