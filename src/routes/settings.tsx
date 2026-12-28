import { createFileRoute } from '@tanstack/react-router';
import { Settings } from '@/features/argus/admin';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/settings')({
  head: () => leafHead('Settings', 'Manage the demo analyst profile, pilot roles, and essential local notification preference.'),
  component: Settings,
});
