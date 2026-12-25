// The problems inside one merged ticket. causes.ts says which bug a report's tenant and channel point
// at; desk-notes.json records reports the desk read as something else. A one-day move cannot come
// from a day/month swap (12 May → 11 May, Monday in Toronto, Tuesday in Lisbon), so it is its own
// problem here, not a footnote under `parser`.
import reports from '#lib/data/reports-4471.json';
import notes from '#lib/data/desk-notes.json';
import { causeOf, uniqueById, type Report } from '#lib/kb/causes';
import { tenantOf } from '#lib/kb/locales';

export type Problem = 'parser' | 'hint' | 'one-day-move' | 'unplaced';

export const PROBLEM_TITLE: Record<Problem, string> = {
  parser: 'The shared parser reads day-first dates month first',
  hint: "booking-v3's date hint says MM/DD/YYYY, the form reads the tenant's order",
  'one-day-move': 'Dates move one day earlier',
  unplaced: 'No tenant on file: cause unknown',
};

export function problemOf(r: Report, oneDayMove: readonly string[] = notes.oneDayMove): Problem {
  if (oneDayMove.includes(r.id)) return 'one-day-move';
  return causeOf(r, tenantOf(r)) ?? 'unplaced';
}

export type ProblemGroup = {
  problem: Problem;
  reports: Report[];
  tenants: string[];
  channels: Record<string, number>;
  taggedAs: Record<string, number>;
  firstSeen: string;
  lastSeen: string;
};

const tally = (xs: string[]) => xs.reduce<Record<string, number>>((n, x) => ({ ...n, [x]: (n[x] ?? 0) + 1 }), {});

export function ticketReports(ticket: number): { rows: number; unique: Report[] } {
  const rows = (reports as Report[]).filter((r) => r.mergedInto === ticket);
  return { rows: rows.length, unique: uniqueById(rows) };
}

export function groupByProblem(ticket: number): ProblemGroup[] {
  const by = new Map<Problem, Report[]>();
  for (const r of ticketReports(ticket).unique) {
    const p = problemOf(r);
    by.set(p, [...(by.get(p) ?? []), r]);
  }
  return [...by.entries()]
    .map(([problem, rs]) => {
      const days = rs.map((r) => r.receivedAt.slice(0, 10)).sort();
      return {
        problem,
        reports: rs,
        tenants: [...new Set(rs.map((r) => r.tenant))].sort(),
        channels: tally(rs.map((r) => r.channel)),
        taggedAs: tally(rs.map((r) => r.meta.intakeTag)),
        firstSeen: days[0],
        lastSeen: days[days.length - 1],
      };
    })
    .sort((a, b) => b.reports.length - a.reports.length);
}

// How many reports intake tagged as something other than the problem they turned out to be.
export function mistagged(ticket: number): number {
  return groupByProblem(ticket).reduce(
    (n, g) => n + g.reports.filter((r) => g.problem !== 'one-day-move' && r.meta.intakeTag !== g.problem).length,
    0,
  );
}
