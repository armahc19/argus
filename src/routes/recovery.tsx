import { createFileRoute } from '@tanstack/react-router';
import { RecoveryMonitoring } from '@/features/argus/recovery';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/recovery')({
  head: () => leafHead('Recovery & Resolution Tracking', 'Track fictional payment hold requests, funds held and recovered, and investigation outcomes.'),
  component: RecoveryMonitoring,
});
