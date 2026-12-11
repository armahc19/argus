import { createFileRoute } from '@tanstack/react-router';
import { CommandCenter } from '@/features/argus/dashboard';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/')({
  head: () => leafHead('Command Center', 'ARGUS operational command center for fictional Ghanaian financial fraud intelligence and recovery.'),
  component: CommandCenter,
});
