import { createFileRoute } from '@tanstack/react-router';
import { RecoveryMonitoring } from '@/features/argus/recovery';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/recovery')({
  head: () => leafHead('Recovery Monitoring', 'Monitor fictional reported, traced, held and recovered funds across Ghana’s financial ecosystem.'),
  component: RecoveryMonitoring,
});
