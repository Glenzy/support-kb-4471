// Counts for a page about one merged ticket, in the desk's own view: causes as CauseTable groups
// them (causes.ts), one-day moves as the desk's notes read them (desk-notes.json).
import reports from '#lib/data/reports-4471.json';
import notes from '#lib/data/desk-notes.json';
import { groupByCause, readAs, uniqueById, type Cause, type Report } from '#lib/kb/causes';
import { tenantOf } from '#lib/kb/locales';

export type Problem = Cause | 'one-day-move';

const merged = (ticket: number) => uniqueById(reports as Report[]).filter((r) => r.mergedInto === ticket);

export function countOf(ticket: number, of: Problem | 'all' | 'mistagged'): number {
  const rs = merged(ticket);
  const groups = groupByCause(rs, tenantOf);
  if (of === 'all') return rs.length;
  if (of === 'one-day-move') return groups.reduce((n, g) => n + readAs(g, notes.oneDayMove), 0);
  if (of === 'mistagged') return groups.reduce((n, g) => n + g.reports.filter((r) => r.meta.intakeTag !== g.cause).length, 0);
  return groups.find((g) => g.cause === of)?.reports.length ?? 0;
}
