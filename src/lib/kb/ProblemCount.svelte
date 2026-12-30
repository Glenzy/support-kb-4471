<script lang="ts">
  import { countOf, type Problem } from '#lib/kb/problems';

  // One number, computed in the desk's view: a cause's reports, 'all', or 'mistagged' intake tags.
  let { ticket, of }: { ticket: number; of: Problem | 'all' | 'mistagged' } = $props();

  const n = $derived(countOf(ticket, of));
</script>

<strong>{n}</strong>
