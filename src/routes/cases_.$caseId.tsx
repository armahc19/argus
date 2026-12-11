import { createFileRoute } from '@tanstack/react-router';
import { CaseWorkspace } from '@/features/argus/cases';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/cases_/$caseId')({ head: ({ params }) => leafHead(`${params.caseId} — Investigation`, 'ARGUS fictional investigation workspace with evidence, transactions and simulated recovery actions.'), component: CasePage });
function CasePage() { const { caseId } = Route.useParams(); return <CaseWorkspace caseId={caseId}/>; }
