import { createFileRoute } from '@tanstack/react-router';
import { Settings } from '@/features/argus/admin';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/settings')({
  head: () => leafHead('Settings', 'Manage ARGUS fictional analyst profiles, demonstration permissions and local interface preferences.'),
  component: Settings,
});
