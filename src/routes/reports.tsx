import { createFileRoute } from '@tanstack/react-router';
import { Reports } from '@/features/argus/admin';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/reports')({
  head: () => leafHead('Reports & Analytics', 'Generate downloadable CSV and PDF reports from fictional ARGUS investigation and recovery records.'),
  component: Reports,
});
