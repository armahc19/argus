import { createFileRoute } from '@tanstack/react-router';
import { IncidentCollaboration } from '@/features/argus/collaboration';
import { leafHead } from '@/features/argus/ui';

export const Route = createFileRoute('/collaboration')({
  head: () => leafHead('Incident Collaboration', 'Share fictional case updates and coordinate simulated responses between institutions.'),
  component: IncidentCollaboration,
});
