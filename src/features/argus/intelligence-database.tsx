import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Archive, ArrowUpRight, Download, FileSearch, Fingerprint, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDemo } from './store';
import { currency, exportCsv, institutions } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pick, SearchField, dateLabel, timeLabel } from './ui';

type RecordKind = 'Indicator' | 'Incident' | 'Alert';
interface IntelligenceRecord { id: string; kind: RecordKind; date: string; title: string; category: string; source: string; sourceInstitution: string; sourceReference: string; status: string; risk: string; description: string; caseId?: string; indicatorId?: string; }

export function IntelligenceDatabase() {
  const { state, mutate } = useDemo();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All record types');
  const [institution, setInstitution] = useState('All institutions');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const records = useMemo<IntelligenceRecord[]>(() => [
    ...state.indicators.map(item => ({ id: item.id, kind: 'Indicator' as const, date: item.last, title: item.category, category: item.category, source: 'Shared intelligence registry', sourceInstitution: item.institution, sourceReference: item.identifier, status: item.status, risk: item.risk, description: `${item.matches} simulated matching cases. First observed ${item.first}; latest observed ${item.last}.` , indicatorId: item.id })),
    ...state.cases.map(item => ({ id: item.id, kind: 'Incident' as const, date: item.date, title: item.id, category: item.category, source: 'Institution fraud desk', sourceInstitution: item.institution, sourceReference: item.id, status: item.status, risk: item.priority, description: `${currency(item.amount)} reported. Assigned investigator: ${item.investigator}. ${item.description}`, caseId: item.id })),
    ...state.alerts.map(item => ({ id: item.id, kind: 'Alert' as const, date: item.receivedAt, title: item.id, category: item.category, source: item.source, sourceInstitution: item.institution, sourceReference: item.sourceReference, status: item.status, risk: item.priority, description: `${currency(item.amount)} at risk. ${item.description}`, ...(item.linkedCaseId ? { caseId: item.linkedCaseId } : {}) })),
  ], [state.indicators, state.cases, state.alerts]);
  const filtered = records.filter(record => {
    const matchesText = `${record.id} ${record.title} ${record.category} ${record.source} ${record.sourceInstitution} ${record.sourceReference} ${record.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (kind === 'All record types' || record.kind === kind) && (institution === 'All institutions' || record.sourceInstitution === institution) && (!from || record.date.slice(0, 10) >= from) && (!to || record.date.slice(0, 10) <= to);
  }).sort((a, b) => b.date.localeCompare(a.date));
  const selected = filtered.find(record => record.id === selectedId);
  const sourceCount = new Set(records.map(record => `${record.source} · ${record.sourceInstitution}`)).size;
  const openRecord = (record: IntelligenceRecord) => {
    if (record.indicatorId) return <Button asChild variant="outline"><Link to="/intelligence/$indicatorId" params={{ indicatorId: record.indicatorId }}>Open indicator record<ArrowUpRight/></Link></Button>;
    if (record.caseId) return <Button asChild variant="outline"><Link to="/cases/$caseId" params={{ caseId: record.caseId }}>Open related case<ArrowUpRight/></Link></Button>;
    return <Button asChild variant="outline"><Link to="/alerts">Open alert management<ArrowUpRight/></Link></Button>;
  };

  return <>
    <PageHeading eyebrow="Historical fraud intelligence" title="Centralised Fraud Intelligence Database" subtitle="Search historical fraud indicators, incident records, alerts, and their source references." actions={<Button variant="outline" onClick={() => { exportCsv('ARGUS-central-intelligence-DEMO.csv', filtered); mutate(current => current, 'Intelligence database exported', 'Centralised Fraud Intelligence Database'); }}><Download/>Export results</Button>} />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4"><Kpi label="Historical records" value={String(records.length)} icon={<Archive/>} note="indicators, incidents, alerts"/><Kpi label="Indicators" value={String(state.indicators.length)} icon={<Fingerprint/>} tone="blue" note="shared signal history"/><Kpi label="Incident records" value={String(state.cases.length)} icon={<FileSearch/>} tone="amber" note="fictional fraud cases"/><Kpi label="Source combinations" value={String(sourceCount)} icon={<Radio/>} tone="cyan" note="channel and institution"/></div>
    <div className="my-5"><Notice>Records and source references are fictional and stored in the local browser demo. The database combines existing ARGUS demo records; it does not connect to external reporting systems or institutional databases.</Notice></div>
    <Panel title="Historical intelligence register" subtitle="Filter the combined history by record type, institution, source, date, or reference." action={<Badge tone="muted">{filtered.length} matching records</Badge>}>
      <div className="table-filters"><SearchField value={query} onChange={setQuery} placeholder="Search indicators, incidents, sources, references..."/><Pick value={kind} onChange={setKind} options={['All record types', 'Indicator', 'Incident', 'Alert']} label="Filter intelligence record type"/><Pick value={institution} onChange={setInstitution} options={['All institutions', ...institutions.map(item => item.name)]} label="Filter source institution"/><label className="form-field">From<Input type="date" aria-label="Intelligence records from date" value={from} onChange={event => setFrom(event.target.value)}/></label><label className="form-field">To<Input type="date" aria-label="Intelligence records to date" value={to} onChange={event => setTo(event.target.value)}/></label></div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Record','Type','Classification','Source channel','Institution','Source reference','Recorded','Status / risk',''].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{filtered.map(record => <tr key={`${record.kind}-${record.id}`}><td><Button variant="link" className="p-0 mono text-[10px]" onClick={() => setSelectedId(record.id)}>{record.title}</Button></td><td><Badge tone={record.kind === 'Indicator' ? 'blue' : record.kind === 'Alert' ? 'amber' : 'muted'}>{record.kind}</Badge></td><td>{record.category}</td><td>{record.source}</td><td>{record.sourceInstitution}</td><td className="mono text-[9px]">{record.sourceReference}</td><td>{dateLabel(record.date)} · {timeLabel(record.date)} UTC</td><td><Badge>{record.status}</Badge><div className="text-[9px] mt-1 text-muted-foreground">{record.risk}</div></td><td><Button variant="ghost" size="icon" title={`Inspect ${record.id}`} onClick={() => setSelectedId(record.id)}><ArrowUpRight/></Button></td></tr>)}</tbody></table></div>
      {!filtered.length && <Empty text="No historical intelligence records match these filters."/>}
    </Panel>
    <Modal open={Boolean(selected)} onOpenChange={open => { if (!open) setSelectedId(null); }} title={selected ? `${selected.kind} · ${selected.id}` : 'Intelligence record'} description="Historical record details and source provenance from the local demo database.">
      {selected && <><div className="flex flex-wrap gap-2"><Badge>{selected.kind}</Badge><Badge>{selected.status}</Badge><Badge tone="amber">{selected.risk}</Badge></div><dl className="detail-list px-0"><div><dt>Classification</dt><dd>{selected.category}</dd></div><div><dt>Source channel</dt><dd>{selected.source}</dd></div><div><dt>Source institution</dt><dd>{selected.sourceInstitution}</dd></div><div><dt>Source reference</dt><dd className="mono">{selected.sourceReference}</dd></div><div><dt>Recorded</dt><dd>{dateLabel(selected.date)} · {timeLabel(selected.date)} UTC</dd></div></dl><Panel title="Record summary"><div className="panel-body text-[11px] leading-6">{selected.description}</div></Panel><div className="modal-actions">{openRecord(selected)}</div></>}
    </Modal>
  </>;
}
