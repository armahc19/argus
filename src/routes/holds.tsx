import { createFileRoute } from '@tanstack/react-router';
import { HoldRequests } from '@/features/argus/holds';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/holds')({
  head: () => leafHead('Hold Requests', 'Coordinate fictional hold requests with simulated institution acknowledgements and recovery responses.'),
  component: HoldRequests,
});
