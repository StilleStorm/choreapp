/**
 * `use:pending={busy}` on a button that sends a request: while `busy` is
 * true the button is disabled, ignores taps, has aria-busy and shows the
 * spinning duck in place of its label (same size, so nothing jumps).
 * Pass `{ busy, disabled }` when the button has its own disabled rule too;
 * the action then owns the `disabled` property (don't also set it in markup).
 */
import { t } from './i18n.svelte.js';

export type PendingParam = boolean | { busy: boolean; disabled?: boolean };

function read(p: PendingParam): { busy: boolean; disabled: boolean | undefined } {
  return typeof p === 'boolean' ? { busy: p, disabled: undefined } : { busy: p.busy, disabled: p.disabled ?? false };
}

export function pending(node: HTMLButtonElement, param: PendingParam) {
  let busy = false;
  let sr: HTMLSpanElement | null = null;
  /** The last tap may land before the re-render that disables the button. */
  const block = (e: Event) => {
    if (!busy) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  node.addEventListener('click', block, true);

  function apply(p: PendingParam) {
    const { busy: next, disabled } = read(p);
    if (disabled !== undefined) node.disabled = next || disabled;
    else if (next) node.disabled = true;
    else if (busy) node.disabled = false;
    busy = next;
    node.classList.toggle('is-busy', next);
    if (next) node.setAttribute('aria-busy', 'true');
    else node.removeAttribute('aria-busy');
    if (next && !sr) {
      sr = document.createElement('span');
      sr.className = 'sr-only busy-sr';
      sr.textContent = t('pending.busy_label');
      node.appendChild(sr);
    } else if (!next && sr) {
      sr.remove();
      sr = null;
    }
  }
  apply(param);

  return {
    update: apply,
    destroy() {
      node.removeEventListener('click', block, true);
      sr?.remove();
    },
  };
}
