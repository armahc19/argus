import { createFileRoute } from '@tanstack/react-router';
import { FraudCases } from '@/features/argus/cases';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/cases')({
  head: () => leafHead('Fraud Cases', 'Investigate fictional fraud cases, evidence, linked transactions, and simulated recovery actions in ARGUS.'),
  component: FraudCases,
});
