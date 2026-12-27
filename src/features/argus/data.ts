export type CaseStatus = 'Investigating' | 'Tracing' | 'Hold pending' | 'Partially recovered' | 'Resolved';
export type HoldStatus = 'Draft' | 'Pending Approval' | 'Submitted' | 'Acknowledged' | 'Action Taken' | 'Rejected' | 'Expired';
export interface FraudCase { id: string; date: string; category: string; victim: string; amount: number; institution: string; status: CaseStatus; priority: 'Critical' | 'High' | 'Medium' | 'Low'; investigator: string; description: string; held: number; recovered: number; }
export interface Entity { id: string; type: 'Victim wallet' | 'MoMo wallet' | 'Wallet' | 'Bank account' | 'Cash-out point' | 'Device' | 'Phone'; identifier: string; institution: string; balance: number; risk: number; caseIds: string[]; }
export interface EntityLink { sourceId: string; targetId: string; relationship: string; basis: string; confidence: 'Low' | 'Medium' | 'High'; }
export interface Transaction { id: string; caseId: string; sender: string; recipient: string; amount: number; institution: string; timestamp: string; status: string; }
export interface HoldRequest { id: string; caseId: string; institution: string; account: string; entityId: string; amount: number; priority: string; date: string; responseTime: string; status: HoldStatus; notes: string; history: string[]; }
export interface Indicator { id: string; category: string; identifier: string; institution: string; first: string; last: string; matches: number; risk: string; status: string; entityId: string; }
export interface AuditEvent { id: string; user: string; action: string; resource: string; timestamp: string; description: string; }
export interface Evidence { id: string; caseId: string; filename: string; timestamp: string; hash: string; status: string; }
export interface DemoSettings { name: string; email: string; organization: string; role: string; emailAlerts: boolean; urgentAlerts: boolean; compact: boolean; }
export interface DemoState { cases: FraudCase[]; holds: HoldRequest[]; indicators: Indicator[]; audit: AuditEvent[]; evidence: Evidence[]; settings: DemoSettings; }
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
export const caseStatuses: CaseStatus[] = ['Investigating', 'Tracing', 'Hold pending', 'Partially recovered', 'Resolved'];
export const holdStatuses: HoldStatus[] = ['Draft', 'Pending Approval', 'Submitted', 'Acknowledged', 'Action Taken', 'Rejected', 'Expired'];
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
  institution: i < 4 ? ['MTN MoMo', 'MTN MoMo', 'Telecel Cash', 'GCB Bank'][i] ?? 'MTN MoMo' : institutions[i % 6]?.name ?? 'MTN MoMo', balance: i === 0 ? 0 : (i + 1) * 1850, risk: i === 0 ? 8 : 35 + (i * 13) % 61,
  caseIds: [`ARG-2026-${String(128 - (i % 20)).padStart(4, '0')}`, 'ARG-2026-0128'],
}));
export const entityLinks: EntityLink[] = [
  { sourceId: 'ENT-018', targetId: 'ENT-002', relationship: 'Reported phone association', basis: 'Fictional report reference FR-2026-044', confidence: 'Medium' },
  { sourceId: 'ENT-018', targetId: 'ENT-007', relationship: 'Reported phone association', basis: 'Fictional report reference FR-2026-061', confidence: 'Low' },
];
export const transactions: Transaction[] = Array.from({ length: 60 }, (_, i) => ({
  id: `TXN-DEMO-${String(84001 + i)}`, caseId: `ARG-2026-${String(128 - Math.floor(i / 3)).padStart(4, '0')}`,
  sender: `ENT-${String(i % 3 === 0 ? 1 : (i % 12) + 1).padStart(3, '0')}`,
  recipient: `ENT-${String((i % 12) + 2).padStart(3, '0')}`, amount: i < 3 ? [48500, 32000, 24500][i] ?? 12000 : 2500 + ((i * 7919) % 48000),
  institution: institutions[(i + 1) % 6]?.name ?? 'MTN MoMo', timestamp: `2026-12-${String(6 - Math.floor(i / 12)).padStart(2, '0')}T${String(9 + (i % 5)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`, status: i % 9 === 0 ? 'Cash-out' : 'Completed',
}));
export function makeInitialState(): DemoState {
  const cases: FraudCase[] = Array.from({ length: 24 }, (_, i) => ({
    id: `ARG-2026-${String(128 - i).padStart(4, '0')}`, date: `2026-${i < 18 ? '12' : '11'}-${String(i < 18 ? 6 - Math.floor(i / 3) : 30 - (i - 18)).padStart(2, '0')}T${String(9 + i % 7).padStart(2, '0')}:24:00`,
    category: categories[i % 5] ?? 'Mobile money scam', victim: entities[i % 16]?.identifier ?? '+233 24 ••• 410', amount: i === 0 ? 48500 : 12000 + ((i * 19231) % 180000),
    institution: institutions[i % 6]?.name ?? 'MTN MoMo', status: caseStatuses[i % 5] ?? 'Investigating', priority: i < 2 ? 'Critical' : i < 7 ? 'High' : i % 2 === 0 ? 'Medium' : 'Low',
    investigator: investigators[i % 4] ?? 'Akosua Mensah', description: `Fictional ${categories[i % 5]?.toLowerCase()} reported through the institution's fraud desk. Transfers to linked wallets require analytical review. All records are simulated and do not identify real customers.`, held: i % 5 >= 2 ? 8500 + i * 500 : 0, recovered: i % 5 >= 3 ? 4000 + i * 300 : 0,
  }));
  return {
    cases,
    holds: Array.from({ length: 12 }, (_, i) => ({ id: `HLD-2026-${String(342 - i).padStart(4, '0')}`, caseId: cases[i]?.id ?? 'ARG-2026-0128', institution: institutions[(i + 1) % 6]?.name ?? 'MTN MoMo', account: entities[i + 1]?.identifier ?? 'ACC-••••-2845', entityId: entities[i + 1]?.id ?? 'ENT-002', amount: 12500 + i * 3250, priority: i < 3 ? 'Critical' : 'High', date: `2026-12-06T${String(8 + i % 3).padStart(2, '0')}:12:00`, responseTime: i < 3 ? 'Awaiting' : `${12 + i} min`, status: holdStatuses[i % 7] ?? 'Draft', notes: 'Simulated request. No institution has received this instruction.', history: ['Draft created in demo environment'] })),
    indicators: Array.from({ length: 18 }, (_, i) => ({ id: `INT-${2201 + i}`, category: ['Repeated destination', 'High-velocity transfer', 'Shared device', 'Fan-out pattern', 'Cross-case connection'][i % 5] ?? 'Repeated destination', identifier: `MOCK-HMAC:${(9000 + i * 371).toString(16)}•••${(1100 + i * 87).toString(16)}`, institution: institutions[i % 6]?.name ?? 'MTN MoMo', first: '2026-11-24', last: '2026-12-06', matches: 2 + i % 9, risk: i % 3 === 0 ? 'High' : i % 3 === 1 ? 'Medium' : 'Low', status: i % 4 === 0 ? 'Under review' : 'Active', entityId: entities[i]?.id ?? 'ENT-002' })),
    audit: Array.from({ length: 36 }, (_, i) => ({ id: `AUD-${5100 + i}`, user: investigators[i % 4] ?? 'Akosua Mensah', action: ['Case created', 'Evidence added', 'Case assigned', 'Transaction path inspected', 'Hold request drafted', 'Hold request status changed', 'Report generated'][i % 7] ?? 'Case created', resource: cases[i % 24]?.id ?? 'ARG-2026-0128', timestamp: `2026-12-06T${String(10 - Math.floor(i / 12)).padStart(2, '0')}:${String(58 - i % 12 * 4).padStart(2, '0')}:00`, description: 'Simulated analyst action recorded in ARGUS Demo Operations.' })),
    evidence: cases.flatMap((c, i) => [{ id: `EVD-${i}`, caseId: c.id, filename: `transaction_statement_${c.id}.pdf`, timestamp: c.date, hash: `MOCK-SHA256:a7f2•••${i}d91`, status: 'Demo reference' }]),
    settings: { name: 'Akosua Mensah', email: 'akosua@argus.example', organization: 'ARGUS Demo Operations', role: 'Fraud Investigation Analyst', emailAlerts: true, urgentAlerts: true, compact: false },
  };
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
  const pending = (data: HoldRequest[]) => data.filter(h => h.status === 'Submitted' || h.status === 'Pending Approval').length;
  if (institution !== 'All institutions') {
    const cases = state.cases.filter(c => c.institution === institution);
    return { reported: sum(cases,'amount'), held: sum(cases,'held'), recovered: sum(cases,'recovered'), active: cases.filter(c => c.status !== 'Resolved').length, pending: pending(state.holds.filter(h => h.institution === institution)), firstHold: institutions.find(i => i.name === institution)?.response ?? 18 };
  }
  return { reported: headlineMetrics.reported + sum(state.cases,'amount') - sum(seed.cases,'amount'), held: headlineMetrics.held + sum(state.cases,'held') - sum(seed.cases,'held'), recovered: headlineMetrics.recovered + sum(state.cases,'recovered') - sum(seed.cases,'recovered'), active: headlineMetrics.active + state.cases.filter(c => c.status !== 'Resolved').length - seed.cases.filter(c => c.status !== 'Resolved').length, pending: headlineMetrics.pending + pending(state.holds) - pending(seed.holds), firstHold: headlineMetrics.firstHold };
}
export function canViewEntityDetails(viewer: string, institution: string) { return viewer === 'ARGUS authorized analyst' || viewer === institution; }
