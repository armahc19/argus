import { createFileRoute } from '@tanstack/react-router';
import { NetworkIntelligence } from '@/features/argus/intelligence';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/network')({
  head: () => leafHead('Network Intelligence', 'Explore fictional transaction networks, cross-case links and explainable analytical risk signals.'),
  component: NetworkIntelligence,
});
