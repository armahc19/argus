export type CaseStatus = 'Investigating' | 'Tracing' | 'Hold pending' | 'Escalated' | 'Partially recovered' | 'Resolved';
export type HoldStatus = 'Draft' | 'Submitted' | 'Acknowledged' | 'Action Taken' | 'Rejected';
export type FraudAlertStatus = 'New' | 'In Review' | 'Escalated' | 'Linked to Case' | 'Resolved' | 'Dismissed';
export type FraudAlertPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type FraudReportChannel = 'Citizen' | 'Bank' | 'Telco' | 'Fintech';
export type ResolutionOutcome = 'Pending investigation' | 'Funds held' | 'Partially recovered' | 'Fully recovered' | 'No recovery' | 'False positive' | 'Referred';
export type EntityResolutionStatus = 'Needs review' | 'In review' | 'Confirmed match' | 'Not a match' | 'Insufficient evidence';
export type CollaborationKind = 'Case update' | 'Hold coordination' | 'Information request' | 'Recovery coordination' | 'Response';
export type AccessRole = 'Fraud Investigation Analyst' | 'Institution viewer' | 'Demo administrator';
export type AccessPermission = 'viewCases' | 'manageCases' | 'manageHolds' | 'manageRecovery' | 'viewIntelligence' | 'shareUpdates' | 'manageAccess' | 'viewAudit';
export type AccessPolicies = Record<AccessRole, Record<AccessPermission, boolean>>;
export interface FraudAlert { id: string; receivedAt: string; source: string; sourceReference: string; category: string; description: string; amount: number; institution: string; priority: FraudAlertPriority; status: FraudAlertStatus; assignedTo: string; reportingChannel?: FraudReportChannel; reporterOrganization?: string; reporterReference?: string; anonymous?: boolean; evidenceReference?: string; linkedCaseId?: string; history: string[]; }
export interface FraudCase { id: string; date: string; category: string; victim: string; amount: number; institution: string; status: CaseStatus; priority: 'Critical' | 'High' | 'Medium' | 'Low'; investigator: string; description: string; held: number; recovered: number; outcome?: ResolutionOutcome; outcomeNotes?: string; correlationSummary?: string; riskRationale?: string; escalatedAt?: string; closedAt?: string; }
export interface Entity { id: string; type: 'Victim wallet' | 'MoMo wallet' | 'Wallet' | 'Bank account' | 'Cash-out point' | 'Device' | 'Phone'; identifier: string; institution: string; balance: number; risk: number; caseIds: string[]; }
export interface EntityLink { sourceId: string; targetId: string; relationship: string; basis: string; confidence: 'Low' | 'Medium' | 'High'; }
export interface EntityResolution { id: string; sourceId: string; targetId: string; relationship: string; basis: string; confidence: 'Low' | 'Medium' | 'High'; status: EntityResolutionStatus; notes: string; sourceReports: string[]; updatedAt: string; }
export interface CollaborationUpdate { id: string; caseId: string; institution: string; author: string; kind: CollaborationKind; message: string; sharedWith: string[]; replyTo?: string; createdAt: string; }
export interface Transaction { id: string; caseId: string; sender: string; recipient: string; amount: number; institution: string; timestamp: string; status: string; approvalStatus: 'Approved' | 'Flagged for review'; }
export interface TransactionVelocitySignal { sender: string; windowStart: string; count: number; total: number; institutions: string[]; }
export interface TransactionPatternSignal { entityId: string; direction: 'Fan-in' | 'Fan-out'; count: number; total: number; }
export interface TransactionRelationshipSignal { sender: string; recipient: string; count: number; total: number; cases: string[]; maxRisk: number; }
export interface HoldRequest { id: string; caseId: string; institution: string; account: string; entityId: string; amount: number; priority: string; date: string; responseTime: string; status: HoldStatus; notes: string; history: string[]; }
export interface Indicator { id: string; category: string; identifier: string; institution: string; first: string; last: string; matches: number; risk: string; status: string; entityId: string; }
export interface IndicatorShare { id: string; indicatorId: string; sharedBy: string; sharedWith: string[]; rationale: string; sharedAt: string; acknowledgedBy: string[]; }
export interface AuditEvent { id: string; user: string; action: string; resource: string; timestamp: string; description: string; }
export interface Evidence { id: string; caseId: string; filename: string; timestamp: string; hash: string; status: string; }
export interface DemoSettings { name: string; email: string; organization: string; role: string; emailAlerts: boolean; urgentAlerts: boolean; compact: boolean; }
export interface DemoState { cases: FraudCase[]; holds: HoldRequest[]; indicators: Indicator[]; indicatorShares: IndicatorShare[]; alerts: FraudAlert[]; entityResolutions: EntityResolution[]; collaborationUpdates: CollaborationUpdate[]; accessPolicies: AccessPolicies; audit: AuditEvent[]; evidence: Evidence[]; settings: DemoSettings; }
export const institutions = [
  { name: 'MTN MoMo', type: 'Mobile money', response: 12, contribution: 245000, code: 'M', tone: 'amber' },
  { name: 'Telecel Cash', type: 'Mobile money', response: 21, contribution: 132000, code: 'T', tone: 'red' },
  { name: 'AT Money', type: 'Mobile money', response: 26, contribution: 48000, code: 'AT', tone: 'blue' },
  { name: 'GCB Bank', type: 'Bank', response: 16, contribution: 95000, code: 'G', tone: 'green' },
  { name: 'Ecobank Ghana', type: 'Bank', response: 19, contribution: 65000, code: 'E', tone: 'cyan' },
  { name: 'Fidelity Bank', type: 'Bank', response: 23, contribution: 35000, code: 'F', tone: 'blue' },
];
export const categories = ['Mobile money scam', 'Account takeover', 'Social engineering', 'SIM swap', 'Investment fraud'];
export const investigators = ['Akosua Mensah', 'Kwame Asante', 'Ama Boateng', 'Kofi Owusu'];
export const caseStatuses: CaseStatus[] = ['Investigating', 'Tracing', 'Hold pending', 'Escalated', 'Partially recovered', 'Resolved'];
export const fraudAlertStatuses: FraudAlertStatus[] = ['New', 'In Review', 'Escalated', 'Linked to Case', 'Resolved', 'Dismissed'];
export const fraudAlertPriorities: FraudAlertPriority[] = ['Critical', 'High', 'Medium', 'Low'];
export const fraudReportChannels: FraudReportChannel[] = ['Citizen', 'Bank', 'Telco', 'Fintech'];
export const resolutionOutcomes: ResolutionOutcome[] = ['Pending investigation', 'Funds held', 'Partially recovered', 'Fully recovered', 'No recovery', 'False positive', 'Referred'];
export const entityResolutionStatuses: EntityResolutionStatus[] = ['Needs review', 'In review', 'Confirmed match', 'Not a match', 'Insufficient evidence'];
export const accessRoles: AccessRole[] = ['Fraud Investigation Analyst', 'Institution viewer', 'Demo administrator'];
export const accessPermissionDefinitions: { key: AccessPermission; label: string; description: string }[] = [
  { key: 'viewCases', label: 'View fraud cases', description: 'Open case registers, timelines, and linked records.' },
  { key: 'manageCases', label: 'Create and manage cases', description: 'Create, assign, investigate, escalate, and close cases.' },
  { key: 'manageHolds', label: 'Manage hold requests', description: 'Draft requests and record simulated institution responses.' },
  { key: 'manageRecovery', label: 'Update recovery outcomes', description: 'Record held and recovered amounts and investigation outcomes.' },
  { key: 'viewIntelligence', label: 'View intelligence', description: 'Review entities, transaction signals, and network analysis.' },
  { key: 'shareUpdates', label: 'Share incident updates', description: 'Post and respond to institution-scoped case updates.' },
  { key: 'manageAccess', label: 'Manage access policies', description: 'Edit the demonstration role permission matrix.' },
  { key: 'viewAudit', label: 'View audit trail', description: 'Review the simulated record of analyst actions.' },
];
export const holdStatuses: HoldStatus[] = ['Draft', 'Submitted', 'Acknowledged', 'Action Taken', 'Rejected'];
export const currency = (amount: number) => `GHS ${amount.toLocaleString('en-GH', { maximumFractionDigits: 0 })}`;
export const shortMoney = (amount: number) => amount >= 1000000 ? `${(amount / 1000000).toFixed(2)}M` : `${Math.round(amount / 1000)}K`;
export const headlineMetrics = { reported: 2450000, held: 875000, recovered: 620000, active: 128, pending: 34, firstHold: 18 };
export const monthData = [
  { month: 'Jul', reported: 280000, held: 85000, recovered: 52000, rate: 18.6 },
  { month: 'Aug', reported: 340000, held: 112000, recovered: 72000, rate: 21.2 },
  { month: 'Sep', reported: 390000, held: 135000, recovered: 96000, rate: 24.6 },
  { month: 'Oct', reported: 420000, held: 158000, recovered: 115000, rate: 27.4 },
  { month: 'Nov', reported: 470000, held: 181000, recovered: 130000, rate: 27.7 },
  { month: 'Dec', reported: 550000, held: 204000, recovered: 155000, rate: 28.2 },
];
export const entities: Entity[] = Array.from({ length: 18 }, (_, i) => ({
  id: `ENT-${String(i + 1).padStart(3, '0')}`,
  type: i === 0 ? 'Victim wallet' : i === 3 || i === 8 ? 'Bank account' : i === 5 || i === 11 ? 'Cash-out point' : i === 16 ? 'Device' : i === 17 ? 'Phone' : ['MTN MoMo', 'Telecel Cash', 'AT Money'].includes(institutions[i % 6]?.name ?? '') ? 'MoMo wallet' : 'Wallet',
  identifier: i === 16 ? 'DEV-DEMO-7F2A' : i === 3 || i === 8 ? `ACC-••••-${2841 + i}` : `+233 ${i % 2 === 0 ? '24' : '20'} ••• ${String(410 + i * 37).slice(-3)}`,
  institution: i < 4 ? ['MTN MoMo', 'MTN MoMo', 'Telecel Cash', 'GCB Bank'][i] ?? 'MTN MoMo' : institutions[i % 6]?.name ?? 'MTN MoMo', balance: i === 0 ? 0 : i === 3 ? 8500 : (i + 1) * 1850, risk: i === 0 ? 8 : 35 + (i * 13) % 61,
  caseIds: [`ARG-2026-${String(128 - (i % 20)).padStart(4, '0')}`, 'ARG-2026-0128'],
}));
export const entityLinks: EntityLink[] = [
  { sourceId: 'ENT-018', targetId: 'ENT-002', relationship: 'Reported phone association', basis: 'Fictional report reference FR-2026-044', confidence: 'Medium' },
  { sourceId: 'ENT-018', targetId: 'ENT-007', relationship: 'Reported phone association', basis: 'Fictional report reference FR-2026-061', confidence: 'Low' },
  { sourceId: 'ENT-004', targetId: 'ENT-009', relationship: 'Reported account alias', basis: 'Fictional report reference FR-2026-082', confidence: 'Low' },
  { sourceId: 'ENT-017', targetId: 'ENT-004', relationship: 'Reported device/account association', basis: 'Fictional report reference FR-2026-091', confidence: 'Low' },
];
export const transactions: Transaction[] = Array.from({ length: 60 }, (_, i) => ({
  id: `TXN-DEMO-${String(84001 + i)}`, caseId: `ARG-2026-${String(128 - Math.floor(i / 3)).padStart(4, '0')}`,
  sender: `ENT-${String(i % 3 === 0 ? 1 : (i % 12) + 1).padStart(3, '0')}`,
  recipient: `ENT-${String((i % 12) + 2).padStart(3, '0')}`, amount: i < 3 ? [25000, 15000, 8500][i] ?? 0 : 2500 + ((i * 7919) % 48000),
  institution: i < 3 ? (i === 2 ? 'GCB Bank' : 'MTN MoMo') : institutions[(i + 1) % 6]?.name ?? 'MTN MoMo', timestamp: `2026-12-${String(6 - Math.floor(i / 12)).padStart(2, '0')}T${String(9 + (i % 5)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`, status: i % 9 === 0 ? 'Cash-out' : 'Completed', approvalStatus: i % 9 === 0 ? 'Flagged for review' : 'Approved',
}));
export function transactionsForCase(caseId: string, reportedAmount?: number): Transaction[] {
  const linked = transactions.filter(item => item.caseId === caseId);
  if (caseId !== 'ARG-2026-0128' || reportedAmount === undefined || !linked.length) return linked;
  const baseTotal = linked.reduce((sum, item) => sum + item.amount, 0);
  if (!baseTotal || baseTotal === reportedAmount) return linked;
  let remaining = reportedAmount;
  return linked.map((item, index) => {
    const amount = index === linked.length - 1 ? remaining : Math.round(reportedAmount * item.amount / baseTotal);
    remaining -= amount;
    return { ...item, amount };
  });
}
export function analyzeTransactions(records: Transaction[]) {
  const velocity = new Map<string, TransactionVelocitySignal>();
  const endpoints = new Map<string, { sender: Map<string, { count: number; total: number }>; recipient: Map<string, { count: number; total: number }> }>();
  const relationshipMap = new Map<string, TransactionRelationshipSignal>();
  for (const transaction of records) {
    const date = new Date(transaction.timestamp);
    const minute = Math.floor(date.getUTCMinutes() / 15) * 15;
    const windowStart = `${transaction.timestamp.slice(0, 13)}:${String(minute).padStart(2, '0')}:00Z`;
    const velocityKey = `${transaction.sender}|${windowStart}`;
    const velocitySignal = velocity.get(velocityKey) ?? { sender: transaction.sender, windowStart, count: 0, total: 0, institutions: [] };
    velocitySignal.count += 1;
    velocitySignal.total += transaction.amount;
    if (!velocitySignal.institutions.includes(transaction.institution)) velocitySignal.institutions.push(transaction.institution);
    velocity.set(velocityKey, velocitySignal);

    for (const [direction, entityId] of [['sender', transaction.sender], ['recipient', transaction.recipient]] as const) {
      const entry = endpoints.get(entityId) ?? { sender: new Map<string, { count: number; total: number }>(), recipient: new Map<string, { count: number; total: number }>() };
      const aggregate = entry[direction].get(entityId) ?? { count: 0, total: 0 };
      aggregate.count += 1;
      aggregate.total += transaction.amount;
      entry[direction].set(entityId, aggregate);
      endpoints.set(entityId, entry);
    }

    const pairKey = `${transaction.sender}->${transaction.recipient}`;
    const fromRisk = entities.find(entity => entity.id === transaction.sender)?.risk ?? 0;
    const toRisk = entities.find(entity => entity.id === transaction.recipient)?.risk ?? 0;
    const relationship = relationshipMap.get(pairKey) ?? { sender: transaction.sender, recipient: transaction.recipient, count: 0, total: 0, cases: [], maxRisk: Math.max(fromRisk, toRisk) };
    relationship.count += 1;
    relationship.total += transaction.amount;
    if (!relationship.cases.includes(transaction.caseId)) relationship.cases.push(transaction.caseId);
    relationship.maxRisk = Math.max(relationship.maxRisk, fromRisk, toRisk);
    relationshipMap.set(pairKey, relationship);
  }
  const patterns: TransactionPatternSignal[] = [];
  for (const [entityId, directions] of endpoints) {
    const outbound = directions.sender.get(entityId);
    const inbound = directions.recipient.get(entityId);
    if (outbound && outbound.count >= 3) patterns.push({ entityId, direction: 'Fan-out', ...outbound });
    if (inbound && inbound.count >= 3) patterns.push({ entityId, direction: 'Fan-in', ...inbound });
  }
  return {
    velocity: Array.from(velocity.values()).filter(signal => signal.count >= 2).sort((a, b) => b.count - a.count || b.total - a.total),
    patterns: patterns.sort((a, b) => b.count - a.count || b.total - a.total),
    relationships: Array.from(relationshipMap.values()).filter(signal => signal.maxRisk >= 70 && signal.count >= 2).sort((a, b) => b.total - a.total),
  };
}
export function makeInitialState(): DemoState {
  const cases: FraudCase[] = Array.from({ length: 24 }, (_, i) => ({
    id: `ARG-2026-${String(128 - i).padStart(4, '0')}`, date: `2026-${i < 18 ? '12' : '11'}-${String(i < 18 ? 6 - Math.floor(i / 3) : 30 - (i - 18)).padStart(2, '0')}T${String(9 + i % 7).padStart(2, '0')}:24:00`,
    category: categories[i % 5] ?? 'Mobile money scam', victim: entities[i % 16]?.identifier ?? '+233 24 ••• 410', amount: i === 0 ? 48500 : 12000 + ((i * 19231) % 180000),
    institution: institutions[i % 6]?.name ?? 'MTN MoMo', status: caseStatuses[i % 5] ?? 'Investigating', priority: i === 0 ? 'High' : i === 1 ? 'Critical' : i < 7 ? 'High' : i % 2 === 0 ? 'Medium' : 'Low',
    investigator: investigators[i % 4] ?? 'Akosua Mensah', description: i === 0 ? 'Flagship MoMo scam report REPORT-GH-0128: GHS 48,500 moved from a masked victim wallet through two intermediary wallets to a GCB Bank destination. Demo evidence reference momo_statement_0128.pdf.' : `Fictional ${categories[i % 5]?.toLowerCase()} reported through the institution's fraud desk. Transfers to linked wallets require analytical review. All records are simulated and do not identify real customers.`, held: i === 0 ? 0 : i % 5 >= 2 ? 8500 + i * 500 : 0, recovered: i === 0 ? 0 : i % 5 >= 3 ? 4000 + i * 300 : 0, outcome: i === 0 ? 'Pending investigation' : i % 5 >= 3 ? 'Partially recovered' : i % 5 >= 2 ? 'Funds held' : 'Pending investigation', outcomeNotes: '', ...(i === 0 ? { correlationSummary: '2 related reports · shared destination and phone reference', riskRationale: 'High · GHS 48,500 at risk + evidence reference' } : {}),
  }));
  return {
    cases,
    holds: Array.from({ length: 12 }, (_, i) => ({ id: `HLD-2026-${String(342 - i).padStart(4, '0')}`, caseId: cases[i + 1]?.id ?? 'ARG-2026-0127', institution: i % 2 === 0 ? 'MTN MoMo' : 'GCB Bank', account: entities[i + 1]?.identifier ?? 'ACC-••••-2845', entityId: entities[i + 1]?.id ?? 'ENT-002', amount: 12500 + i * 3250, priority: i < 3 ? 'Critical' : 'High', date: `2026-12-06T${String(8 + i % 3).padStart(2, '0')}:12:00`, responseTime: i < 3 ? 'Awaiting' : `${12 + i} min`, status: holdStatuses[i % holdStatuses.length] ?? 'Draft', notes: 'Simulated request. The receiving institution decides under its own procedures.', history: ['Draft created in demo environment'] })),
    indicators: Array.from({ length: 18 }, (_, i) => ({ id: `INT-${2201 + i}`, category: ['Repeated destination', 'High-velocity transfer', 'Shared device', 'Fan-out pattern', 'Cross-case connection'][i % 5] ?? 'Repeated destination', identifier: `MOCK-HMAC:${(9000 + i * 371).toString(16)}•••${(1100 + i * 87).toString(16)}`, institution: institutions[i % 6]?.name ?? 'MTN MoMo', first: '2026-11-24', last: '2026-12-06', matches: 2 + i % 9, risk: i % 3 === 0 ? 'High' : i % 3 === 1 ? 'Medium' : 'Low', status: i % 4 === 0 ? 'Under review' : 'Active', entityId: entities[i]?.id ?? 'ENT-002' })),
    indicatorShares: [
      { id: 'SHR-2026-0101', indicatorId: 'INT-2201', sharedBy: 'MTN MoMo', sharedWith: ['GCB Bank', 'Telecel Cash'], rationale: 'Review a repeated destination pattern present in two fictional institution reports.', sharedAt: '2026-12-06T10:18:00.000Z', acknowledgedBy: ['GCB Bank'] },
      { id: 'SHR-2026-0102', indicatorId: 'INT-2202', sharedBy: 'Telecel Cash', sharedWith: ['MTN MoMo'], rationale: 'Compare a mock high-velocity signal across the shared case window.', sharedAt: '2026-12-05T13:40:00.000Z', acknowledgedBy: [] },
    ],
    alerts: [{ id: 'ALT-2026-0412', receivedAt: '2026-12-06T09:24:00.000Z', source: 'Citizen portal / hotline', sourceReference: 'REPORT-GH-0128', category: 'Mobile money scam', description: 'Customer reports a MoMo scam. Funds moved from the victim wallet through intermediary wallets to a suspected GCB Bank destination.', amount: 48500, institution: 'MTN MoMo', priority: 'High', status: 'Linked to Case', assignedTo: 'Akosua Mensah', reportingChannel: 'Citizen', reporterOrganization: 'Citizen reporter', reporterReference: '+233 24 ••• 410', anonymous: false, evidenceReference: 'momo_statement_0128.pdf', linkedCaseId: 'ARG-2026-0128', history: ['Report received through Citizen portal / hotline', 'Linked to flagship case ARG-2026-0128'] }, ...Array.from({ length: 12 }, (_, i) => ({ id: `ALT-2026-${String(411 - i).padStart(4, '0')}`, receivedAt: `2026-12-${String(6 - Math.floor(i / 3)).padStart(2, '0')}T${String(8 + i % 9).padStart(2, '0')}:${String((i * 11) % 60).padStart(2, '0')}:00`, source: ['Institution fraud desk', 'Analyst report', 'Transaction monitoring', 'Customer escalation'][i % 4] ?? 'Institution fraud desk', sourceReference: `DEMO-REF-${String(700 + i).padStart(4, '0')}`, category: categories[i % categories.length] ?? 'Mobile money scam', description: `Fictional ${categories[i % categories.length]?.toLowerCase()} alert received for analyst triage. Review linked activity and corroborating information.`, amount: 8500 + i * 7250, institution: institutions[i % institutions.length]?.name ?? 'MTN MoMo', priority: (['Critical', 'High', 'Medium', 'Low'][i % 4] ?? 'Medium') as FraudAlertPriority, status: (['New', 'In Review', 'Escalated', 'Linked to Case'][i % 4] ?? 'New') as FraudAlertStatus, assignedTo: i % 3 === 0 ? investigators[i % investigators.length] ?? 'Akosua Mensah' : '', reportingChannel: (['Citizen', 'Bank', 'Telco', 'Fintech'][i % 4] ?? 'Bank') as FraudReportChannel, reporterOrganization: i % 4 === 0 ? 'Independent citizen report' : institutions[i % institutions.length]?.name ?? 'Demo institution', reporterReference: `REPORTER-DEMO-${String(80 + i).padStart(3, '0')}`, anonymous: i % 4 === 0, history: ['Alert received in the simulated demo environment'] }))],
    entityResolutions: entityLinks.map((link, index) => ({ id: `ERM-2026-${String(401 + index).padStart(4, '0')}`, sourceId: link.sourceId, targetId: link.targetId, relationship: link.relationship, basis: link.basis, confidence: link.confidence, status: index === 0 ? 'In review' : 'Needs review', notes: '', sourceReports: [link.basis.replace('Fictional report reference ', '')], updatedAt: '2026-12-06T10:00:00.000Z' })),
    collaborationUpdates: [
      { id: 'COL-2026-0101', caseId: 'ARG-2026-0128', institution: 'MTN MoMo', author: 'Demo Fraud Desk', kind: 'Hold coordination', message: 'Simulated hold request HLD-2026-0342 submitted for review. Please acknowledge receipt and share the mock response status.', sharedWith: ['GCB Bank', 'Telecel Cash'], createdAt: '2026-12-06T10:12:00.000Z' },
      { id: 'COL-2026-0102', caseId: 'ARG-2026-0128', institution: 'GCB Bank', author: 'Demo Fraud Desk', kind: 'Response', message: 'Demo acknowledgement recorded. No account action was taken; the receiving team requests the transaction reference list.', sharedWith: ['MTN MoMo'], replyTo: 'COL-2026-0101', createdAt: '2026-12-06T10:29:00.000Z' },
      { id: 'COL-2026-0103', caseId: 'ARG-2026-0125', institution: 'Telecel Cash', author: 'Demo Fraud Desk', kind: 'Information request', message: 'Please review the linked fictional wallet activity and return an update through this simulated coordination channel.', sharedWith: ['MTN MoMo', 'Ecobank Ghana'], createdAt: '2026-12-05T14:05:00.000Z' },
    ],
    accessPolicies: {
      'Fraud Investigation Analyst': { viewCases: true, manageCases: true, manageHolds: true, manageRecovery: true, viewIntelligence: true, shareUpdates: true, manageAccess: false, viewAudit: true },
      'Institution viewer': { viewCases: true, manageCases: false, manageHolds: false, manageRecovery: false, viewIntelligence: true, shareUpdates: true, manageAccess: false, viewAudit: false },
      'Demo administrator': { viewCases: true, manageCases: true, manageHolds: true, manageRecovery: true, viewIntelligence: true, shareUpdates: true, manageAccess: true, viewAudit: true },
    },
    audit: Array.from({ length: 36 }, (_, i) => ({ id: `AUD-${5100 + i}`, user: investigators[i % 4] ?? 'Akosua Mensah', action: ['Fraud report received', 'Case created', 'Correlation/risk decision recorded', 'Notification queued (demo)', 'Hold request status changed', 'Recovery outcome updated'][i % 6] ?? 'Case created', resource: cases[i % 24]?.id ?? 'ARG-2026-0128', timestamp: `2026-12-06T${String(10 - Math.floor(i / 12)).padStart(2, '0')}:${String(58 - i % 12 * 4).padStart(2, '0')}:00`, description: 'Simulated analyst action recorded in ARGUS Demo Operations.' })),
    evidence: cases.flatMap((c, i) => [{ id: `EVD-${i}`, caseId: c.id, filename: `transaction_statement_${c.id}.pdf`, timestamp: c.date, hash: `MOCK-SHA256:a7f2•••${i}d91`, status: 'Demo reference' }]),
    settings: { name: 'Akosua Mensah', email: 'akosua@argus.example', organization: 'ARGUS Demo Operations', role: 'Fraud Investigation Analyst', emailAlerts: true, urgentAlerts: true, compact: false },
  };
}
export function updateCaseResolution(state: DemoState, id: string, updates: { status: CaseStatus; recovered: number; outcome: ResolutionOutcome; outcomeNotes: string }): DemoState {
  const target = state.cases.find(item => item.id === id);
  if (!target || !Number.isFinite(updates.recovered) || updates.recovered < 0 || updates.recovered > target.amount) return state;
  return { ...state, cases: state.cases.map(item => item.id === id ? { ...item, ...updates } : item) };
}
export function updateEntityResolution(state: DemoState, id: string, updates: { status: EntityResolutionStatus; notes: string }): DemoState {
  if (!state.entityResolutions.some(item => item.id === id)) return state;
  return { ...state, entityResolutions: state.entityResolutions.map(item => item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item) };
}
export function updateFraudAlert(state: DemoState, id: string, changes: Partial<Pick<FraudAlert, 'category' | 'priority' | 'status' | 'assignedTo' | 'description'>>, note?: string): DemoState {
  const alert = state.alerts.find(item => item.id === id);
  if (!alert) return state;
  const changed = Object.entries(changes).filter(([key, value]) => alert[key as keyof FraudAlert] !== value).map(([key, value]) => `${key}: ${String(value)}`);
  if (!changed.length && !note) return state;
  return { ...state, alerts: state.alerts.map(item => item.id === id ? { ...item, ...changes, history: [...item.history, note ?? changed.join(' · ')] } : item) };
}
export function updateHold(state: DemoState, id: string, status: HoldStatus, notes: string): DemoState {
  const target = state.holds.find(h => h.id === id);
  if (!target) return state;
  const heldDelta = (status === 'Action Taken' ? target.amount : 0) - (target.status === 'Action Taken' ? target.amount : 0);
  return { ...state, holds: state.holds.map(h => h.id === id ? { ...h, status, notes, responseTime: status === 'Acknowledged' || status === 'Action Taken' ? '18 min' : h.responseTime, history: [...h.history, `${status} — ${notes || 'Simulated update'}`] } : h), cases: heldDelta ? state.cases.map(c => c.id === target.caseId ? { ...c, held: Math.max(0, c.held + heldDelta) } : c) : state.cases };

}
export function exportCsv(name: string, rows: object[]) {
  const keys = Object.keys(rows[0] ?? {});
  const csv = [keys.join(','), ...rows.map(row => keys.map(k => `"${String((row as Record<string, unknown>)[k] ?? '').replaceAll('"', '""')}"`).join(','))].join('\r\n');
  downloadFile(name, new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
}
export function downloadFile(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url);
}
export async function exportPdf(title: string, lines: string[]) {
  const { jsPDF } = await import('jspdf'); const doc = new jsPDF();
  doc.setFontSize(18); doc.text(`ARGUS | ${title}`, 14, 20); doc.setFontSize(9); doc.text('DEMO ENVIRONMENT — SIMULATED DATA. Not an institutional instruction.', 14, 30);
  let y = 42;
  lines.forEach(line => { const wrapped = doc.splitTextToSize(line, 180) as string[]; if (y + wrapped.length * 5 > 280) { doc.addPage(); y = 20; } doc.text(wrapped, 14, y); y += wrapped.length * 5 + 4; });
  doc.save(`ARGUS-${title.replaceAll(' ', '-')}-DEMO.pdf`);
}

export function operationalMetrics(state: DemoState, institution = 'All institutions') {
  const seed = makeInitialState();
  const sum = (data: FraudCase[], key: 'amount' | 'held' | 'recovered') => data.reduce((total, c) => total + c[key], 0);
  const pending = (data: HoldRequest[]) => data.filter(h => h.status === 'Submitted' || h.status === 'Acknowledged').length;
  if (institution !== 'All institutions') {
    const cases = state.cases.filter(c => c.institution === institution);
    return { reported: sum(cases,'amount'), held: sum(cases,'held'), recovered: sum(cases,'recovered'), active: cases.filter(c => c.status !== 'Resolved').length, pending: pending(state.holds.filter(h => h.institution === institution)), firstHold: institutions.find(i => i.name === institution)?.response ?? 18 };
  }
  return { reported: headlineMetrics.reported + sum(state.cases,'amount') - sum(seed.cases,'amount'), held: headlineMetrics.held + sum(state.cases,'held') - sum(seed.cases,'held'), recovered: headlineMetrics.recovered + sum(state.cases,'recovered') - sum(seed.cases,'recovered'), active: headlineMetrics.active + state.cases.filter(c => c.status !== 'Resolved').length - seed.cases.filter(c => c.status !== 'Resolved').length, pending: headlineMetrics.pending + pending(state.holds) - pending(seed.holds), firstHold: headlineMetrics.firstHold };
}
export function canViewEntityDetails(viewer: string, institution: string) { return viewer === 'ARGUS authorized analyst' || viewer === institution; }
