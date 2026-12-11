import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { zodValidator } from '@tanstack/zod-adapter';
import { FundTracing } from '@/features/argus/recovery';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/tracing')({ validateSearch: zodValidator(z.object({ case: z.string().optional() })), head: () => leafHead('Fund Tracing', 'Inspect fictional transfer paths across wallets and banks using ARGUS interactive transaction graphs.'), component: TracingPage });
function TracingPage() { const search = Route.useSearch(); return search.case ? <FundTracing initialCase={search.case}/> : <FundTracing/>; }
