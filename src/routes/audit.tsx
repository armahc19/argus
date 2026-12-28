import { createFileRoute } from '@tanstack/react-router';
import { AuditAccessControl } from '@/features/argus/admin';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/audit')({
  head: () => leafHead('Audit Trail', 'Review simulated report, case, correlation, notification, hold, and recovery events.'),
  component: AuditAccessControl,
});
