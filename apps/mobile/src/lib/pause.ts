/** Pauses (1.0.31): illness or a trip, a child has no tasks from startDate to endDate (both included). */
import { addDays, type LocalDate } from '@choreapp/core';
import type { PauseDto } from '@choreapp/shared';

/** The child's pause on that day, if any. */
export function pauseOn(pauses: readonly PauseDto[] | undefined, memberId: string, date: LocalDate): PauseDto | undefined {
  return pauses?.find((p) => p.memberId === memberId && p.startDate <= date && p.endDate >= date);
}

/** The first day the tasks are back. */
export function backOn(p: PauseDto): LocalDate {
  return addDays(p.endDate, 1);
}

/** The pause has begun (it can only be ended, from yesterday on), as opposed to one still to come. */
export function pauseStarted(p: PauseDto, today: LocalDate): boolean {
  return p.startDate < today;
}
