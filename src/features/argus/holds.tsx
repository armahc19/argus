import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Plus, Download, ShieldCheck, Clock, ArrowUpRight, Send, CheckCheck, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDemo } from './store';
import { currency, entities, holdStatuses, exportCsv, transactionsForCase, type HoldRequest, type HoldStatus } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pick, SearchField, Pager, dateLabel } from './ui';

const pilotInstitutions = ['MTN MoMo', 'GCB Bank'];

export function HoldForm({ open, onOpenChange, initialCaseId }: { open: boolean; onOpenChange: (v: boolean) => void; initialCaseId?: string }) {
  const { state, mutate } = useDemo();
  const pilotCases = state.cases.filter(c => c.category === 'Mobile money scam' && pilotInstitutions.includes(c.institution));
  const [caseId, setCaseId] = useState(initialCaseId ?? pilotCases[0]?.id ?? 'ARG-2026-0128');
  const [entityId, setEntityId] = useState('ENT-004');
  const [amount, setAmount] = useState('8500');
  const [priority, setPriority] = useState('High');
  const [notes, setNotes] = useState('');
  const [evidenceId, setEvidenceId] = useState('auto');
  const entity = entities.find(e => e.id === entityId);
  const caseAmount = state.cases.find(item => item.id === caseId)?.amount;
  const txs = transactionsForCase(caseId, caseAmount);
  const evidence = state.evidence.filter(e => e.caseId === caseId);

  function create(status: HoldStatus) {
    if (!entity || Number(amount) <= 0 || !Number.isFinite(Number(amount))) return;
    const id = `HLD-DEMO-${Date.now().toString().slice(-6)}`;
    const supportingEvidence = evidenceId === 'auto' ? evidence[0]?.filename ?? 'Case reference only' : state.evidence.find(e => e.id === evidenceId)?.filename ?? 'Case reference only';
    const request: HoldRequest = {
      id, caseId, institution: entity.institution, account: entity.identifier, entityId,
      amount: Number(amount), priority, date: new Date().toISOString(), responseTime: 'Awaiting', status,
      notes: `${notes}\nSupporting evidence: ${supportingEvidence}. DEMO ONLY.`,
      history: [`${status} — simulated request created by ${state.settings.name}`],
    };
    mutate(s => ({ ...s, holds: [request, ...s.holds], cases: status === 'Draft' ? s.cases : s.cases.map(c => c.id === caseId ? { ...c, status: 'Hold pending' } : c) }), status === 'Draft' ? 'Hold request drafted' : 'Simulated hold request submitted', `${caseId} · ${id}`);
    onOpenChange(false);
  }

  return <Modal open={open} onOpenChange={onOpenChange} title="Create hold request">
    <Notice>This demo records a request only. The receiving institution decides whether to act under its own procedures; ARGUS does not freeze accounts.</Notice>
    <form onSubmit={event => { event.preventDefault(); create('Submitted'); }}>
      <div className="form-grid">
        <label className="form-field">Originating case<Pick value={caseId} onChange={setCaseId} options={pilotCases.map(c => c.id)} label="Originating case"/></label>
        <label className="form-field">Suspected destination<Pick value={entityId} onChange={setEntityId} options={entities.filter(e => pilotInstitutions.includes(e.institution) && !['Victim wallet', 'Device', 'Phone'].includes(e.type)).map(e => ({ value: e.id, label: `${e.identifier} · ${e.institution}` }))} label="Suspected destination"/></label>
        <label className="form-field">Amount requested (GHS)<Input type="number" min="1" max="10000000" required value={amount} onChange={event => setAmount(event.target.value)}/></label>
        <label className="form-field">Priority<Pick value={priority} onChange={setPriority} options={['Critical', 'High', 'Medium', 'Low']} label="Hold request priority"/></label>
        <label className="form-field full">Supporting evidence<Pick value={evidenceId} onChange={setEvidenceId} options={[{ value: 'auto', label: evidence[0]?.filename ?? 'Case reference only' }, ...evidence.map(item => ({ value: item.id, label: item.filename }))]} label="Supporting evidence"/></label>
        <div className="form-field full"><span className="text-muted-foreground">Receiving institution: {entity?.institution} · simulated</span><span className="mono text-[9px]">Transaction references: {txs.map(t => t.id).join(', ') || 'No transfers in this demo case'}</span></div>
        <label className="form-field full">Request rationale<textarea required value={notes} onChange={event => setNotes(event.target.value)} placeholder="Reason for the simulated hold request..."/></label>
      </div>
      <div className="modal-actions"><Button type="button" variant="outline" onClick={() => create('Draft')}>Save draft</Button><Button type="submit"><Send/>Submit request</Button></div>
    </form>
  </Modal>;
}

export function HoldRequests() {
  const { state, mutate, setHoldStatus } = useDemo();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [institution, setInstitution] = useState('All pilot institutions');
  const [page, setPage] = useState(1);
  const [create, setCreate] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState<HoldStatus>('Acknowledged');
  const [notes, setNotes] = useState('Simulated institution acknowledgement.');
  const rows = state.holds.filter(item => pilotInstitutions.includes(item.institution) && `${item.id} ${item.caseId} ${item.account}`.toLowerCase().includes(query.toLowerCase()) && (status === 'All statuses' || item.status === status) && (institution === 'All pilot institutions' || item.institution === institution));
  const selected = state.holds.find(item => item.id === selectedId);

  function inspect(item: HoldRequest) {
    setSelectedId(item.id);
    setNextStatus(item.status === 'Submitted' ? 'Acknowledged' : item.status === 'Acknowledged' ? 'Action Taken' : 'Submitted');
    setNotes(item.notes);
  }

  return <>
    <PageHeading eyebrow="Recovery operations" title="Hold Requests" subtitle="Track requests from submission through institutional response." actions={<><Button variant="outline" onClick={() => { exportCsv('ARGUS-hold-requests-DEMO.csv', rows); mutate(current => current, 'Report generated', 'Hold Requests'); }}><Download/>Export CSV</Button><Button onClick={() => setCreate(true)}><Plus/>Create request</Button></>}/>
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4">
      <Kpi label="Pilot requests" value={String(rows.length)} icon={<ShieldCheck/>} note="MTN MoMo · GCB Bank"/>
      <Kpi label="Awaiting response" value={String(rows.filter(item => ['Submitted', 'Acknowledged'].includes(item.status)).length)} icon={<Clock/>} tone="amber" note="simulated requests"/>
      <Kpi label="Action taken" value={String(rows.filter(item => item.status === 'Action Taken').length)} icon={<CheckCheck/>} tone="green" note="institution response recorded"/>
      <Kpi label="Requested amount" value={currency(rows.reduce((sum, item) => sum + item.amount, 0)).replace('GHS ', '')} prefix="GHS" icon={<ShieldCheck/>} note="fictional amounts"/>
    </div>
    <div className="mb-5"><Notice>Requests and responses are simulated. In operation, each receiving institution decides whether to act under its own procedures; ARGUS does not freeze accounts.</Notice></div>
    <Panel title="Hold request register" action={<Badge tone="muted">{rows.length} requests</Badge>}>
      <div className="table-filters">
        <SearchField value={query} onChange={value => { setQuery(value); setPage(1); }} placeholder="Search request, case or account..."/>
        <Pick value={status} onChange={value => { setStatus(value); setPage(1); }} options={['All statuses', ...holdStatuses]} label="Hold status filter"/>
        <Pick value={institution} onChange={value => { setInstitution(value); setPage(1); }} options={['All pilot institutions', ...pilotInstitutions]} label="Pilot institution filter"/>
      </div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Request ID', 'Related case', 'Destination institution', 'Masked account', 'Amount requested', 'Priority', 'Date submitted', 'Response time', 'Status', ''].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
        {rows.slice((page - 1) * 10, page * 10).map(item => <tr key={item.id}><td><Button variant="link" className="mono p-0 text-[10px]" onClick={() => inspect(item)}>{item.id}</Button></td><td><Link className="mono" to="/cases/$caseId" params={{ caseId: item.caseId }}>{item.caseId}</Link></td><td>{item.institution}</td><td className="mono">{item.account}</td><td className="mono">{currency(item.amount)}</td><td><Badge>{item.priority}</Badge></td><td>{dateLabel(item.date)}</td><td className="text-muted-foreground">{item.responseTime}</td><td><Badge>{item.status}</Badge></td><td><Button variant="ghost" size="icon" title="Inspect hold request" onClick={() => inspect(item)}><ArrowUpRight/></Button></td></tr>)}
      </tbody></table></div>
      {!rows.length && <Empty/>}<Pager count={rows.length} page={page} setPage={setPage}/>
    </Panel>
    <HoldForm open={create} onOpenChange={setCreate}/>
    <Modal open={Boolean(selected)} onOpenChange={open => { if (!open) setSelectedId(null); }} title={selected?.id ?? 'Hold request'}>
      {selected && <>
        <div className="flex justify-between"><Badge>{selected.status}</Badge><Badge tone="amber">SIMULATED REQUEST</Badge></div>
        <Notice>The receiving institution decides whether to act under its own procedures. ARGUS records the request and response; it does not freeze an account.</Notice>
        <dl className="detail-list px-0"><div><dt>Originating case</dt><dd><Link to="/cases/$caseId" params={{ caseId: selected.caseId }} onClick={() => setSelectedId(null)} className="tone-cyan mono">{selected.caseId}</Link></dd></div><div><dt>Requested amount</dt><dd>{currency(selected.amount)}</dd></div><div><dt>Suspected destination</dt><dd className="mono">{selected.account}</dd></div><div><dt>Receiving institution</dt><dd>{selected.institution}</dd></div><div className="col-span-2"><dt>Transaction references</dt><dd className="mono text-[10px]">{transactionsForCase(selected.caseId, state.cases.find(item => item.id === selected.caseId)?.amount).map(item => item.id).join(', ') || 'No linked transfers'}</dd></div><div className="col-span-2"><dt>Request and response notes</dt><dd className="text-[11px] leading-5 whitespace-pre-wrap">{selected.notes}</dd></div></dl>
        <h3 className="panel-title"><History/>Request history</h3>{selected.history.map((entry, index) => <p key={index} className="text-[11px] text-muted-foreground border-l border-border pl-3 py-2">{entry}</p>)}
        <div className="form-grid"><label className="form-field">Institution response status<Pick value={nextStatus} onChange={value => { const match = holdStatuses.find(item => item === value); if (match) setNextStatus(match); }} options={holdStatuses} label="Institution response status"/></label><label className="form-field full">Response notes<textarea value={notes} onChange={event => setNotes(event.target.value)}/></label></div>
        <div className="modal-actions"><Button onClick={() => { setHoldStatus(selected.id, nextStatus, notes); setSelectedId(null); }}><CheckCheck/>Save response</Button></div>
      </>}
    </Modal>
  </>;
}
