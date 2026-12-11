import { createFileRoute } from '@tanstack/react-router';
import { AuditLogs } from '@/features/argus/admin';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/audit')({
  head: () => leafHead('Audit Logs', 'Review the chronological simulated record of ARGUS demo analyst actions.'),
  component: AuditLogs,
});
