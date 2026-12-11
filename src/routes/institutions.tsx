import { createFileRoute } from '@tanstack/react-router';
import { Institutions } from '@/features/argus/admin';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/institutions')({
  head: () => leafHead('Institutions', 'Explore the ARGUS fictional financial institution coordination directory; every connection is simulated.'),
  component: Institutions,
});
