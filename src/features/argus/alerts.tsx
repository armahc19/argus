import { useMemo, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, CheckCircle2, Clock3, FilePlus2, Plus, Radio, Search, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDemo } from './store';
import { categories, fraudAlertPriorities, fraudAlertStatuses, institutions, investigators, updateFraudAlert, type FraudAlert, type FraudAlertPriority, type FraudAlertStatus } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pick, SearchField, dateLabel, timeLabel } from './ui';

const activeStatuses: FraudAlertStatus[] = ['New', 'In Review', 'Escalated'];
const fieldClass = 'form-field';

export function FraudAlertManagement() {
  const { state, mutate } = useDemo();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [draft, setDraft] = useState({ source: 'Institution fraud desk', sourceReference: '', category: categories[0] ?? 'Mobile money scam', description: '', amount: '', institution: institutions[0]?.name ?? 'MTN MoMo', priority: 'High' as FraudAlertPriority });
  const selected = state.alerts.find(alert => alert.id === selectedId);
  const rows = useMemo(() => state.alerts.filter(alert => `${alert.id} ${alert.source} ${alert.sourceReference} ${alert.category} ${alert.institution} ${alert.description}`.toLowerCase().includes(query.toLowerCase()) && (statusFilter === 'All statuses' || alert.status === statusFilter) && (priorityFilter === 'All priorities' || alert.priority === priorityFilter)).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)), [state.alerts, query, statusFilter, priorityFilter]);
  const active = state.alerts.filter(alert => activeStatuses.includes(alert.status)).length;
  const critical = state.alerts.filter(alert => alert.priority === 'Critical' && activeStatuses.includes(alert.status)).length;
  const today = new Date().toISOString().slice(0, 10);

  function intake(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = `ALT-DEMO-${Date.now().toString().slice(-8)}`;
    const alert: FraudAlert = { id, receivedAt: new Date().toISOString(), source: draft.source, sourceReference: draft.sourceReference.trim() || `MANUAL-${id.slice(-6)}`, category: draft.category, description: draft.description.trim(), amount: Number(draft.amount), institution: draft.institution, priority: draft.priority, status: 'New', assignedTo: '', history: ['Alert received in the simulated demo environment'] };
    mutate(current => ({ ...current, alerts: [alert, ...current.alerts] }), 'Fraud alert received', id);
    setIntakeOpen(false);
    setDraft({ source: 'Institution fraud desk', sourceReference: '', category: categories[0] ?? 'Mobile money scam', description: '', amount: '', institution: institutions[0]?.name ?? 'MTN MoMo', priority: 'High' });
    setSelectedId(id);
  }

  function changeAlert(id: string, changes: Partial<Pick<FraudAlert, 'category' | 'priority' | 'status' | 'assignedTo' | 'description'>>) {
    const shouldNotify = changes.status === 'Escalated' || changes.priority === 'Critical';
    const alert = state.alerts.find(item => item.id === id);
    const resource = `${alert?.linkedCaseId ?? id} · ${id}`;
    mutate(current => updateFraudAlert(current, id, changes, `${new Date().toISOString()} · Alert triage details updated`), shouldNotify ? 'Notification queued (demo)' : 'Fraud alert updated', resource);
  }

  function openAlert(alert: FraudAlert) {
    setSelectedId(alert.id);
    mutate(current => current, 'Pilot alert reviewed', `${alert.linkedCaseId ?? alert.id} · ${alert.id}`);
  }

  function createCase(alert: FraudAlert) {
    if (alert.linkedCaseId) return;
    const caseId = `ARG-DEMO-${Date.now().toString().slice(-6)}`;
    mutate(current => {
      const newCase = { id: caseId, date: new Date().toISOString(), category: alert.category, victim: '+233 •• ••• •••', amount: alert.amount, institution: alert.institution, status: 'Investigating' as const, priority: alert.priority, investigator: alert.assignedTo || current.settings.name, description: `Created from ${alert.id}. ${alert.description}`, held: 0, recovered: 0 };
      return { ...current, cases: [newCase, ...current.cases], alerts: current.alerts.map(item => item.id === alert.id ? { ...item, status: 'Linked to Case', linkedCaseId: caseId, history: [...item.history, `${new Date().toISOString()} · Linked to case ${caseId}`] } : item) };
    }, 'Case created from fraud alert', alert.id);
  }

  return <>
    <PageHeading eyebrow="Alert intake & triage" title="Fraud Alert Management" subtitle="Receive, classify, prioritize, assign, and track fictional fraud alerts through investigation." actions={<Button onClick={() => setIntakeOpen(true)}><Plus/>Receive alert</Button>} />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4">
      <Kpi label="Total alerts" value={String(state.alerts.length)} icon={<Radio/>} note="local demo records" />
      <Kpi label="Awaiting action" value={String(active)} icon={<Clock3/>} tone="amber" note="new, review, escalated" />
      <Kpi label="Critical active" value={String(critical)} icon={<ShieldAlert/>} tone="red" note="prioritize for review" />
      <Kpi label="Received today" value={String(state.alerts.filter(alert => alert.receivedAt.slice(0, 10) === today).length)} icon={<CheckCircle2/>} tone="blue" note="intake date in this browser" />
    </div>
    <div className="my-5"><Notice>Alert sources, institutions, references, and events are fictional. Intake and workflow changes stay in this browser; no institution is contacted.</Notice></div>
    <Panel title="Alert queue" subtitle="Triage the newest reports, then track each alert through its lifecycle." action={<Badge tone="muted">{rows.length} alerts</Badge>}>
      <div className="table-filters"><SearchField value={query} onChange={setQuery} placeholder="Search alerts, sources, references..."/><Pick value={statusFilter} onChange={setStatusFilter} options={['All statuses', ...fraudAlertStatuses]} label="Filter alerts by lifecycle status"/><Pick value={priorityFilter} onChange={setPriorityFilter} options={['All priorities', ...fraudAlertPriorities]} label="Filter alerts by priority"/></div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Alert / received','Source','Classification','Institution','Amount','Priority','Lifecycle',''].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
        {rows.map(alert => <tr key={alert.id}>
          <td><Button variant="link" className="p-0 mono text-[10px]" onClick={() => openAlert(alert)}>{alert.id}</Button><div className="text-[9px] text-muted-foreground mt-1">{dateLabel(alert.receivedAt)} · {timeLabel(alert.receivedAt)} UTC</div></td>
          <td>{alert.source}<div className="mono text-[9px] text-muted-foreground mt-1">{alert.sourceReference}</div></td><td>{alert.category}</td><td>{alert.institution}</td><td className="mono">GHS {alert.amount.toLocaleString('en-GH')}</td>
          <td><Pick value={alert.priority} onChange={value => changeAlert(alert.id, { priority: value as FraudAlertPriority })} options={fraudAlertPriorities} label={`Priority for ${alert.id}`}/></td>
          <td><Pick value={alert.status} onChange={value => changeAlert(alert.id, { status: value as FraudAlertStatus })} options={fraudAlertStatuses} label={`Lifecycle status for ${alert.id}`}/></td>
          <td><Button variant="ghost" size="icon" title={`Review ${alert.id}`} onClick={() => openAlert(alert)}><ArrowUpRight/></Button></td>
        </tr>)}
      </tbody></table></div>
      {!rows.length && <Empty text="No alerts match these filters. Receive an alert to begin triage."/>}
    </Panel>

    <Modal open={intakeOpen} onOpenChange={setIntakeOpen} title="Receive a fraud alert" description="Capture a fictional report in the local ARGUS demo queue.">
      <form onSubmit={intake}><div className="form-grid">
        <label className={fieldClass}>Alert source<Pick value={draft.source} onChange={source => setDraft({ ...draft, source })} options={['Institution fraud desk', 'Analyst report', 'Transaction monitoring', 'Customer escalation', 'Other demo source']} label="Alert source"/></label>
        <label className={fieldClass}>Source reference<Input value={draft.sourceReference} onChange={event => setDraft({ ...draft, sourceReference: event.target.value })} placeholder="Optional fictional reference"/></label>
        <label className={fieldClass}>Fraud classification<Pick value={draft.category} onChange={category => setDraft({ ...draft, category })} options={categories} label="Fraud classification"/></label>
        <label className={fieldClass}>Initial priority<Pick value={draft.priority} onChange={value => setDraft({ ...draft, priority: value as FraudAlertPriority })} options={fraudAlertPriorities} label="Initial alert priority"/></label>
        <label className={fieldClass}>Reporting institution<Pick value={draft.institution} onChange={institution => setDraft({ ...draft, institution })} options={institutions.map(item => item.name)} label="Reporting institution"/></label>
        <label className={fieldClass}>Amount at risk (GHS)<Input required type="number" min="1" max="10000000" value={draft.amount} onChange={event => setDraft({ ...draft, amount: event.target.value })}/></label>
        <label className={`${fieldClass} full`}>Report details<textarea required minLength={8} value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="Summarize the reported activity and relevant context."/></label>
      </div><div className="modal-actions"><Button type="submit"><Plus/>Add to alert queue</Button></div></form>
    </Modal>

    <Modal open={Boolean(selected)} onOpenChange={open => { if (!open) setSelectedId(null); }} title={selected ? `${selected.id} · Alert review` : 'Alert review'} description="Classification, priority, assignment, and lifecycle changes are saved to this browser.">
      {selected && <div className="section-stack">
        <div className="flex flex-wrap gap-2"><Badge>{selected.status}</Badge><Badge>{selected.priority}</Badge><Badge tone="muted">{selected.source}</Badge></div>
        <Notice>The pilot alert shows its reference, institution, amount, evidence filename, and case link. The reporter’s phone reference stays on the case record.</Notice>
        <dl className="detail-list px-0"><div><dt>Received</dt><dd>{dateLabel(selected.receivedAt)} · {timeLabel(selected.receivedAt)} UTC</dd></div><div><dt>Reference</dt><dd className="mono">{selected.sourceReference}</dd></div><div><dt>Institution</dt><dd>{selected.institution}</dd></div><div><dt>Amount at risk</dt><dd>GHS {selected.amount.toLocaleString('en-GH')}</dd></div><div><dt>Evidence reference</dt><dd className="mono">{selected.evidenceReference ?? 'Not supplied'}</dd></div>{selected.linkedCaseId && <div><dt>Linked case</dt><dd><Link className="tone-cyan mono" to="/cases/$caseId" params={{ caseId: selected.linkedCaseId }}>{selected.linkedCaseId}<ArrowUpRight className="inline size-3 ml-1"/></Link></dd></div>}</dl>
        <div className="form-grid">
          <label className={fieldClass}>Classification<Pick value={selected.category} onChange={category => changeAlert(selected.id, { category })} options={categories} label="Update alert classification"/></label>
          <label className={fieldClass}>Priority<Pick value={selected.priority} onChange={value => changeAlert(selected.id, { priority: value as FraudAlertPriority })} options={fraudAlertPriorities} label="Update alert priority"/></label>
          <label className={fieldClass}>Lifecycle status<Pick value={selected.status} onChange={value => changeAlert(selected.id, { status: value as FraudAlertStatus })} options={fraudAlertStatuses} label="Update alert lifecycle"/></label>
          <label className={fieldClass}>Assigned analyst<Pick value={selected.assignedTo || 'Unassigned'} onChange={assignedTo => changeAlert(selected.id, { assignedTo: assignedTo === 'Unassigned' ? '' : assignedTo })} options={['Unassigned', ...investigators]} label="Assign alert to analyst"/></label>
        </div>
        <Panel title="Report details"><div className="panel-body text-[11px] leading-6">{selected.description}</div></Panel>
        {!selected.linkedCaseId && selected.status !== 'Dismissed' && selected.status !== 'Resolved' && <Button onClick={() => createCase(selected)}><FilePlus2/>Create investigation case</Button>}
        <Panel title="Alert history" action={<Badge tone="muted">{selected.history.length} events</Badge>}><div className="panel-body">{selected.history.slice().reverse().map((event, index) => <div className="activity-item" key={`${index}-${event}`}><span className="activity-symbol tone-blue"><Search/></span><div><p>{event.includes(' · ') ? event.slice(event.indexOf(' · ') + 3) : event}</p>{event.includes(' · ') && <small>{dateLabel(event.slice(0, event.indexOf(' · ')))} · {timeLabel(event.slice(0, event.indexOf(' · ')))} UTC</small>}</div></div>)}</div></Panel>
      </div>}
    </Modal>
  </>;
}
