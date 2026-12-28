import { useMemo, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { Building2, FilePlus2, Radio, Send, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useDemo } from './store';
import { fraudReportChannels, type FraudAlert, type FraudCase, type FraudAlertPriority, type FraudReportChannel } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pager, Pick, SearchField, dateLabel, timeLabel } from './ui';

export function MultiChannelFraudReporting() {
  const { state, mutate } = useDemo();
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<FraudReportChannel>('Citizen');
  const [organization, setOrganization] = useState('');
  const [reporterReference, setReporterReference] = useState('+233 24 ••• 410');
  const [anonymous, setAnonymous] = useState(false);
  const [sourceReference, setSourceReference] = useState('REPORT-GH-0128');
  const [institution, setInstitution] = useState('MTN MoMo');
  const [amount, setAmount] = useState('48500');
  const [description, setDescription] = useState('Customer reports a MoMo scam. Funds moved from the victim wallet through intermediary wallets to a suspected GCB Bank destination.');
  const [evidenceReference, setEvidenceReference] = useState('momo_statement_0128.pdf');
  const flagshipCaseId = 'ARG-2026-0128';
  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('All channels');
  const [page, setPage] = useState(1);
  const reports = useMemo(() => state.alerts.filter(alert => `${alert.id} ${alert.sourceReference} ${alert.reporterReference ?? ''} ${alert.reporterOrganization ?? ''} ${alert.category} ${alert.description}`.toLowerCase().includes(query.toLowerCase()) && (channelFilter === 'All channels' || alert.reportingChannel === channelFilter)).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)), [state.alerts, query, channelFilter]);
  const channels = [
    { label: 'Citizen', detail: 'Citizen web or hotline report', icon: Users },
    { label: 'Bank', detail: 'Bank fraud desk submission', icon: Building2 },
    { label: 'Telco', detail: 'Telecommunications or mobile money report', icon: Radio },
    { label: 'Fintech', detail: 'Fintech partner submission', icon: FilePlus2 },
  ] as const;

  function resetForm() {
    setChannel('Citizen'); setOrganization(''); setReporterReference('+233 24 ••• 410'); setAnonymous(false); setSourceReference('REPORT-GH-0128'); setInstitution('MTN MoMo'); setAmount('48500'); setDescription('Customer reports a MoMo scam. Funds moved from the victim wallet through intermediary wallets to a suspected GCB Bank destination.'); setEvidenceReference('momo_statement_0128.pdf');
  }

  function receiveReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (channel !== 'Citizen' && !organization.trim()) return;
    const id = `ALT-DEMO-${Date.now().toString().slice(-8)}`;
    const source = channel === 'Citizen' ? 'Citizen portal / hotline' : `${channel} partner intake`;
    const caseId = flagshipCaseId;
    const receivedAt = new Date().toISOString();
    const alert: FraudAlert = { id, receivedAt, source, sourceReference: sourceReference.trim() || `REPORT-${id.slice(-6)}`, category: 'Mobile money scam', description: description.trim(), amount: Number(amount), institution, priority: 'High' as FraudAlertPriority, status: 'Linked to Case', assignedTo: state.settings.name, reportingChannel: channel, reporterOrganization: channel === 'Citizen' ? (anonymous ? 'Anonymous citizen' : 'Citizen reporter') : organization.trim(), reporterReference: reporterReference.trim(), anonymous: channel === 'Citizen' && anonymous, evidenceReference: evidenceReference.trim(), linkedCaseId: caseId, history: [`Report received through ${source} in the local demo`, `Linked to flagship case ${caseId}`] };
    const caseRecord: FraudCase = { id: caseId, date: receivedAt, category: 'Mobile money scam', victim: reporterReference.trim() || '+233 24 ••• 410', amount: Number(amount), institution, status: 'Investigating', priority: 'High', investigator: state.settings.name, description: description.trim(), held: 0, recovered: 0, outcome: 'Pending investigation', correlationSummary: '2 related reports · shared destination and phone reference', riskRationale: `High · GHS ${Number(amount).toLocaleString('en-GH')} at risk + evidence reference` };
    const evidence = { id: `EVD-DEMO-${id}`, caseId, filename: evidenceReference.trim(), timestamp: receivedAt, hash: 'DEMO REFERENCE ONLY', status: 'Local demo reference' };
    mutate(current => ({
      ...current,
      alerts: [alert, ...current.alerts],
      cases: current.cases.some(item => item.id === caseId) ? current.cases.map(item => item.id === caseId ? caseRecord : item) : [caseRecord, ...current.cases],
      holds: current.holds.filter(item => item.caseId !== caseId),
      evidence: [evidence, ...current.evidence],
      audit: [
        { id: `AUD-DEMO-${id}-CORR`, user: current.settings.name, action: 'Correlation/risk decision recorded', resource: caseId, timestamp: receivedAt, description: 'Demo signal: 2 related reports; high risk from amount and evidence reference.' },
        { id: `AUD-DEMO-${id}-CASE`, user: current.settings.name, action: 'Case created from report', resource: caseId, timestamp: receivedAt, description: `Created from report ${id} · ${alert.sourceReference}.` },
        { id: `AUD-DEMO-${id}-NOTIFY`, user: current.settings.name, action: 'Notification queued (demo)', resource: caseId, timestamp: receivedAt, description: `Minimum-necessary pilot alert queued for ${institution} review; no external message was sent.` },
        ...current.audit,
      ],
    }), `Fraud report received from ${channel.toLowerCase()} channel`, caseId);
    setOpen(false);
    resetForm();
  }

  return <>
    <PageHeading eyebrow="Public and partner intake" title="Multi-channel Fraud Reporting" subtitle="Receive reports from citizens, banks, telcos, and fintechs into the shared ARGUS triage queue." actions={<Button onClick={() => setOpen(true)}><FilePlus2/>Receive a report</Button>} />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4"><Kpi label="Reports received" value={String(state.alerts.length)} icon={<Radio/>} note="shared alert queue"/><Kpi label="Citizen reports" value={String(state.alerts.filter(alert => alert.reportingChannel === 'Citizen').length)} icon={<Users/>} tone="blue" note="anonymous option available"/><Kpi label="Financial institutions" value={String(state.alerts.filter(alert => alert.reportingChannel === 'Bank').length)} icon={<Building2/>} tone="cyan" note="bank channel"/><Kpi label="Telco & fintech" value={String(state.alerts.filter(alert => alert.reportingChannel === 'Telco' || alert.reportingChannel === 'Fintech').length)} icon={<FilePlus2/>} tone="amber" note="partner channels"/></div>
    <div className="my-5"><Notice>Every channel creates a fictional alert in the browser and sends no report externally. Citizen contact references should be masked demo values. Institutional partner submissions are simulated and are not authenticated integrations.</Notice></div>
    <div className="directory-grid mb-5">{channels.map(item => <Panel key={item.label} title={<><item.icon/>{item.label} reporting</>}><div className="panel-body"><p className="text-[11px] leading-6 text-muted-foreground">{item.detail}. Reports enter the same triage queue with a source channel and reference.</p><Button variant="outline" className="mt-4 w-full" onClick={() => { setChannel(item.label); setOpen(true); }}><FilePlus2/>Receive {item.label.toLowerCase()} report</Button></div></Panel>)}</div>
    <Panel title="Multi-channel report register" subtitle="Source channel, reporter, related institution, and reference are preserved with each report." action={<Badge tone="muted">{reports.length} reports</Badge>}>
      <div className="table-filters"><SearchField value={query} onChange={value => { setQuery(value); setPage(1); }} placeholder="Search report, source, reference..."/><Pick value={channelFilter} onChange={value => { setChannelFilter(value); setPage(1); }} options={['All channels', ...fraudReportChannels]} label="Filter by reporting channel"/></div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Report','Channel','Reporter','Related institution','Classification','Amount','Evidence reference','Received','Linked case'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{reports.slice((page - 1) * 10, page * 10).map(alert => <tr key={alert.id}><td className="mono">{alert.id}</td><td><Badge>{alert.reportingChannel ?? 'Partner'}</Badge><div className="text-[9px] text-muted-foreground mt-1">{alert.source}</div></td><td>{alert.anonymous ? 'Anonymous citizen' : alert.reporterOrganization ?? 'Reporter not recorded'}<div className="mono text-[9px] text-muted-foreground mt-1">{alert.reporterReference || 'No contact reference'}</div></td><td>{alert.institution}</td><td>{alert.category}</td><td className="mono">GHS {alert.amount.toLocaleString('en-GH')}</td><td className="mono">{alert.evidenceReference ?? 'Not supplied'}</td><td>{dateLabel(alert.receivedAt)} · {timeLabel(alert.receivedAt)} UTC</td><td>{alert.linkedCaseId ? <Link className="mono tone-cyan" to="/cases/$caseId" params={{ caseId: alert.linkedCaseId }}>{alert.linkedCaseId}</Link> : <Badge>{alert.status}</Badge>}</td></tr>)}</tbody></table></div>
      {!reports.length && <Empty text="No reports match this channel and search."/>}<Pager count={reports.length} page={page} setPage={setPage}/>
      <div className="panel-footer"><Button asChild variant="outline"><Link to="/alerts">Open Fraud Alert Management<Send/></Link></Button></div>
    </Panel>

    <Modal open={open} onOpenChange={setOpen} title="Receive a fraud report" description={`Golden path · this demo report links to ${flagshipCaseId}.`}>
      <form onSubmit={receiveReport}><div className="form-grid"><label className="form-field">Reporting channel<Pick value={channel} onChange={value => setChannel(value as FraudReportChannel)} options={fraudReportChannels} label="Reporting channel"/></label><label className="form-field">Related institution (if known)<Pick value={institution} onChange={setInstitution} options={['MTN MoMo', 'GCB Bank']} label="Related institution"/></label>
        {channel === 'Citizen' ? <><div className="form-field full"><label className="flex items-center gap-2 text-[11px]"><Checkbox checked={anonymous} onCheckedChange={value => setAnonymous(Boolean(value))}/>Submit as anonymous citizen</label></div><label className="form-field">{anonymous ? 'Optional masked callback reference' : 'Masked contact reference'}<Input required={!anonymous} pattern=".*[•*].*" title="Use a masked fictional contact reference" value={reporterReference} onChange={event => setReporterReference(event.target.value)} placeholder="+233 •• ••• •••"/></label></> : <label className="form-field">Bank, telco, or fintech name<Input required value={organization} onChange={event => setOrganization(event.target.value)} placeholder="Fictional partner name"/></label>}
        <label className="form-field">Source report reference<Input required value={sourceReference} onChange={event => setSourceReference(event.target.value)} placeholder="REPORT-GH-0128"/></label><label className="form-field">Fraud classification<Input readOnly value="Mobile money scam"/></label><label className="form-field">Amount at risk (GHS)<Input required type="number" min="1" max="10000000" value={amount} onChange={event => setAmount(event.target.value)}/></label><label className="form-field">Evidence reference / filename<Input required value={evidenceReference} onChange={event => setEvidenceReference(event.target.value)} placeholder="momo_statement_0128.pdf"/></label><label className="form-field full">Report details<textarea required minLength={8} value={description} onChange={event => setDescription(event.target.value)} placeholder="Describe the reported activity, approximate timing, and relevant context."/></label>
      </div><div className="modal-actions"><Button type="submit"><Send/>Receive into triage</Button></div></form>
    </Modal>
  </>;
}
