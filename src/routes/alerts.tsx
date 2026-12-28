import { createFileRoute } from '@tanstack/react-router';
import { FraudAlertManagement } from '@/features/argus/alerts';
import { leafHead } from '@/features/argus/ui';

export const Route = createFileRoute('/alerts')({
  head: () => leafHead('Fraud Alert Management', 'Receive, classify, prioritize, assign, and track fictional fraud alerts in the ARGUS browser demo.'),
  component: FraudAlertManagement,
});
