/** Row types and DTO mappers. */
import { describeRecurrence, nextOccurrence, parseRRule, type LocalDate, type Rarity } from '@choreapp/core';
import { JA_SCRIPTS, NEUTRAL_THEME, type FamilyDto, type ItemDto, type JaScript, type MemberDto, type TaskDto } from '@choreapp/shared';

const CHILD_DEFAULT_THEME = 'kawaii';
import type { Env } from '../env.js';
import { all, allIn, first } from './db.js';
import { signedFileUrl } from './files.js';

export interface FamilyRow {
  id: string;
  name: string;
  timezone: string;
  quiet_from: string;
  quiet_to: string;
  reminder_time: string;
  price_common: number;
  price_rare: number;
  price_legendary: number;
  admin_member_id: string | null;
  created_at: number;
  /** Cron marker: local day the occurrence horizon was last topped up. */
  occ_through_date?: string | null;
  /** Cron marker: local day the reminder pass completed. */
  reminder_date?: string | null;
}

export interface MemberRow {
  id: string;
  family_id: string;
  role: 'parent' | 'child';
  name: string;
  avatar_key: string | null;
  avatar_item_id: string | null;
  frame_item_id: string | null;
  theme: string;
  locale: string;
  /** A child's Japanese writing (migration 0021); NULL until chosen. */
  ja_script?: string | null;
  /** A child may share notebook pages (migration 0024; 0 or 1, set by an adult). */
  notebook_share?: number;
  last_reminder_date: string | null;
  created_at: number;
  removed_at: number | null;
  avatar_item_key: string | null;
  frame_item_key: string | null;
  email: string | null;
  /** Live sessions of the member's own devices (not an adult's phone switched into a child's account). */
  devices: number;
}

export const MEMBER_SELECT = `
  SELECT m.*, ai.image_key AS avatar_item_key, fi.image_key AS frame_item_key, pl.email AS email,
         (SELECT COUNT(*) FROM session s WHERE s.member_id = m.id AND s.revoked_at IS NULL AND s.kind = 'device') AS devices
  FROM member m
  LEFT JOIN item ai ON ai.id = m.avatar_item_id
  LEFT JOIN item fi ON fi.id = m.frame_item_id
  LEFT JOIN parent_login pl ON pl.member_id = m.id`;

export interface TaskRow {
  id: string;
  family_id: string;
  series_id: string;
  title: string;
  icon: string;
  description: string | null;
  points: number;
  shared_mode: 'each' | 'any';
  start_date: string;
  end_date: string | null;
  due_time: string | null;
  recurrence: string | null;
  created_by: string;
  created_at: number;
  archived_at: number | null;
  /** Menu template it was assigned from (migration 0017); absent in rows built by older code paths. */
  template_id?: string | null;
}

export interface TemplateRow {
  id: string;
  family_id: string;
  title: string;
  icon: string;
  description: string | null;
  recurrence: string | null;
  points: number;
  shared_mode: 'each' | 'any';
  due_time: string | null;
  default_assignees: string;
  created_at: number;
  updated_at: number;
  archived_at: number | null;
}

export interface ItemRow {
  id: string;
  pack_id: string;
  kind: 'sticker' | 'avatar' | 'frame';
  name: string;
  album: string;
  rarity: Rarity;
  image_key: string;
  price: number | null;
  droppable: number;
  sort: number;
  deleted_at: number | null;
  /** Theme avatars: the app theme they belong to (free to wear). NULL for other items. */
  theme: string | null;
}

/**
 * A new member row with the defaults for their role (children start with the
 * kawaii theme, adults with the neutral one; built-in packs are on for everyone
 * unless the family switches them off). Shared by registration, invites and
 * children added without a phone.
 *
 * Language: the one the phone sent; else that of `localeOf` (the adult adding a
 * child without a phone); else Polish, which is what app versions from before
 * the translations speak.
 */
export function insertMember(
  db: D1Database,
  m: { id: string; familyId: string; role: 'parent' | 'child'; name: string; now: number; locale?: string; localeOf?: string },
): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO member (id, family_id, role, name, theme, created_at, locale)
       VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, (SELECT locale FROM member WHERE id = ?), 'pl'))`,
    )
    .bind(m.id, m.familyId, m.role, m.name, m.role === 'child' ? CHILD_DEFAULT_THEME : NEUTRAL_THEME, m.now, m.locale ?? null, m.localeOf ?? null);
}

export function familyDto(f: FamilyRow): FamilyDto {
  return {
    id: f.id,
    name: f.name,
    timezone: f.timezone,
    quietFrom: f.quiet_from,
    quietTo: f.quiet_to,
    reminderTime: f.reminder_time,
    prices: { common: f.price_common, rare: f.price_rare, legendary: f.price_legendary },
    adminMemberId: f.admin_member_id,
  };
}

export async function memberDto(env: Env, origin: string, m: MemberRow, includeEmail = false): Promise<MemberDto> {
  const avatarKey = m.avatar_item_key ?? m.avatar_key;
  return {
    id: m.id,
    role: m.role,
    name: m.name,
    avatarUrl: avatarKey ? await signedFileUrl(env, origin, avatarKey) : null,
    frameUrl: m.frame_item_key ? await signedFileUrl(env, origin, m.frame_item_key) : null,
    avatarItemId: m.avatar_item_id,
    frameItemId: m.frame_item_id,
    theme: m.theme,
    locale: m.locale,
    ...(JA_SCRIPTS.includes(m.ja_script as JaScript) ? { jaScript: m.ja_script as JaScript } : {}),
    connected: m.devices > 0,
    ...(m.role === 'child' && includeEmail ? { devices: m.devices, notebookShare: m.notebook_share === 1 } : {}),
    ...(includeEmail && m.email ? { email: m.email } : {}),
  };
}

export async function loadFamily(env: Env, familyId: string): Promise<FamilyRow> {
  const f = await first<FamilyRow>(env.DB, 'SELECT * FROM family WHERE id = ?', familyId);
  if (!f) throw new Error(`family ${familyId} missing`);
  return f;
}

export async function loadMember(env: Env, memberId: string): Promise<MemberRow | null> {
  return first<MemberRow>(env.DB, `${MEMBER_SELECT} WHERE m.id = ?`, memberId);
}

export async function loadMembers(env: Env, familyId: string): Promise<MemberRow[]> {
  return all<MemberRow>(
    env.DB,
    `${MEMBER_SELECT} WHERE m.family_id = ? AND m.removed_at IS NULL ORDER BY m.role DESC, m.created_at`,
    familyId,
  );
}

export function priceOf(item: Pick<ItemRow, 'price' | 'rarity'>, family: FamilyRow): number | null {
  if (item.price === null) return null;
  if (item.price > 0) return item.price;
  return { common: family.price_common, rare: family.price_rare, legendary: family.price_legendary }[item.rarity];
}

export async function itemDto(env: Env, origin: string, item: ItemRow, family: FamilyRow): Promise<ItemDto> {
  return {
    id: item.id,
    packId: item.pack_id,
    kind: item.kind,
    name: item.name,
    album: item.album,
    rarity: item.rarity,
    imageUrl: await signedFileUrl(env, origin, item.image_key),
    price: priceOf(item, family),
    droppable: !!item.droppable,
    ...(item.theme ? { theme: item.theme } : {}),
  };
}

export async function taskDtos(env: Env, tasks: TaskRow[], today: LocalDate): Promise<TaskDto[]> {
  const assignees = await allIn<{ task_id: string; member_id: string }>(
    env.DB,
    (ph) => `SELECT task_id, member_id FROM task_assignee WHERE task_id IN (${ph})`,
    tasks.map((t) => t.id),
  );
  // One-off tasks with a report can't be edited, only assigned again ("Zleć ponownie").
  const once = tasks.filter((t) => t.recurrence === null).map((t) => t.id);
  const withHistory = new Set(
    (
      await allIn<{ task_id: string }>(
        env.DB,
        (ph) => `SELECT DISTINCT o.task_id FROM occurrence o JOIN completion c ON c.occurrence_id = o.id WHERE o.task_id IN (${ph})`,
        once,
      )
    ).map((r) => r.task_id),
  );
  return tasks.map((t) => {
    const recurrence = parseRRule(t.recurrence);
    return {
      id: t.id,
      seriesId: t.series_id,
      title: t.title,
      icon: t.icon,
      description: t.description,
      points: t.points,
      sharedMode: t.shared_mode,
      startDate: t.start_date,
      endDate: t.end_date,
      dueTime: t.due_time,
      recurrence,
      recurrenceText: describeRecurrence(recurrence),
      assignees: assignees.filter((a) => a.task_id === t.id).map((a) => a.member_id),
      nextDate: nextOccurrence({ recurrence, startDate: t.start_date, endDate: t.end_date }, today),
      hasHistory: withHistory.has(t.id),
      templateId: t.template_id ?? null,
    };
  });
}
