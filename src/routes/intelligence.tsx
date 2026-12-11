import { createFileRoute } from '@tanstack/react-router';
import { SharedIntelligence } from '@/features/argus/intelligence';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/intelligence')({
  head: () => leafHead('Shared Intelligence', 'Share fictional masked indicators and review simulated cross-institution intelligence matches.'),
  component: SharedIntelligence,
});
