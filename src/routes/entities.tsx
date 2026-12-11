import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { zodValidator } from '@tanstack/zod-adapter';
import { EntityExplorer } from '@/features/argus/intelligence';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/entities')({ validateSearch: zodValidator(z.object({ q: z.string().optional() })), head: () => leafHead('Entity Explorer', 'Search fictional financial entities and demonstrate institution-scoped customer detail visibility.'), component: EntitiesPage });
function EntitiesPage() { const search = Route.useSearch(); return search.q ? <EntityExplorer key={search.q} initialQuery={search.q}/> : <EntityExplorer/>; }
