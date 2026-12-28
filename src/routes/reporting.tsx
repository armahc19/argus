import { createFileRoute } from '@tanstack/react-router';
import { MultiChannelFraudReporting } from '@/features/argus/reporting';
import { leafHead } from '@/features/argus/ui';

export const Route = createFileRoute('/reporting')({
  head: () => leafHead('Multi-channel Fraud Reporting', 'Receive fictional fraud reports from citizens, banks, telcos, and fintechs into the ARGUS triage queue.'),
  component: MultiChannelFraudReporting,
});
