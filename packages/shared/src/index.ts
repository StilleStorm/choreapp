/**
 * Request schemas and response types shared by the API and the app.
 */
import { GRID_H, GRID_W, INK_COLORS, INK_SIZES, INK_TOOLS, NOTEBOOK, PAPER_COLORS, PAPER_PATTERNS, STAMP_ID, STAMP_SIZE, TEXT_SIZE, isLocalDate, isLocalTime, isValidTimeZone } from '@choreapp/core';
import { isLocale } from '@choreapp/i18n';
import { z } from 'zod';

export * from './types.js';

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export const localDate = z.string().refine(isLocalDate, 'invalid_date');
export const localTime = z.string().refine(isLocalTime, 'invalid_time');
export const timeZone = z.string().refine(isValidTimeZone, 'invalid_time_zone');
export const id = z.string().min(1).max(64);
const name = z.string().trim().min(1).max(40);
const email = z.string().trim().toLowerCase().email().max(200);
const password = z.string().min(8).max(200);
/** A language the app speaks (packages/i18n LOCALES); kept per member for push, e-mail and labels. */
export const locale = z.string().refine(isLocale, 'invalid_locale');
/** How a Japanese child reads (member.ja_script): kana only, kanji with readings above, or standard kanji. */
export const JA_SCRIPTS = ['kana', 'furigana', 'kanji'] as const;
export const jaScript = z.enum(JA_SCRIPTS);

export const THEMES = [
  'kawaii',
  'manga',
  'pixel',
  'neon',
  'forest',
  'magical',
  'shoujo',
  'notebook',
  'guild',
  'ink',
  'retro90',
  'space',
  'sport',
  'monsters',
  'ghosts',
  'idols',
  'lanterns',
  'waves',
  'detective',
  'bento',
  'ducks',
  'capybara',
  'axolotl',
  'comic',
  'minimal',
] as const;
export type ThemeId = (typeof THEMES)[number];
/** Adults may also keep the plain neutral style (the app's base tokens); it is their default. */
export const NEUTRAL_THEME = 'neutral';
/**
 * Not offered to adults: dark pages with light cards. Their light inputs, chips,
 * plain buttons and sheet titles sit outside the cards in the adults' forms and
 * get the page's light text colour, so they are unreadable there.
 */
export const ADULT_HIDDEN_THEMES: readonly string[] = ['guild', 'lanterns', 'detective'];
/** Every theme id the API stores; which ones a member may pick depends on the role. */
export const ALL_THEMES = [NEUTRAL_THEME, ...THEMES] as const;

/** Adults: neutral plus the readable themes. Children: any of the 25. */
export function themeAllowed(role: 'parent' | 'child', theme: string): boolean {
  if (role === 'child') return (THEMES as readonly string[]).includes(theme);
  return theme === NEUTRAL_THEME || ((THEMES as readonly string[]).includes(theme) && !ADULT_HIDDEN_THEMES.includes(theme));
}

// ---------------------------------------------------------------------------
// Auth, family, members, invites
// ---------------------------------------------------------------------------

export const registerBody = z.object({
  familyName: name,
  parentName: name,
  email,
  password,
  timezone: timeZone.optional(),
  /** The phone's app language. Apps from before the translations don't send it: Polish. */
  locale: locale.optional(),
});

export const loginBody = z.object({ email, password: z.string().min(1).max(200) });

export const updateMeBody = z.object({
  name: name.optional(),
  theme: z.enum(ALL_THEMES).optional(),
  locale: locale.optional(),
  jaScript: jaScript.optional(),
});

/** An adult changes their own login; both need the current password. */
export const changeEmailBody = z.object({ currentPassword: z.string().min(1).max(200), newEmail: email });
export const changePasswordBody = z.object({ currentPassword: z.string().min(1).max(200), newPassword: password });
/** An adult deletes their own account (or, as administrator, the whole family). */
export const deleteAccountBody = z.object({ currentPassword: z.string().min(1).max(200) });
/** An adult proves it's them (back from a child's account on their own phone, when the phone has no screen lock). */
export const verifyPasswordBody = z.object({ currentPassword: z.string().min(1).max(200) });
/** The administrator hands the role to another adult of the same family. */
export const transferAdminBody = z.object({ memberId: id, currentPassword: z.string().min(1).max(200) });

/** Forgotten password (adults only): a 6-digit code is e-mailed, then exchanged for a new password. */
export const forgotPasswordBody = z.object({ email });
export const resetPasswordBody = z.object({
  email,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
  newPassword: password,
});

export const appearanceBody = z.object({
  /** An owned avatar item or any theme avatar; null = use the uploaded photo (or initials). */
  avatarItemId: id.nullable(),
  frameItemId: id.nullable(),
});

/** The child's favourite sticker album (an album name from the collection); null clears it. */
export const favoriteAlbumBody = z.object({
  album: z.string().min(1).max(100).nullable(),
});

export const updateFamilyBody = z.object({
  name: name.optional(),
  timezone: timeZone.optional(),
  quietFrom: localTime.optional(),
  quietTo: localTime.optional(),
  reminderTime: localTime.optional(),
  priceCommon: z.number().int().min(1).max(10_000).optional(),
  priceRare: z.number().int().min(1).max(10_000).optional(),
  priceLegendary: z.number().int().min(1).max(10_000).optional(),
});

/** An adult changes a member of the family. `notebookShare` is a child's setting (adults only, never the child). */
export const updateMemberBody = z.object({
  name: name.optional(),
  locale: locale.optional(),
  jaScript: jaScript.optional(),
  notebookShare: z.boolean().optional(),
});

export const createInviteBody = z.object({
  role: z.enum(['parent', 'child']),
  /** Set to reconnect a child's new phone or reset a parent's password. */
  memberId: id.optional(),
  /** With a child's memberId: another device that keeps the child's other devices logged in. */
  addDevice: z.boolean().optional(),
});

/** An adult adds a child who has no phone (uses the adult's phone). Nickname only. */
/** Without `locale` the child gets the language of the adult who adds them. */
export const createChildBody = z.object({ name, locale: locale.optional() });

/** Either the QR token or the short code typed by hand. */
export const inviteRef = z
  .object({
    token: z.string().min(16).max(100).optional(),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/)
      .optional(),
  })
  .refine((v) => !!v.token !== !!v.code, 'token_or_code');

export const redeemInviteBody = z.object({
  token: z.string().min(16).max(100).optional(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/)
    .optional(),
  name: name.optional(),
  email: email.optional(),
  password: password.optional(),
  /** New members only (a child or another adult joining): the phone's app language; missing = Polish. */
  locale: locale.optional(),
});

export const registerDeviceBody = z.object({
  pushToken: z.string().min(10).max(4096),
  appVersion: z.string().max(40).optional(),
});

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export const recurrenceInput = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('once') }),
  z.object({ kind: z.literal('daily') }),
  z.object({
    kind: z.literal('weekly'),
    interval: z.number().int().min(1).max(12),
    days: z
      .array(z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6), z.literal(7)]))
      .min(1)
      .max(7),
  }),
  z.object({ kind: z.literal('monthly'), day: z.number().int().min(1).max(31) }),
]);

export const taskInput = z.object({
  title: z.string().trim().min(1).max(80),
  icon: z.string().min(1).max(60),
  description: z.string().trim().max(500).nullable().optional(),
  assignees: z.array(id).min(1).max(20),
  sharedMode: z.enum(['each', 'any']).default('each'),
  startDate: localDate,
  dueTime: localTime.nullable().optional(),
  recurrence: recurrenceInput,
  points: z.union([z.literal(5), z.literal(10), z.literal(20)]).default(10),
  /** The menu template this assignment is made from (1.0.21+). Older apps omit it. */
  templateId: id.optional(),
  /** PATCH of a series from the series editor (1.0.21+): changes start tomorrow, today stays as it is. */
  fromTomorrow: z.boolean().optional(),
});
export type TaskInput = z.infer<typeof taskInput>;

/** A menu template ("Zadania"): what to do plus the defaults an assignment starts from. */
export const templateInput = z.object({
  title: z.string().trim().min(1).max(80),
  icon: z.string().min(1).max(60),
  description: z.string().trim().max(500).nullable().optional(),
  recurrence: recurrenceInput,
  points: z.union([z.literal(5), z.literal(10), z.literal(20)]).default(10),
  dueTime: localTime.nullable().optional(),
  sharedMode: z.enum(['each', 'any']).default('each'),
  /** Children suggested when assigning (the last ones used). */
  defaultAssignees: z.array(id).max(20).default([]),
});
export type TemplateInput = z.infer<typeof templateInput>;

export const templatePatch = templateInput.extend({
  /** Also apply the changed fields to the template's active series, from tomorrow. */
  applyToSeries: z.boolean().default(false),
});
export type TemplatePatch = z.infer<typeof templatePatch>;

/** "Edytuj ten dzień": a changed copy of one day for some (or all) of its unfinished children. */
export const occurrenceEdit = z.object({
  memberIds: z.array(id).min(1).max(20),
  title: z.string().trim().min(1).max(80),
  icon: z.string().min(1).max(60),
  description: z.string().trim().max(500).nullable().optional(),
  points: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  dueTime: localTime.nullable().optional(),
  /** Move the day (today or later); omitted = the same day. */
  date: localDate.optional(),
});
export type OccurrenceEdit = z.infer<typeof occurrenceEdit>;

export const reportBody = z.object({
  /** Idempotency key generated on the phone; lets the offline queue retry safely. */
  clientOpId: z.string().min(8).max(64),
  /** When the child tapped "Zrobiłem" (offline queue); clamped server-side. */
  reportedAt: z.number().int().positive().optional(),
});

/** A parent ticks a task off for a child (child without a phone, or done together): approved right away. */
export const parentCompleteBody = z.object({
  memberId: id,
  /** Idempotency key generated when the sheet opens, so a double tap or a retry pays once. */
  clientOpId: z.string().min(8).max(64),
});

/** Biggest single bonus a parent can give ("Daj punkty"). */
export const BONUS_MAX = 500;
/** Longest reason for a bonus, shown in the child's points history. */
export const BONUS_REASON_MAX = 60;

/** Bonus points from a parent: only ever added (taking points away is not offered). */
export const piggyGoalBody = z.object({
  kind: z.enum(['reward', 'item']),
  id,
});

export const piggyAmountBody = z.object({
  amount: z.number().int().min(1).max(100_000),
});

export const bonusBody = z.object({
  amount: z.number().int().min(1).max(BONUS_MAX),
  reason: z.string().trim().min(1).max(BONUS_REASON_MAX),
  /** Idempotency key generated when the confirmation opens, so a double tap pays once. */
  clientOpId: z.string().min(8).max(64),
});

/**
 * Optional body of POST /completions/:id/approve (1.0.23+). "Zalicz za mniej":
 * fewer points than the task's, never more (the server checks). No body or no
 * points = the task's full points (older apps).
 */
export const approveBody = z.object({ points: z.number().int().min(0).max(1000).optional() });
export type ApproveBody = z.infer<typeof approveBody>;

export const rejectBody = z.object({ comment: z.string().trim().max(300).nullable().optional() });

/** Longest praise an adult can add to "Zatwierdź wszystkie" (completion.comment). */
export const PRAISE_MAX = 80;
/** Most reports one "Zatwierdź wszystkie" request approves (each runs the full approval; the app sends more in turn). */
export const APPROVE_ALL_MAX = 15;

/**
 * "Zatwierdź wszystkie" (1.0.31): the reports the adult saw on screen, approved
 * one by one through the same path as a single approval. Late reports are
 * skipped (they need "Zalicz" / "Za mniej" / "Odrzuć" one at a time).
 */
export const approveAllBody = z.object({
  completionIds: z.array(id).min(1).max(APPROVE_ALL_MAX),
  /** Optional praise for every one of them, shown to the child. */
  comment: z.string().trim().max(PRAISE_MAX).nullable().optional(),
  /** Idempotency key generated when the button is shown, so a retry approves once. */
  clientOpId: z.string().min(8).max(64),
});
export type ApproveAllBody = z.infer<typeof approveAllBody>;

// ---------------------------------------------------------------------------
// Pauza (1.0.31): illness or a trip, the child's tasks are off for some days
// ---------------------------------------------------------------------------

export const PAUSE_REASONS = ['sick', 'trip', 'other'] as const;
export type PauseReason = (typeof PAUSE_REASONS)[number];
/** Longest pause (days, both ends included): long summer holidays. */
export const PAUSE_MAX_DAYS = 92;
/** How far back a pause may start (a parent catching up on a sick day). */
export const PAUSE_PAST_DAYS = 7;

export const pauseBody = z.object({
  memberIds: z.array(id).min(1).max(20),
  startDate: localDate,
  endDate: localDate,
  reason: z.enum(PAUSE_REASONS).nullable().optional(),
});
export type PauseBody = z.infer<typeof pauseBody>;

/** Moves the end of a pause (shorter or longer). Ending it yesterday ends it now. */
export const pausePatch = z.object({ endDate: localDate });

// ---------------------------------------------------------------------------
// Notesik (the child's notebook, 1.0.30): stored and sent one page at a time
// ---------------------------------------------------------------------------

export { NOTEBOOK, PAPER_COLORS, PAPER_PATTERNS };

/** A page's paper. Pages saved before paper could be chosen get the default (lines, theme colour). */
export const notebookPaper = z.object({ p: z.enum(PAPER_PATTERNS), c: z.enum(PAPER_COLORS) });

/** Layout only: which sticker (item id) and where. Pictures come from the collection, never URLs. */
export const notebookSticker = z.object({
  item: id,
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  w: z.number().min(NOTEBOOK.minW).max(NOTEBOOK.maxW),
  r: z.number().min(-180).max(180),
});

const isGridPoints = (p: unknown[]) => {
  if (p.length < 2 || p.length % 2) return false;
  for (let i = 0; i < p.length; i++) {
    const v = p[i];
    if (!Number.isInteger(v) || (v as number) < 0 || (v as number) > (i % 2 ? GRID_H : GRID_W)) return false;
  }
  return true;
};
const isWidths = (w: unknown[]) => w.every((v) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 120);

/**
 * A drawn line: tool, palette colour, size and whole-number points on the page
 * grid. The point lists are checked in one loop (thousands of numbers; a
 * schema per number would cost the Worker far more time).
 */
export const notebookInk = z
  .object({
    k: z.enum(INK_TOOLS),
    c: z.number().int().min(0).max(INK_COLORS - 1),
    s: z.number().int().min(0).max(INK_SIZES - 1),
    p: z.array(z.unknown()).max(NOTEBOOK.inkPoints * 2).refine(isGridPoints, 'bad_points'),
    w: z.array(z.unknown()).max(NOTEBOOK.inkPoints).refine(isWidths, 'bad_widths').optional(),
  })
  .refine((l) => !l.w || l.w.length * 2 === l.p.length, 'bad_widths')
  .transform((l) => l as { k: (typeof INK_TOOLS)[number]; c: number; s: number; p: number[]; w?: number[] });

/** A built-in stamp by id (the app has the pictures; ids are not checked against a list). */
export const notebookStamp = z.object({
  k: z.string().regex(STAMP_ID),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  s: z.number().min(STAMP_SIZE.min).max(STAMP_SIZE.max),
  r: z.number().min(-180).max(180),
  c: z.number().int().min(0).max(INK_COLORS - 1).optional(),
});

export const notebookText = z.object({
  t: z
    .string()
    .min(1)
    .max(NOTEBOOK.textLen)
    .refine((t) => !/[\u0000-\u0009\u000b-\u001f\u007f]/.test(t), 'bad_text'),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  s: z.number().min(TEXT_SIZE.min).max(TEXT_SIZE.max),
  r: z.number().min(-180).max(180),
  c: z.number().int().min(0).max(INK_COLORS - 1),
});

export const notebookPage = z
  .object({
    bg: notebookPaper.default({ p: 'lines', c: 'theme' }),
    stickers: z.array(notebookSticker).max(NOTEBOOK.perPage),
    ink: z.array(notebookInk).max(NOTEBOOK.inkLines).default([]),
    stamps: z.array(notebookStamp).max(NOTEBOOK.stamps).default([]),
    texts: z.array(notebookText).max(NOTEBOOK.texts).default([]),
  })
  .refine((p) => p.ink.reduce((n, l) => n + l.p.length / 2, 0) <= NOTEBOOK.inkPoints, 'too_many_points');
export type NotebookPageInput = z.infer<typeof notebookPage>;

/** Page ids are made by the app (a page may be started without the internet). */
export const NOTEBOOK_PAGE_ID = /^[A-Za-z0-9_-]{8,40}$/;

/** PUT /v1/me/notebook/pages/:pageId: one page, with the revision it was edited from (0 = new). */
export const notebookPageBody = z.object({
  baseRev: z.number().int().min(0),
  page: notebookPage,
});
export type NotebookPageBody = z.infer<typeof notebookPageBody>;

// ---------------------------------------------------------------------------
// Shop, rewards, packs
// ---------------------------------------------------------------------------

export const rewardInput = z.object({
  name: z.string().trim().min(1).max(60),
  icon: z.string().min(1).max(60),
  cost: z.number().int().min(1).max(100_000),
  active: z.boolean().default(true),
  /** One-time reward. Omitted (older apps) = permanent on create, unchanged on edit. */
  oneTime: z.boolean().optional(),
});

/**
 * Families' own sticker packs ("Własna paczka" + adding images). Off in the free
 * version: the app hides the buttons and the API refuses creating packs and
 * uploading images (feature_disabled). Packs made earlier keep working. The one
 * switch to turn it back on (e.g. as a premium feature).
 */
export const CUSTOM_PACKS_ENABLED = false;

export const packInput = z.object({
  name: z.string().trim().min(1).max(60),
  source: z.string().trim().min(1).max(300),
  license: z.string().trim().min(1).max(100),
  attribution: z.string().trim().max(500).nullable().optional(),
  active: z.boolean().default(true),
});

export const packUpdate = packInput.partial();

export const itemUpdate = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  album: z.string().trim().min(1).max(60).optional(),
  rarity: z.enum(['common', 'rare', 'legendary']).optional(),
  kind: z.enum(['sticker', 'avatar', 'frame']).optional(),
  /** null = drop only, 0 = family default for the rarity, >0 = fixed price. */
  price: z.number().int().min(0).max(100_000).nullable().optional(),
  droppable: z.boolean().optional(),
});
