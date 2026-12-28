import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { Banknote, ShieldCheck, CircleDollarSign, Workflow, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDemo } from './store';
import { currency, transactionsForCase, caseStatuses, holdStatuses, resolutionOutcomes, updateCaseResolution, type CaseStatus, type HoldStatus, type ResolutionOutcome } from './data';
import { Badge, Empty, Kpi, Modal, PageHeading, Panel, Pick, Notice } from './ui';
import { TransactionGraph } from './graph';

const pilotInstitutions = ['MTN MoMo', 'GCB Bank'];

export function FundTracing({ initialCase }: { initialCase?: string }) {
  const { state } = useDemo();
  const pilotCases = state.cases.filter(item => item.category === 'Mobile money scam' && pilotInstitutions.includes(item.institution));
  const [caseId, setCaseId] = useState(initialCase ?? pilotCases[0]?.id ?? 'ARG-2026-0128');
  return <>
    <PageHeading eyebrow="Pilot · trace funds" title="Fund Tracing" subtitle="Case-only transfer path from victim wallet to suspected mule destinations." actions={<Pick value={caseId} onChange={setCaseId} options={pilotCases.map(item => ({ value: item.id, label: `${item.id} · ${item.institution}` }))} label="Tracing case selector"/>}/>
    <div className="mb-5"><Notice>This view shows transfers linked to the selected case only. Simulated paths do not establish ownership or prove criminal activity.</Notice></div>
    <TransactionGraph key={caseId} caseId={caseId}/>
    <div className="mt-5 flex justify-between items-center"><span className="text-[10px] text-muted-foreground">Use the path summary and inspector to support a hold request.</span><Button asChild variant="outline"><Link to="/cases/$caseId" params={{ caseId }}><ArrowRight/>Open case</Link></Button></div>
  </>;
}

export function RecoveryMonitoring() {
  const { state, mutate, setHoldStatus } = useDemo();
  const [institution, setInstitution] = useState('All pilot institutions');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ status: 'Investigating' as CaseStatus, recovered: '0', outcome: 'Pending investigation' as ResolutionOutcome, notes: '' });
  const pilotCases = state.cases.filter(item => item.category === 'Mobile money scam' && pilotInstitutions.includes(item.institution));
  const rows = pilotCases.filter(item => institution === 'All pilot institutions' || item.institution === institution);
  const caseIds = new Set(rows.map(item => item.id));
  const holds = state.holds.filter(item => caseIds.has(item.caseId) && pilotInstitutions.includes(item.institution));
  const tracedByCase = (caseId: string) => { const record = rows.find(item => item.id === caseId); return transactionsForCase(caseId, record?.amount).reduce((sum, item) => sum + item.amount, 0); };
  const reported = rows.reduce((sum, item) => sum + item.amount, 0);
  const traced = rows.reduce((sum, item) => sum + tracedByCase(item.id), 0);
  const held = rows.reduce((sum, item) => sum + item.held, 0);
  const recovered = rows.reduce((sum, item) => sum + item.recovered, 0);
  const holdRequested = holds.reduce((sum, item) => sum + item.amount, 0);
  const rate = reported ? recovered / reported * 100 : 0;
  const selected = state.cases.find(item => item.id === selectedId);

  const openResolution = (caseId: string) => {
    const item = state.cases.find(entry => entry.id === caseId);
    if (!item) return;
    setDraft({ status: item.status, recovered: String(item.recovered), outcome: item.outcome ?? 'Pending investigation', notes: item.outcomeNotes ?? '' });
    setSelectedId(caseId);
  };
  const saveResolution = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const recoveredAmount = Number(draft.recovered);
    if (!Number.isFinite(recoveredAmount) || recoveredAmount < 0 || recoveredAmount > selected.amount) return;
    mutate(current => updateCaseResolution(current, selected.id, { status: draft.status, recovered: recoveredAmount, outcome: draft.outcome, outcomeNotes: draft.notes.trim() }), 'Recovery outcome updated', selected.id);
    setSelectedId(null);
  };

  return <>
    <PageHeading eyebrow="Recovery operations · MoMo scam pilot" title="Recovery & Resolution Tracking" subtitle="Follow reported amounts, transfer tracing, institution hold requests, funds held, and funds recovered." actions={<Pick value={institution} onChange={value => setInstitution(value)} options={['All pilot institutions', ...pilotInstitutions]} label="Pilot institution"/>}/>
    <div className="kpi-grid grid-cols-2 lg:grid-cols-5">
      <Kpi label="Reported" value={reported.toLocaleString()} prefix="GHS" icon={<Banknote/>} tone="blue" note="pilot case amounts"/>
      <Kpi label="Traced" value={traced.toLocaleString()} prefix="GHS" icon={<Workflow/>} tone="blue" note="linked demo transfers"/>
      <Kpi label="Hold requested" value={holdRequested.toLocaleString()} prefix="GHS" icon={<ShieldCheck/>} tone="amber" note="simulated requests"/>
      <Kpi label="Held" value={held.toLocaleString()} prefix="GHS" icon={<ShieldCheck/>} tone="amber" note="institution response recorded"/>
      <Kpi label="Recovered" value={recovered.toLocaleString()} prefix="GHS" icon={<CircleDollarSign/>} tone="green" note={`${rate.toFixed(1)}% of reported`}/>
    </div>
    <div className="dashboard-top mt-5"><Panel title="Recovery funnel" subtitle="Fictional pilot values from cases, linked transactions, and hold responses"><div className="funnel">{[['Reported', reported], ['Traced', traced], ['Hold', holdRequested], ['Held', held], ['Recovered', recovered]].map(([label, amount], index) => <div className="funnel-step" key={String(label)}><p>{String(index + 1).padStart(2, '0')} · {label}</p><strong>{currency(Number(amount))}</strong></div>)}</div></Panel><Panel title="Pilot scope"><div className="panel-body"><p className="text-sm">Mobile money scam cases</p><p className="text-[11px] text-muted-foreground mt-2">MTN MoMo · GCB Bank</p><div className="mt-5 flex flex-wrap gap-8"><div><small className="text-muted-foreground">Cases</small><p className="mono tone-cyan">{rows.length}</p></div><div><small className="text-muted-foreground">Hold requests</small><p className="mono tone-cyan">{holds.length}</p></div></div></div></Panel></div>
    <div className="my-5"><Notice>All amounts and responses are simulated in this browser. A receiving institution decides whether to act on a hold request under its own procedures.</Notice></div>
    <Panel title="Pilot case recovery" subtitle="Reported, traced, held, and recovered amounts with report and hold response timing." action={<Badge tone="muted">{rows.length} cases</Badge>}>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Case','Institution','Reported at','Reported','Traced','Hold requested','Hold response time','Held','Recovered','Outcome',''].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{rows.map(item => {
        const caseHolds = holds.filter(hold => hold.caseId === item.id);
        const requested = caseHolds.reduce((sum, hold) => sum + hold.amount, 0);
        const latestHold = [...caseHolds].sort((a, b) => b.date.localeCompare(a.date))[0];
        return <tr key={item.id}><td><Link className="mono tone-cyan" to="/cases/$caseId" params={{ caseId: item.id }}>{item.id}</Link></td><td>{item.institution}</td><td>{new Date(item.date).toLocaleString('en-GB', { timeZone: 'UTC', dateStyle: 'short', timeStyle: 'short' })} UTC</td><td className="mono">{currency(item.amount)}</td><td className="mono">{currency(tracedByCase(item.id))}</td><td className="mono">{currency(requested)}</td><td>{latestHold ? latestHold.responseTime : 'No request'}</td><td className="mono">{currency(item.held)}</td><td className="mono tone-cyan">{currency(item.recovered)}</td><td><Badge>{item.outcome ?? 'Pending investigation'}</Badge></td><td><Button variant="outline" size="sm" onClick={() => openResolution(item.id)}>Update outcome</Button></td></tr>;
      })}</tbody></table></div>
      {!rows.length && <Empty text="No mobile money scam cases match this pilot view."/>}
    </Panel>
    <Panel className="mt-5" title="Payment hold requests" subtitle="Review request history and record the institution’s response." action={<Badge tone="muted">{holds.length} requests</Badge>}>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Request','Case','Institution','Requested amount','Submitted','Response time','Status'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{holds.map(item => <tr key={item.id}><td className="mono">{item.id}</td><td><Link className="mono tone-cyan" to="/cases/$caseId" params={{ caseId: item.caseId }}>{item.caseId}</Link></td><td>{item.institution}</td><td className="mono">{currency(item.amount)}</td><td>{new Date(item.date).toLocaleString('en-GB', { timeZone: 'UTC', dateStyle: 'short', timeStyle: 'short' })} UTC</td><td>{item.responseTime}</td><td><Pick value={item.status} onChange={value => setHoldStatus(item.id, value as HoldStatus, 'Status updated from Recovery & Resolution Tracking.')} options={holdStatuses} label={`Update hold request ${item.id} status`}/></td></tr>)}</tbody></table></div>
      {!holds.length && <Empty text="No hold requests for these pilot cases."/>}
    </Panel>
    <Modal open={Boolean(selected)} onOpenChange={open => { if (!open) setSelectedId(null); }} title={selected ? `Update recovery outcome · ${selected.id}` : 'Update recovery outcome'} description="Changes update this fictional case and the local recovery totals.">
      {selected && <form onSubmit={saveResolution}><div className="form-grid"><label className="form-field">Investigation status<Pick value={draft.status} onChange={value => setDraft({ ...draft, status: value as CaseStatus })} options={caseStatuses} label="Investigation status"/></label><label className="form-field">Investigation outcome<Pick value={draft.outcome} onChange={value => setDraft({ ...draft, outcome: value as ResolutionOutcome })} options={resolutionOutcomes} label="Investigation outcome"/></label><label className="form-field">Funds recovered (GHS)<Input required type="number" min="0" max={selected.amount} value={draft.recovered} onChange={event => setDraft({ ...draft, recovered: event.target.value })}/><small>Reported amount: {currency(selected.amount)} · currently held: {currency(selected.held)}</small></label><label className="form-field full">Outcome notes<textarea value={draft.notes} onChange={event => setDraft({ ...draft, notes: event.target.value })} placeholder="Record the simulated investigation outcome and recovery notes."/></label></div><div className="modal-actions"><Button type="submit">Save recovery outcome</Button></div></form>}
    </Modal>
  </>;
}
