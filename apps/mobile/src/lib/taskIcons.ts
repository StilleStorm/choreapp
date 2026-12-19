/** Built-in task icons (Fluent Emoji, MIT, bundled in the APK under static/icons/tasks). */

import { t, tMaybe } from './i18n.svelte.js';

export const TASK_ICON_GROUPS = ['home', 'kitchen', 'hygiene', 'clothes', 'school', 'hobbies', 'sport', 'pets', 'nature', 'other', 'rewards'] as const;
export type TaskIconGroup = (typeof TASK_ICON_GROUPS)[number];

/** Names are in the dictionaries: iconLabel(id) and iconGroupLabel(group). */
export interface TaskIcon {
  id: string;
  group: TaskIconGroup;
}

/** An icon's name in the app language (`task_icon.<id>`); '' for an unknown icon. */
export function iconLabel(id: string): string {
  return tMaybe(`task_icon.${id}`) ?? '';
}

/** A picker group's heading (`task_icon.group_<group>`). */
export function iconGroupLabel(group: TaskIconGroup): string {
  return t(`task_icon.group_${group}`);
}

export const TASK_ICONS: TaskIcon[] = [
  { id: 'broom', group: 'home' },
  { id: 'bucket', group: 'home' },
  { id: 'sponge', group: 'home' },
  { id: 'plate', group: 'home' },
  { id: 'bed', group: 'home' },
  { id: 'basket', group: 'home' },
  { id: 'trash', group: 'home' },
  { id: 'recycle', group: 'home' },
  { id: 'window', group: 'home' },
  { id: 'couch', group: 'home' },
  { id: 'toilet', group: 'home' },
  { id: 'paper', group: 'home' },
  { id: 'toolbox', group: 'home' },
  { id: 'house', group: 'home' },
  { id: 'cart', group: 'home' },
  { id: 'package', group: 'home' },
  { id: 'teddy', group: 'home' },
  { id: 'puzzle', group: 'home' },
  { id: 'cooking', group: 'kitchen' },
  { id: 'pot', group: 'kitchen' },
  { id: 'bread', group: 'kitchen' },
  { id: 'salad', group: 'kitchen' },
  { id: 'apple', group: 'kitchen' },
  { id: 'carrot', group: 'kitchen' },
  { id: 'milk', group: 'kitchen' },
  { id: 'tea', group: 'kitchen' },
  { id: 'knife', group: 'kitchen' },
  { id: 'toothbrush', group: 'hygiene' },
  { id: 'tooth', group: 'hygiene' },
  { id: 'shower', group: 'hygiene' },
  { id: 'bath', group: 'hygiene' },
  { id: 'soap', group: 'hygiene' },
  { id: 'lotion', group: 'hygiene' },
  { id: 'pill', group: 'hygiene' },
  { id: 'tshirt', group: 'clothes' },
  { id: 'socks', group: 'clothes' },
  { id: 'jeans', group: 'clothes' },
  { id: 'coat', group: 'clothes' },
  { id: 'sneaker', group: 'clothes' },
  { id: 'cap', group: 'clothes' },
  { id: 'books', group: 'school' },
  { id: 'book', group: 'school' },
  { id: 'pencil', group: 'school' },
  { id: 'notebook', group: 'school' },
  { id: 'backpack', group: 'school' },
  { id: 'abacus', group: 'school' },
  { id: 'ruler', group: 'school' },
  { id: 'globe', group: 'school' },
  { id: 'testtube', group: 'school' },
  { id: 'laptop', group: 'school' },
  { id: 'memo', group: 'school' },
  { id: 'palette', group: 'hobbies' },
  { id: 'crayon', group: 'hobbies' },
  { id: 'paintbrush', group: 'hobbies' },
  { id: 'scissors', group: 'hobbies' },
  { id: 'piano', group: 'hobbies' },
  { id: 'guitar', group: 'hobbies' },
  { id: 'violin', group: 'hobbies' },
  { id: 'drum', group: 'hobbies' },
  { id: 'microphone', group: 'hobbies' },
  { id: 'chess', group: 'hobbies' },
  { id: 'yarn', group: 'hobbies' },
  { id: 'soccer', group: 'sport' },
  { id: 'basketball', group: 'sport' },
  { id: 'bicycle', group: 'sport' },
  { id: 'skate', group: 'sport' },
  { id: 'kite', group: 'sport' },
  { id: 'goggles', group: 'sport' },
  { id: 'hike', group: 'sport' },
  { id: 'dog', group: 'pets' },
  { id: 'cat', group: 'pets' },
  { id: 'hamster', group: 'pets' },
  { id: 'rabbit', group: 'pets' },
  { id: 'fish', group: 'pets' },
  { id: 'bird', group: 'pets' },
  { id: 'bone', group: 'pets' },
  { id: 'paws', group: 'pets' },
  { id: 'plant', group: 'nature' },
  { id: 'seedling', group: 'nature' },
  { id: 'leaves', group: 'nature' },
  { id: 'snow', group: 'nature' },
  { id: 'droplet', group: 'nature' },
  { id: 'tree', group: 'nature' },
  { id: 'alarm', group: 'other' },
  { id: 'hourglass', group: 'other' },
  { id: 'bulb', group: 'other' },
  { id: 'gift', group: 'other' },
  { id: 'hug', group: 'other' },
  { id: 'phone', group: 'other' },
  { id: 'star', group: 'other' },
  { id: 'sparkles', group: 'other' },
  { id: 'party', group: 'other' },
  { id: 'rocket', group: 'other' },
  { id: 'game', group: 'rewards' },
  { id: 'icecream', group: 'rewards' },
  { id: 'pizza', group: 'rewards' },
  { id: 'movie', group: 'rewards' },
  { id: 'popcorn', group: 'rewards' },
  { id: 'ticket', group: 'rewards' },
  { id: 'money', group: 'rewards' },
  { id: 'coin', group: 'rewards' },
  { id: 'mobile', group: 'rewards' },
  { id: 'tv', group: 'rewards' },
  { id: 'balloon', group: 'rewards' },
  { id: 'donut', group: 'rewards' },
  { id: 'candy', group: 'rewards' },
  { id: 'rollercoaster', group: 'rewards' },
  { id: 'camping', group: 'rewards' },
  { id: 'toy', group: 'rewards' },
  { id: 'bookgift', group: 'rewards' },
  { id: 'burger', group: 'rewards' },
  { id: 'bubbletea', group: 'rewards' },
  { id: 'crown', group: 'rewards' },
  { id: 'latenight', group: 'rewards' },
  { id: 'dogwalk', group: 'rewards' },
  { id: 'art', group: 'rewards' },
  { id: 'ferris', group: 'rewards' },
  { id: 'music', group: 'rewards' },
  { id: 'match', group: 'rewards' },
];

export const DEFAULT_TASK_ICON = 'sparkles';
export const DEFAULT_REWARD_ICON = 'gift';

/** Icons in picker order for rewards: the rewards group first, pocket money at the very top. */
export const REWARD_ICON_GROUPS: TaskIconGroup[] = ['rewards', ...TASK_ICON_GROUPS.filter((g) => g !== 'rewards')];
const REWARD_FIRST = ['money', 'coin'];
export const REWARD_ICONS: TaskIcon[] = [
  ...REWARD_FIRST.map((id) => TASK_ICONS.find((i) => i.id === id)!),
  ...TASK_ICONS.filter((i) => !REWARD_FIRST.includes(i.id)),
];

export function taskIconUrl(id: string): string {
  return `/icons/tasks/${TASK_ICONS.some((i) => i.id === id) ? id : DEFAULT_TASK_ICON}.webp`;
}
