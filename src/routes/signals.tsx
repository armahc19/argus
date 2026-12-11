import { createFileRoute } from '@tanstack/react-router';
import { FraudSignals } from '@/features/argus/intelligence';
import { leafHead } from '@/features/argus/ui';
export const Route = createFileRoute('/signals')({
  head: () => leafHead('Fraud Signals', 'Review fictional, explainable financial fraud signals without implying proof of wrongdoing.'),
  component: FraudSignals,
});
