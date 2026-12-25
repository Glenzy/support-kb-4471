<script lang="ts">
  import { groupByProblem, ticketReports, PROBLEM_TITLE, type Problem } from '#lib/kb/problems';

  // tickets: where each problem is filed now, e.g. { parser: 'https://…/issues/1' }
  let { ticket, tickets = {} }: { ticket: number; tickets?: Partial<Record<Problem, string>> } = $props();

  const all = $derived(ticketReports(ticket));
  const groups = $derived(groupByProblem(ticket));
  const list = (n: Record<string, number>) =>
    Object.entries(n)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k} ×${v}`)
      .join(' · ');
</script>

<p class="sum">
  <strong>{all.unique.length}</strong> reports in #{ticket}
  ({all.rows} rows in the export, {all.rows - all.unique.length} of them repeats) ·
  <strong>{groups.length}</strong> problems
</p>

<table>
  <thead>
    <tr><th>problem</th><th>reports</th><th>tenants</th><th>came in by</th><th>intake tagged</th><th>seen</th><th>ticket</th></tr>
  </thead>
  <tbody>
    {#each groups as g (g.problem)}
      <tr>
        <td><code>{g.problem}</code><br /><small>{PROBLEM_TITLE[g.problem]}</small></td>
        <td><strong>{g.reports.length}</strong></td>
        <td>{g.tenants.length}<br /><small>{g.tenants.join(', ')}</small></td>
        <td class="muted">{list(g.channels)}</td>
        <td class="muted">{list(g.taggedAs)}</td>
        <td class="muted">{g.firstSeen} → {g.lastSeen}</td>
        <td>{#if tickets[g.problem]}<a href={tickets[g.problem]}>{tickets[g.problem]?.replace(/^.*\/issues\//, '#')}</a>{:else}—{/if}</td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  .sum { font-size: 1.1rem; }
  .muted, small { color: var(--muted); font-size: 0.85em; }
  td { vertical-align: top; }
</style>
