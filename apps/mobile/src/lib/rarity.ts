import type { Rarity } from '@choreapp/core';
import { t } from './i18n.svelte.js';

export type ItemKind = 'sticker' | 'avatar' | 'frame';

/** "Rzadka" */
export function rarityLabel(rarity: Rarity): string {
  return t(`rarity.${rarity}`);
}

/** "Naklejka" */
export function kindLabel(kind: ItemKind): string {
  return t(`item_kind.${kind}`);
}
