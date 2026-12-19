export * from './locales.js';
export * from './format.js';
export type { AppMessages, ServerMessages, ToolMessages } from '../generated/keys.js';

import type { Vars } from './format.js';

/** `t('key')` for texts without variables, `t('key', { count })` otherwise: checked against the Polish source. */
export type VarsArg<M, K extends keyof M> = [M[K]] extends [never] ? [vars?: Vars] : [vars: Record<M[K] & string, string | number> & Vars];
