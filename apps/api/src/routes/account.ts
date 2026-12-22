/** Registration, login, the current member, family settings and members. */
import { DEFAULT_TIME_ZONE, localDateAt } from '@choreapp/core';
import {
  appearanceBody,
  changeEmailBody,
  changePasswordBody,
  deleteAccountBody,
  createChildBody,
  loginBody,
  registerBody,
  themeAllowed,
  transferAdminBody,
  registerDeviceBody,
  updateFamilyBody,
  updateMeBody,
  updateMemberBody,
  verifyPasswordBody,
  type MeDto,
  type SessionDto,
} from '@choreapp/shared';
import { Hono } from 'hono';
import type { AppBindings, Env } from '../env.js';
import { assertFamilyAdmin, clientIp, createSession, isFamilyAdmin, requireAdmin, requireParent, revokeMemberSessions } from '../lib/auth.js';
import { PASSWORD_ITERATIONS, hashPassword, newId, verifyPassword } from '../lib/crypto.js';
import { first, hit, isLimited, isUniqueViolation, run } from '../lib/db.js';
import { IMAGE_TYPES, MAX_AVATAR_BYTES } from '../lib/files.js';
import { ApiError, badRequest, body, conflict, forbidden, notFound } from '../lib/http.js';
import { familyDto, insertMember, loadFamily, loadMember, loadMembers, memberDto } from '../lib/rows.js';
import { ACTIVE_PACKS } from '../services/catalog.js';
import { eraseFamily, eraseMember } from '../services/erase.js';
import { rescheduleHeld } from '../services/notify.js';

const FAIL_WINDOW = 15 * 60_000;
/** E-mail changes (with the right password) per adult per hour. */
export const EMAIL_CHANGE_LIMIT = 5;

export async function sessionResponse(env: Env, origin: string, memberId: string, token: string): Promise<SessionDto> {
  const m = (await loadMember(env, memberId))!;
  const f = await loadFamily(env, m.family_id);
  return { token, me: await memberDto(env, origin, m, true), family: familyDto(f) };
}

/** Checks an adult's current password before they change their own login; limits guessing. */
async function assertCurrentPassword(env: Env, memberId: string, password: string): Promise<void> {
  const key = `pw-check:${memberId}`;
  if (await isLimited(env.DB, key, 10, FAIL_WINDOW)) throw new ApiError(429, 'too_many_attempts');
  const login = await first<{ password_hash: string; password_salt: string; password_iterations: number }>(
    env.DB,
    'SELECT password_hash, password_salt, password_iterations FROM parent_login WHERE member_id = ?',
    memberId,
  );
  const ok =
    login &&
    (await verifyPassword(password, { hash: login.password_hash, salt: login.password_salt, iterations: login.password_iterations }));
  if (!ok) {
    await hit(env.DB, key, 1000, FAIL_WINDOW);
    throw forbidden('wrong_password');
  }
}

export const publicAccount = new Hono<AppBindings>()
  .post('/auth/register', async (c) => {
    const b = await body(c, registerBody);
    if (!(await hit(c.env.DB, `register:${clientIp(c.req.raw)}`, 10, 60 * 60_000))) {
      throw new ApiError(429, 'too_many_attempts');
    }
    const now = Date.now();
    const familyId = newId();
    const memberId = newId();
    const pw = await hashPassword(b.password);
    try {
      await c.env.DB.batch([
        c.env.DB.prepare('INSERT INTO family (id, name, timezone, created_at) VALUES (?, ?, ?, ?)').bind(
          familyId,
          b.familyName,
          b.timezone ?? DEFAULT_TIME_ZONE,
          now,
        ),
        insertMember(c.env.DB, { id: memberId, familyId, role: 'parent', name: b.parentName, now, locale: b.locale }),
        c.env.DB.prepare(
          'INSERT INTO parent_login (member_id, email, password_hash, password_salt, password_iterations) VALUES (?, ?, ?, ?, ?)',
        ).bind(memberId, b.email, pw.hash, pw.salt, pw.iterations),
        // The founder administers the family (set after the member row exists, for the foreign key).
        c.env.DB.prepare('UPDATE family SET admin_member_id = ? WHERE id = ?').bind(memberId, familyId),
      ]);
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict('email_taken');
      throw e;
    }
    const { token } = await createSession(c.env.DB, memberId, now);
    return c.json(await sessionResponse(c.env, new URL(c.req.url).origin, memberId, token), 201);
  })

  .post('/auth/login', async (c) => {
    const b = await body(c, loginBody);
    const ipKey = `login-ip:${clientIp(c.req.raw)}`;
    const emailKey = `login-email:${b.email}`;
    if ((await isLimited(c.env.DB, ipKey, 20, FAIL_WINDOW)) || (await isLimited(c.env.DB, emailKey, 10, FAIL_WINDOW))) {
      throw new ApiError(429, 'too_many_attempts');
    }
    const login = await first<{ member_id: string; password_hash: string; password_salt: string; password_iterations: number }>(
      c.env.DB,
      `SELECT pl.* FROM parent_login pl JOIN member m ON m.id = pl.member_id
        WHERE pl.email = ? AND m.removed_at IS NULL`,
      b.email,
    );
    const ok =
      login &&
      (await verifyPassword(b.password, {
        hash: login.password_hash,
        salt: login.password_salt,
        iterations: login.password_iterations,
      }));
    if (!login || !ok) {
      await hit(c.env.DB, ipKey, 1000, FAIL_WINDOW);
      await hit(c.env.DB, emailKey, 1000, FAIL_WINDOW);
      throw new ApiError(401, 'invalid_credentials');
    }
    if (login.password_iterations < PASSWORD_ITERATIONS) {
      const pw = await hashPassword(b.password);
      await run(
        c.env.DB,
        'UPDATE parent_login SET password_hash = ?, password_salt = ?, password_iterations = ? WHERE member_id = ?',
        pw.hash,
        pw.salt,
        pw.iterations,
        login.member_id,
      );
    }
    const { token } = await createSession(c.env.DB, login.member_id);
    return c.json(await sessionResponse(c.env, new URL(c.req.url).origin, login.member_id, token));
  });

export const account = new Hono<AppBindings>()
  .post('/auth/logout', async (c) => {
    const { sessionId } = c.get('auth');
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE session SET revoked_at = ? WHERE id = ?').bind(Date.now(), sessionId),
      c.env.DB.prepare('DELETE FROM device WHERE session_id = ?').bind(sessionId),
    ]);
    return c.json({ ok: true });
  })

  .get('/me', async (c) => {
    const { memberId, familyId } = c.get('auth');
    const origin = new URL(c.req.url).origin;
    const [me, family, members] = await Promise.all([
      loadMember(c.env, memberId),
      loadFamily(c.env, familyId),
      loadMembers(c.env, familyId),
    ]);
    const now = Date.now();
    const isParent = me!.role === 'parent';
    const dto: MeDto = {
      me: await memberDto(c.env, origin, me!, true),
      family: familyDto(family),
      members: await Promise.all(members.map((m) => memberDto(c.env, origin, m, isParent))),
      now,
      today: localDateAt(now, family.timezone),
    };
    return c.json(dto);
  })

  .patch('/me', async (c) => {
    const b = await body(c, updateMeBody);
    const { memberId, role } = c.get('auth');
    // Adults: neutral or a readable theme; children: one of the 25 themes.
    if (b.theme !== undefined && !themeAllowed(role, b.theme)) throw badRequest('invalid_input');
    if (b.name !== undefined) await run(c.env.DB, 'UPDATE member SET name = ? WHERE id = ?', b.name, memberId);
    if (b.theme !== undefined) await run(c.env.DB, 'UPDATE member SET theme = ? WHERE id = ?', b.theme, memberId);
    if (b.locale !== undefined) await run(c.env.DB, 'UPDATE member SET locale = ? WHERE id = ?', b.locale, memberId);
    if (b.jaScript !== undefined) await run(c.env.DB, 'UPDATE member SET ja_script = ? WHERE id = ?', b.jaScript, memberId);
    return c.json(await memberDto(c.env, new URL(c.req.url).origin, (await loadMember(c.env, memberId))!, true));
  })

  /** An adult changes their own login e-mail. */
  .post('/me/email', requireParent, async (c) => {
    const b = await body(c, changeEmailBody);
    const { memberId } = c.get('auth');
    // The password comes first, so nobody can probe which e-mails have accounts without it;
    // the limit keeps even the account owner from enumerating many addresses.
    await assertCurrentPassword(c.env, memberId, b.currentPassword);
    if (!(await hit(c.env.DB, `email-change:${memberId}`, EMAIL_CHANGE_LIMIT, 60 * 60_000))) {
      throw new ApiError(429, 'too_many_attempts');
    }
    const taken = await first(c.env.DB, 'SELECT 1 FROM parent_login WHERE email = ? AND member_id != ?', b.newEmail, memberId);
    if (taken) throw conflict('email_taken');
    try {
      await run(c.env.DB, 'UPDATE parent_login SET email = ? WHERE member_id = ?', b.newEmail, memberId);
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict('email_taken');
      throw e;
    }
    return c.json(await memberDto(c.env, new URL(c.req.url).origin, (await loadMember(c.env, memberId))!, true));
  })

  /** An adult changes their own password; their other phones are logged out. */
  .post('/me/password', requireParent, async (c) => {
    const b = await body(c, changePasswordBody);
    const { memberId, sessionId } = c.get('auth');
    await assertCurrentPassword(c.env, memberId, b.currentPassword);
    const pw = await hashPassword(b.newPassword);
    await run(
      c.env.DB,
      'UPDATE parent_login SET password_hash = ?, password_salt = ?, password_iterations = ? WHERE member_id = ?',
      pw.hash,
      pw.salt,
      pw.iterations,
      memberId,
    );
    await revokeMemberSessions(c.env.DB, memberId, Date.now(), sessionId);
    return c.json({ ok: true });
  })

  /**
   * Back from a child's account on the adult's own phone: checks the adult's password
   * when the phone has no screen lock (biometrics/PIN are checked on the phone). Limited like
   * every other password check.
   */
  .post('/auth/verify-password', requireParent, async (c) => {
    const b = await body(c, verifyPasswordBody);
    await assertCurrentPassword(c.env, c.get('auth').memberId, b.currentPassword);
    return c.json({ ok: true });
  })

  /**
   * An adult hands their own phone to a child without a phone: a session for a child of
   * their own family (any adult, like inviting children), marked as a swap so it doesn't count
   * as the child's device and never gets push notifications. The app logs it out when the adult
   * switches back; moving the child to a new phone or removing the child ends it too.
   */
  .post('/members/:id/session', requireParent, async (c) => {
    const { familyId } = c.get('auth');
    const m = await first<{ id: string }>(
      c.env.DB,
      "SELECT id FROM member WHERE id = ? AND family_id = ? AND role = 'child' AND removed_at IS NULL",
      c.req.param('id'),
      familyId,
    );
    if (!m) throw notFound('member_not_found');
    const { token } = await createSession(c.env.DB, m.id, Date.now(), 'swap');
    return c.json(await sessionResponse(c.env, new URL(c.req.url).origin, m.id, token), 201);
  })

  /**
   * An adult adds a child who has no phone of their own (any adult, like inviting children).
   * Only a nickname; the child uses the adult's phone (switch into the account) or gets a
   * device later from their profile in Settings.
   */
  .post('/members', requireParent, async (c) => {
    const b = await body(c, createChildBody);
    const { familyId, memberId } = c.get('auth');
    const id = newId();
    await insertMember(c.env.DB, { id, familyId, role: 'child', name: b.name, now: Date.now(), locale: b.locale, localeOf: memberId }).run();
    return c.json(await memberDto(c.env, new URL(c.req.url).origin, (await loadMember(c.env, id))!, true), 201);
  })

  /** Raw image body; the app resizes to 256 px WebP before upload. Adults only: children use avatars (Google Play Families). */
  .put('/me/avatar', async (c) => {
    const { memberId, familyId, role } = c.get('auth');
    if (role !== 'parent') throw forbidden('child_photo_not_allowed');
    const type = (c.req.header('Content-Type') ?? '').split(';')[0]!.trim();
    const ext = IMAGE_TYPES[type];
    if (!ext || ext === 'svg') throw badRequest('unsupported_image_type');
    const data = await c.req.arrayBuffer();
    if (data.byteLength === 0) throw badRequest('empty_image');
    if (data.byteLength > MAX_AVATAR_BYTES) throw new ApiError(413, 'image_too_large');
    const key = `families/${familyId}/avatars/${memberId}-${Date.now()}.${ext}`;
    await c.env.FILES.put(key, data, { httpMetadata: { contentType: type } });
    const old = await first<{ avatar_key: string | null }>(c.env.DB, 'SELECT avatar_key FROM member WHERE id = ?', memberId);
    await run(c.env.DB, 'UPDATE member SET avatar_key = ?, avatar_item_id = NULL WHERE id = ?', key, memberId);
    if (old?.avatar_key) await c.env.FILES.delete(old.avatar_key);
    return c.json(await memberDto(c.env, new URL(c.req.url).origin, (await loadMember(c.env, memberId))!, true));
  })

  /**
   * Pick an owned avatar / frame item, or any theme avatar the family has not
   * switched off (or null to go back to the photo / no frame).
   */
  .put('/me/appearance', async (c) => {
    const b = await body(c, appearanceBody);
    const { memberId, familyId } = c.get('auth');
    for (const [itemId, kind] of [
      [b.avatarItemId, 'avatar'],
      [b.frameItemId, 'frame'],
    ] as const) {
      if (!itemId) continue;
      const allowed = await first(
        c.env.DB,
        `SELECT 1 FROM item i
          WHERE i.id = ?2 AND i.kind = ?3
            AND (EXISTS (SELECT 1 FROM member_item mi WHERE mi.member_id = ?4 AND mi.item_id = i.id)
                 OR (i.theme IS NOT NULL AND i.deleted_at IS NULL AND i.pack_id IN (${ACTIVE_PACKS})))`,
        familyId,
        itemId,
        kind,
        memberId,
      );
      if (!allowed) throw forbidden('item_not_owned');
    }
    await run(
      c.env.DB,
      'UPDATE member SET avatar_item_id = ?, frame_item_id = ? WHERE id = ?',
      b.avatarItemId,
      b.frameItemId,
      memberId,
    );
    return c.json(await memberDto(c.env, new URL(c.req.url).origin, (await loadMember(c.env, memberId))!, true));
  })

  .post('/devices', async (c) => {
    const b = await body(c, registerDeviceBody);
    const { memberId, sessionId, sessionKind } = c.get('auth');
    // An adult's phone switched into a child's account must not get the child's notifications.
    if (sessionKind === 'swap') return c.json({ ok: true });
    const now = Date.now();
    // One row per phone and member: a child's phone in two families gets
    // notifications from both. Re-registering refreshes the session link.
    await run(
      c.env.DB,
      `INSERT INTO device (id, member_id, session_id, push_token, app_version, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(push_token, member_id) DO UPDATE SET session_id = excluded.session_id,
         app_version = excluded.app_version, last_seen_at = excluded.last_seen_at`,
      newId(),
      memberId,
      sessionId,
      b.pushToken,
      b.appVersion ?? null,
      now,
      now,
    );
    return c.json({ ok: true });
  })

  .get('/family', async (c) => c.json(familyDto(await loadFamily(c.env, c.get('auth').familyId))))

  .patch('/family', requireParent, requireAdmin, async (c) => {
    const b = await body(c, updateFamilyBody);
    const { familyId } = c.get('auth');
    const columns: [keyof typeof b, string][] = [
      ['name', 'name'],
      ['timezone', 'timezone'],
      ['quietFrom', 'quiet_from'],
      ['quietTo', 'quiet_to'],
      ['reminderTime', 'reminder_time'],
      ['priceCommon', 'price_common'],
      ['priceRare', 'price_rare'],
      ['priceLegendary', 'price_legendary'],
    ];
    const sets: string[] = [];
    const args: (string | number)[] = [];
    for (const [field, column] of columns) {
      if (b[field] !== undefined) {
        sets.push(`${column} = ?`);
        args.push(b[field]);
      }
    }
    if (sets.length > 0) await run(c.env.DB, `UPDATE family SET ${sets.join(', ')} WHERE id = ?`, ...args, familyId);
    const family = await loadFamily(c.env, familyId);
    if (b.quietFrom !== undefined || b.quietTo !== undefined || b.timezone !== undefined) await rescheduleHeld(c.env, family);
    return c.json(familyDto(family));
  })

  .get('/members', async (c) => {
    const { familyId, role } = c.get('auth');
    const origin = new URL(c.req.url).origin;
    const members = await loadMembers(c.env, familyId);
    return c.json(await Promise.all(members.map((m) => memberDto(c.env, origin, m, role === 'parent'))));
  })

  .patch('/members/:id', requireParent, async (c) => {
    const b = await body(c, updateMemberBody);
    const m = await loadMember(c.env, c.req.param('id'));
    const auth = c.get('auth');
    if (!m || m.family_id !== auth.familyId || m.removed_at) throw notFound();
    // Children are everyone's; another adult's profile is the administrator's.
    if (m.role === 'parent' && m.id !== auth.memberId) await assertFamilyAdmin(c.env.DB, auth);
    // Sharing notebook pages is a child's setting, decided by an adult (the child cannot reach this route).
    if (b.notebookShare !== undefined && m.role !== 'child') throw badRequest('invalid_input');
    if (b.name !== undefined) await run(c.env.DB, 'UPDATE member SET name = ? WHERE id = ?', b.name, m.id);
    if (b.locale !== undefined) await run(c.env.DB, 'UPDATE member SET locale = ? WHERE id = ?', b.locale, m.id);
    if (b.jaScript !== undefined) await run(c.env.DB, 'UPDATE member SET ja_script = ? WHERE id = ?', b.jaScript, m.id);
    if (b.notebookShare !== undefined) await run(c.env.DB, 'UPDATE member SET notebook_share = ? WHERE id = ?', b.notebookShare ? 1 : 0, m.id);
    return c.json(await memberDto(c.env, new URL(c.req.url).origin, (await loadMember(c.env, m.id))!, true));
  })

  /** Deletes a member and all their data (points, stickers, history, photo); their phones are logged out. */
  .delete('/members/:id', requireParent, requireAdmin, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const m = await loadMember(c.env, c.req.param('id'));
    if (!m || m.family_id !== familyId || m.removed_at) throw notFound();
    // Only the administrator gets here, so they always stay and the family keeps a parent.
    if (m.id === memberId) throw conflict('admin_cannot_be_removed');
    await eraseMember(c.env, m.id);
    return c.json({ ok: true });
  })

  /** An adult deletes their own account. The administrator deletes the whole family instead. */
  .post('/me/delete', requireParent, async (c) => {
    const b = await body(c, deleteAccountBody);
    const auth = c.get('auth');
    await assertCurrentPassword(c.env, auth.memberId, b.currentPassword);
    if (await isFamilyAdmin(c.env.DB, auth)) throw conflict('admin_must_delete_family');
    await eraseMember(c.env, auth.memberId);
    return c.json({ ok: true });
  })

  /**
   * The administrator hands the role to another adult of this family (per family:
   * an adult belongs to one family, children are never administrators).
   */
  .post('/family/admin', requireParent, requireAdmin, async (c) => {
    const b = await body(c, transferAdminBody);
    const auth = c.get('auth');
    await assertCurrentPassword(c.env, auth.memberId, b.currentPassword);
    const m = await loadMember(c.env, b.memberId);
    if (!m || m.family_id !== auth.familyId || m.removed_at) throw notFound('member_not_found');
    if (m.role !== 'parent') throw badRequest('admin_must_be_adult');
    if (m.id === auth.memberId) throw conflict('already_admin');
    await run(c.env.DB, 'UPDATE family SET admin_member_id = ? WHERE id = ? AND admin_member_id = ?', m.id, auth.familyId, auth.memberId);
    return c.json(familyDto(await loadFamily(c.env, auth.familyId)));
  })

  /** The administrator deletes the family: every member, task, reward, pack and file. */
  .post('/family/delete', requireParent, requireAdmin, async (c) => {
    const b = await body(c, deleteAccountBody);
    const auth = c.get('auth');
    await assertCurrentPassword(c.env, auth.memberId, b.currentPassword);
    await eraseFamily(c.env, auth.familyId);
    return c.json({ ok: true });
  });
