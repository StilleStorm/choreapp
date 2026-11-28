/**
 * "Tarcza" (streak shield) on the child's phone: which save to announce.
 * The server computes the shields (core/streak.ts); here we only remember,
 * per child on this phone, the newest save already shown, so the friendly
 * "Tarcza uratowała Twoją serię!" appears once.
 */
import { addDays, type LocalDate } from '@choreapp/core';

/** Older saves are not announced any more (e.g. right after installing an update). */
export const ANNOUNCE_DAYS = 7;

const key = (memberId: string) => `choreapp.shieldSeen.${memberId}`;

/** The newest save to announce, or null. `used` is newest first, as the API sends it. */
export function shieldSaveToAnnounce(used: readonly LocalDate[] | undefined, seen: LocalDate | null, today: LocalDate): LocalDate | null {
  const latest = used?.[0];
  if (!latest) return null;
  if (seen && latest <= seen) return null;
  if (latest < addDays(today, -ANNOUNCE_DAYS)) return null;
  return latest;
}

export function seenShieldSave(memberId: string): LocalDate | null {
  try {
    return localStorage.getItem(key(memberId));
  } catch {
    return null;
  }
}

export function markShieldSaveSeen(memberId: string, date: LocalDate): void {
  try {
    localStorage.setItem(key(memberId), date);
  } catch {
    // No storage (private mode): the notice may show again, which is harmless.
  }
}
