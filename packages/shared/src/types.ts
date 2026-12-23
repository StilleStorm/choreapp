/** Response shapes returned by the API. */
import type { ChildTaskState, LocalDate, LocalTime, NotebookPage, Rarity, Recurrence } from '@choreapp/core';

export type Role = 'parent' | 'child';

export interface ApiError {
  error: string;
  message?: string;
}

export interface FamilyDto {
  id: string;
  name: string;
  timezone: string;
  quietFrom: LocalTime;
  quietTo: LocalTime;
  reminderTime: LocalTime;
  prices: Record<Rarity, number>;
  /** The adult who registered the family; only they manage settings, adults and removals. */
  adminMemberId: string | null;
}

export type JaScript = 'kana' | 'furigana' | 'kanji';

export interface MemberDto {
  id: string;
  role: Role;
  name: string;
  /** Signed URL of the avatar image (photo or item), or null for initials. */
  avatarUrl: string | null;
  frameUrl: string | null;
  avatarItemId: string | null;
  frameItemId: string | null;
  theme: string;
  /** Language of the member's notifications, e-mails and labels (a code from packages/i18n). Missing in data cached by older versions: Polish. */
  locale?: string;
  /** A child's Japanese writing, once chosen (kana only, kanji with readings above, standard kanji). Missing: never chosen, standard kanji. */
  jaScript?: JaScript;
  email?: string;
  /** Whether a phone is currently logged in to this profile (own devices only). */
  connected?: boolean;
  /** Children, for adults: how many of the child's own devices are logged in (an adult's phone switched into the account doesn't count). */
  devices?: number;
  /**
   * Children, for adults and the child itself: an adult lets the child share notebook pages
   * (an image made on the phone, sent with the system share sheet). Missing: not allowed.
   */
  notebookShare?: boolean;
}

export interface SessionDto {
  token: string;
  me: MemberDto;
  family: FamilyDto;
}

export interface MeDto {
  me: MemberDto;
  family: FamilyDto;
  members: MemberDto[];
  /** Server clock and today's date in the family zone, so the app needs no clock of its own. */
  now: number;
  today: LocalDate;
}

export interface InviteDto {
  id: string;
  role: Role;
  memberId: string | null;
  memberName: string | null;
  /** A child's additional device: the child's other devices stay logged in. */
  addDevice: boolean;
  code: string;
  token: string;
  /** Payload encoded in the QR code. */
  qr: string;
  expiresAt: number;
  /** Server clock when the code was made, so the phone counts down without trusting its own clock. */
  now: number;
}

/** Whether the other phone has used a code yet. "gone" = revoked, replaced or expired. */
export interface InviteStatusDto {
  status: 'pending' | 'used' | 'gone';
}

export interface InviteSummaryDto {
  id: string;
  role: Role;
  memberId: string | null;
  memberName: string | null;
  expiresAt: number;
}

export interface InviteInfoDto {
  kind: 'join' | 'reconnect' | 'reset';
  role: Role;
  familyName: string;
  memberName: string | null;
  /** reconnect: true = another device (the others stay logged in), false = moving to a new phone (the others are logged out). */
  addDevice?: boolean;
}

export interface TaskDto {
  id: string;
  seriesId: string;
  title: string;
  icon: string;
  description: string | null;
  points: number;
  sharedMode: 'each' | 'any';
  startDate: LocalDate;
  endDate: LocalDate | null;
  dueTime: LocalTime | null;
  recurrence: Recurrence;
  recurrenceText: string;
  assignees: string[];
  nextDate: LocalDate | null;
  /** A one-off task someone has already reported: it can't be edited, only assigned again (POST /tasks/:id/reassign). */
  hasHistory: boolean;
  /** The menu template it was assigned from (1.0.21+), null if none. */
  templateId?: string | null;
}

/** A menu template ("Zadania") with what is currently assigned from it. */
export interface TemplateDto {
  id: string;
  title: string;
  icon: string;
  description: string | null;
  recurrence: Recurrence;
  recurrenceText: string;
  points: number;
  dueTime: LocalTime | null;
  sharedMode: 'each' | 'any';
  /** Suggested children (still in the family). */
  defaultAssignees: string[];
  /** Recurring series assigned from it that have not ended (filled by GET /templates/:id; the list sends []). */
  activeSeries: TaskDto[];
  /** Children with an active series or an upcoming one-off from it. */
  activeMembers: string[];
  /** Children on its upcoming one-off days (for a recurring template: days changed by hand). Since 1.0.22. */
  upcomingMembers?: string[];
  /** Latest date it was assigned for (one-offs), or null. */
  lastDate: LocalDate | null;
  /** Upcoming one-off days assigned from it (today or later). */
  upcoming: number;
  /** Those upcoming one-offs themselves, soonest first (filled by GET /templates/:id only). Since 1.0.29. */
  upcomingOnce?: TaskDto[];
}

export interface AgendaChildDto {
  memberId: string;
  state: ChildTaskState;
  canReport: boolean;
  completionId: string | null;
  reportedAt: number | null;
  rejection: { comment: string | null; at: number } | null;
  /** Praise the adult added when approving (1.0.31+), shown at the done task. */
  praise?: string | null;
}

export interface AgendaItemDto {
  occurrenceId: string;
  taskId: string;
  seriesId: string;
  date: LocalDate;
  title: string;
  icon: string;
  description: string | null;
  points: number;
  sharedMode: 'each' | 'any';
  dueTime: LocalTime | null;
  recurring: boolean;
  children: AgendaChildDto[];
  /** The menu template of the task (1.0.21+). */
  templateId?: string | null;
  /**
   * The task was added at/after this day's deadline (a parent put it on a past
   * day). Its children's state still says 'overdue' (older apps), but it is not
   * late: show it as to do, it never breaks a streak. Since 1.0.23.
   */
  addedLate?: boolean;
}

export interface AgendaDto {
  today: LocalDate;
  now: number;
  items: AgendaItemDto[];
  /** Pauses of the shown children that touch the range (1.0.31+). */
  pauses?: PauseDto[];
}

/** A child's pause (illness, a trip): no tasks from startDate to endDate, both included. Since 1.0.31. */
export interface PauseDto {
  id: string;
  memberId: string;
  startDate: LocalDate;
  endDate: LocalDate;
  reason: 'sick' | 'trip' | 'other' | null;
}

/** One report of a "Zatwierdź wszystkie" batch. */
export interface ApproveAllItemDto {
  completionId: string;
  /**
   * approved: approved now (or by the first try of this batch, then drop is null);
   * late: left for a decision one by one; gone: not waiting any more (another adult, removed).
   */
  status: 'approved' | 'late' | 'gone';
  /** Points given (approved only). */
  points?: number;
  drop?: DropResultDto | null;
}

export interface ApproveAllResultDto {
  items: ApproveAllItemDto[];
}

export interface ApprovalDto {
  completionId: string;
  occurrenceId: string;
  memberId: string;
  memberName: string;
  title: string;
  icon: string;
  points: number;
  date: LocalDate;
  reportedAt: number;
  late: boolean;
  /**
   * Late, but still on the task's own day: "Zalicz" (also for fewer points)
   * keeps the streak, "Odrzuć" breaks it. Since 1.0.23.
   */
  lateSameDay?: boolean;
}

export interface ItemDto {
  id: string;
  packId: string;
  kind: 'sticker' | 'avatar' | 'frame';
  /** Display name, in the requesting member's language for built-in items. */
  name: string;
  /** Japanese members only: `name` spelled in kana, when the catalogue has it. */
  nameKana?: string;
  /** The album's identity: its Polish name (routes, favourite album, grouping). Never translated. */
  album: string;
  /** The album's name in the member's language. Absent = show `album` (Polish member, custom album, older API). */
  albumName?: string;
  /** Japanese members only: `albumName` in kana. */
  albumNameKana?: string;
  rarity: Rarity;
  imageUrl: string;
  /** Effective price, or null when only available from drops. */
  price: number | null;
  droppable: boolean;
  owned?: boolean;
  /** Theme avatars only: the app theme this avatar belongs to. Free to wear, never sold. */
  theme?: string;
}

/** Why the child got a sticker, shown on the pack the child opens. */
export type RevealReason = 'first_task' | 'bonus_task' | 'streak' | 'shop';

/** A sticker the child has not opened yet (GET /v1/collection/new). */
export interface NewItemDto extends ItemDto {
  how: 'drop' | 'streak' | 'shop';
  reason: RevealReason;
  /** Streak packs: the streak length (days) that earned the pack. */
  streakDays: number | null;
  /** Stickers with the same bundle come out of one pack (a streak pack holds 3). */
  bundle: string;
}

export interface DropResultDto {
  points: number;
  items: ItemDto[];
  /** Points paid instead of stickers when the pool was empty. */
  fallbackPoints: number;
  streakPack: { threshold: number } | null;
}

export interface ApproveResultDto {
  completionId: string;
  drop: DropResultDto;
}

/** A parent marked a task done for a child. drop is null when a retried request found the earlier completion. */
export interface ParentCompleteResultDto {
  completionId: string;
  status: 'approved';
  drop: DropResultDto | null;
}

export interface StreakDto {
  current: number;
  longest: number;
  /** Next pack threshold and how many days are left. */
  nextPack: { threshold: number; daysLeft: number; rarity: 'rare' | 'legendary' };
  /**
   * "Tarcza": shields protecting the streak (see core/streak.ts). Optional
   * only so a newer app keeps working against an older API.
   */
  shields?: StreakShieldsDto;
  /**
   * Today's tasks still open while today can still grow the streak (0 when
   * nothing is left, today has no tasks or a task of today went overdue).
   * Optional so a newer app keeps working against an older API.
   */
  todayLeft?: number;
}

export interface StreakShieldsDto {
  held: number;
  max: number;
  /** Complete days towards the next shield, out of `every`. */
  progress: number;
  every: number;
  /** Days a shield saved the streak, newest first (at most 10). */
  used: string[];
}

export interface PointsDto {
  balance: number;
  earnedTotal: number;
  streak: StreakDto;
  ledger: LedgerEntryDto[];
}

export interface LedgerEntryDto {
  id: string;
  amount: number;
  /** task, drop_fallback, streak_fallback, shop, reward, reward_refund, bonus, piggy_in, piggy_out, piggy_bonus */
  reason: string;
  label: string;
  /** Japanese only: `label` spelled in kana, when that differs (for a child who reads kana or kanji with readings). */
  labelKana?: string;
  createdAt: number;
  /** bonus only: the parent's reason (also part of label). */
  note?: string | null;
}

/** A parent's bonus was added. */
export interface BonusResultDto {
  entry: LedgerEntryDto;
  balance: number;
}

export interface StatsDto {
  memberId: string;
  balance: number;
  earnedTotal: number;
  spentTotal: number;
  streak: StreakDto;
  /** Share of due tasks reported on time over the last 30 days (0-1), null if none. */
  onTimeRate30: number | null;
  approvedCount30: number;
  stickersOwned: number;
  stickersTotal: number;
  history: HistoryEntryDto[];
}

export interface HistoryEntryDto {
  date: LocalDate;
  title: string;
  icon: string;
  status: 'approved' | 'rejected' | 'reported' | 'missed' | 'closed';
  points: number;
  late: boolean;
  at: number | null;
}

export interface WeekCellDto {
  date: LocalDate;
  done: number;
  waiting: number;
  overdue: number;
  todo: number;
  upcoming: number;
}

export interface WeekDto {
  start: LocalDate;
  days: LocalDate[];
  rows: { memberId: string; cells: WeekCellDto[] }[];
  /** Pauses that touch the week (1.0.31+). */
  pauses?: PauseDto[];
}

export interface RewardDto {
  id: string;
  name: string;
  icon: string;
  cost: number;
  active: boolean;
  /** One-time reward: disappears from the shop once a child chooses it (older APIs omit it = permanent). */
  oneTime?: boolean;
  /** One-time reward that a child has already chosen (switched off until a refund or until the parent re-enables it). */
  used?: boolean;
  /** Parent list only (1.0.22+): children saving for this reward in their piggy bank. */
  savers?: { memberId: string; name: string; saved: number }[];
}

/** Skarbonka (1.0.22+): one goal from the shop, points saved towards it. */
export interface PiggyDto {
  goal: PiggyGoalDto | null;
  /** Points in the piggy (they left the wallet and come back on a withdrawal or break). */
  saved: number;
  /** The bonus paid on breaking at the goal (10% of the price, rounded up); 0 without an available goal. */
  bonus: number;
  /** What the piggy shows on the way (grows at 25/50/75/100%); a promise, paid only at the goal. */
  shownBonus: number;
  /** Saved covers the current price and the goal is still in the shop: it can be broken for the reward. */
  reached: boolean;
  /** How much more can go in now (0 without an available goal). */
  room: number;
  minGoal: number;
}

export interface PiggyGoalDto {
  kind: 'reward' | 'item';
  id: string;
  /** For a built-in item: in the requesting member's language. */
  name: string;
  /** Japanese members, built-in items only: `name` in kana. */
  nameKana?: string;
  /** reward: task icon key; item: null (use imageUrl). */
  icon: string | null;
  imageUrl: string | null;
  /** Current shop price (the goal follows price changes). */
  cost: number;
  /** false: no longer in the shop (hidden, switched off, chosen by a sibling, or the sticker is already owned). */
  available: boolean;
}

export interface PiggyBreakDto {
  /** Points back in the wallet from the piggy (including any surplus over the price). */
  returned: number;
  bonus: number;
  /** Set when broken for a parent reward (it waits for the parent like a normal choice). */
  redemptionId: string | null;
  /** Set when broken for a sticker (it is now the child's). */
  itemId: string | null;
  balance: number;
}

export interface RedemptionDto {
  id: string;
  rewardId: string;
  rewardName: string;
  rewardIcon: string;
  memberId: string;
  memberName: string;
  cost: number;
  status: 'requested' | 'delivered' | 'cancelled';
  createdAt: number;
  resolvedAt: number | null;
}

export interface ShopDto {
  balance: number;
  rewards: RewardDto[];
  items: ItemDto[];
  pending: RedemptionDto[];
}

export interface AlbumDto {
  /** The album's identity: its Polish name (same as `ItemDto.album`, `favoriteAlbum`). Never translated. */
  name: string;
  /** Name to show, in the member's language. Absent = show `name`. */
  title?: string;
  /** Japanese members only: `title` in kana. */
  titleKana?: string;
  owned: number;
  total: number;
  items: (ItemDto & { owned: boolean; isNew: boolean })[];
}

export interface CollectionDto {
  albums: AlbumDto[];
  avatars: (ItemDto & { owned: boolean })[];
  frames: (ItemDto & { owned: boolean })[];
  /**
   * Name of the child's favourite album, only while it is one of `albums`
   * (null otherwise). Optional so a newer app keeps working against an older API.
   */
  favoriteAlbum?: string | null;
}

export interface PackDto {
  id: string;
  /** For a built-in pack: in the requesting member's language. */
  name: string;
  /** Japanese members only: `name` in kana. */
  nameKana?: string;
  source: string;
  license: string;
  attribution: string | null;
  builtIn: boolean;
  active: boolean;
  itemCount: number;
  /** Album identities (Polish names). */
  albums: string[];
  /** Display names for `albums`, same order. Absent = show `albums`. */
  albumTitles?: string[];
}

export interface LicenseDto {
  pack: string;
  /** Japanese only: `pack` spelled in kana, when that differs. */
  packKana?: string;
  source: string;
  /** Japanese: `source` in kana, when it is a sentence and differs. */
  sourceKana?: string;
  license: string;
  attribution: string | null;
  /** Japanese: the attribution in kana, when it differs (a child who reads kana or furigana also opens this screen). */
  attributionKana?: string;
}

export interface AppReleaseDto {
  versionCode: number;
  versionName: string;
  url: string;
  notes: string | null;
  /** APK size in bytes, checked after the download (older APIs omit it). */
  size?: number | null;
  /** SHA-256 of the APK (hex), checked after the download when known. */
  sha256?: string | null;
}

/** One page in the notebook's index: its revision and what is on it. */
export interface NotebookPageInfo {
  id: string;
  rev: number;
  stickers: number;
  /** Drawn points. */
  ink: number;
  stamps: number;
  texts: number;
}

/** GET /v1/members/:id/notebook: the pages in order (no page saved yet = an empty list). ETag over the list. */
export interface NotebookIndexDto {
  /** The same as the ETag (without quotes), for the app to send back as If-None-Match. */
  tag: string;
  pages: NotebookPageInfo[];
}

/** GET /v1/members/:id/notebook/pages/:pageId. ETag = rev. Older saved pages may lack ink, stamps and texts. */
export interface NotebookPageDto {
  id: string;
  rev: number;
  page: NotebookPage;
}

/** PUT /v1/me/notebook/pages/:pageId. `replaced`: someone saved this page in between (another phone), and this save won. */
export interface NotebookSavedDto {
  rev: number;
  replaced: boolean;
}
