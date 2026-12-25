<script lang="ts">
  import { groupByProblem, mistagged, ticketReports, type Problem } from '#lib/kb/problems';

  // One number, computed: a problem's report count, 'all' for unique reports, 'mistagged' for intake misses.
  let { ticket, of }: { ticket: number; of: Problem | 'all' | 'mistagged' } = $props();

  const n = $derived(
    of === 'all'
      ? ticketReports(ticket).unique.length
      : of === 'mistagged'
        ? mistagged(ticket)
        : (groupByProblem(ticket).find((g) => g.problem === of)?.reports.length ?? 0),
  );
</script>

<strong>{n}</strong>
