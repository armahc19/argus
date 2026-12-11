import { createFileRoute } from '@tanstack/react-router';
import { IndicatorDetail } from '@/features/argus/intelligence';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/intelligence_/$indicatorId')({ head: ({ params }) => leafHead(`${params.indicatorId} — Indicator`, 'ARGUS fictional shared intelligence indicator details with simulated matching results.'), component: IndicatorPage });
function IndicatorPage() { const { indicatorId } = Route.useParams(); return <IndicatorDetail indicatorId={indicatorId}/>; }
