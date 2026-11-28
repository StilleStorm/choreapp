/**
 * "Busy duck": one network action at a time per button.
 *
 * A child tapping again and again while the server is slow must not send
 * the request again (the join screen once hit the rate limit that way).
 * `Busy.run()` ignores a second call for the same key while the first one
 * is still in flight; `use:pending` (pending.ts) disables the button and
 * shows the spinning duck meanwhile.
 */
import { untrack } from 'svelte';

export class Busy {
  #keys = $state<string[]>([]);

  /** Something is in flight. */
  get on(): boolean {
    return this.#keys.length > 0;
  }

  /** This key is in flight (e.g. the one task card being reported). */
  is(key: string): boolean {
    return this.#keys.includes(key);
  }

  /**
   * Runs `fn` unless the same key is already running; then returns
   * undefined at once without calling it. Errors propagate to the caller.
   */
  async run<T>(fn: () => Promise<T> | T, key = ''): Promise<T | undefined> {
    // Untracked: called from an $effect, reading the keys must not make it re-run.
    if (untrack(() => this.#keys.includes(key))) return undefined;
    untrack(() => (this.#keys = [...this.#keys, key]));
    try {
      return await fn();
    } finally {
      this.#keys = untrack(() => this.#keys.filter((k) => k !== key));
    }
  }

  /**
   * Like run(), but ignored while anything else is in flight too: for
   * buttons on one screen that must not overlap (scan vs. code). The duck
   * goes on the tapped one via is(key); the others are just disabled.
   */
  async runSolo<T>(fn: () => Promise<T> | T, key: string): Promise<T | undefined> {
    if (untrack(() => this.#keys.length > 0)) return undefined;
    return this.run(fn, key);
  }
}
