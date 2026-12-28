import { useState, type FormEvent } from 'react';
import { ArrowLeftRight, Fingerprint, GitMerge, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDemo } from './store';
import { entities, entityResolutionStatuses, updateEntityResolution, type EntityResolution, type EntityResolutionStatus } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pick, SearchField } from './ui';

export function EntityResolution() {
  const { state, mutate } = useDemo();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [confidence, setConfidence] = useState('Low');
  const [sourceId, setSourceId] = useState('ENT-018');
  const [targetId, setTargetId] = useState('ENT-002');
  const [relationship, setRelationship] = useState('Reported cross-report association');
  const [basis, setBasis] = useState('');
  const [reviewStatus, setReviewStatus] = useState<EntityResolutionStatus>('In review');
  const [notes, setNotes] = useState('');
  const selected = state.entityResolutions.find(item => item.id === selectedId);
  const rows = state.entityResolutions.filter(item => {
    const source = entities.find(entity => entity.id === item.sourceId);
    const target = entities.find(entity => entity.id === item.targetId);
    return (status === 'All statuses' || item.status === status) && `${item.id} ${item.sourceId} ${item.targetId} ${item.relationship} ${item.basis} ${source?.identifier ?? ''} ${target?.identifier ?? ''}`.toLowerCase().includes(query.toLowerCase());
  }).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  const needsReview = state.entityResolutions.filter(item => item.status === 'Needs review' || item.status === 'In review').length;
  const confirmed = state.entityResolutions.filter(item => item.status === 'Confirmed match').length;
  const notMatched = state.entityResolutions.filter(item => item.status === 'Not a match').length;
  const entityOptions = entities.map(entity => ({ value: entity.id, label: `${entity.id} · ${entity.type} · ${entity.identifier} · ${entity.institution}` }));

  function addCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sourceId === targetId || !basis.trim()) return;
    const id = `ERM-DEMO-${Date.now().toString().slice(-7)}`;
    const candidate: EntityResolution = { id, sourceId, targetId, relationship, basis: basis.trim(), confidence: confidence as EntityResolution['confidence'], status: 'Needs review', notes: '', sourceReports: [basis.trim()], updatedAt: new Date().toISOString() };
    mutate(current => ({ ...current, entityResolutions: [candidate, ...current.entityResolutions] }), 'Correlation candidate added', id);
    setAddOpen(false);
    setBasis('');
    setSelectedId(id);
  }

  function openReview(candidate: EntityResolution) {
    setSelectedId(candidate.id);
    setReviewStatus(candidate.status === 'Needs review' ? 'In review' : candidate.status);
    setNotes(candidate.notes);
  }

  function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    mutate(current => updateEntityResolution(current, selected.id, { status: reviewStatus, notes: notes.trim() }), 'Correlation/risk decision recorded', `${selected.id} · ${reviewStatus} · ${notes.trim() || 'No notes'}`);
    setSelectedId(null);
  }

  return <>
    <PageHeading eyebrow="Cross-report entity review" title="Entity Resolution" subtitle="Identify and review potentially matching phones, wallets, accounts, devices, and other entities across fictional reports." actions={<Button onClick={() => setAddOpen(true)}><Plus/>Add match candidate</Button>} />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4">
      <Kpi label="Match candidates" value={String(state.entityResolutions.length)} icon={<Fingerprint/>} note="fictional relationships" />
      <Kpi label="Awaiting review" value={String(needsReview)} icon={<Search/>} tone="amber" note="needs analyst assessment" />
      <Kpi label="Confirmed matches" value={String(confirmed)} icon={<GitMerge/>} tone="green" note="demo decisions only" />
      <Kpi label="Ruled out" value={String(notMatched)} icon={<ArrowLeftRight/>} tone="blue" note="not a match" />
    </div>
    <div className="my-5"><Notice>A candidate association is a lead for review, not proof that two records belong to the same person or controller. Confirmed matches are demo labels only; this workflow does not merge records or resolve real identities.</Notice></div>
    <Panel title="Potential entity matches" subtitle="Compare entity type, institution, report reference, and stated relationship before recording a review decision." action={<Badge tone="muted">{rows.length} candidates</Badge>}>
      <div className="table-filters"><SearchField value={query} onChange={setQuery} placeholder="Search entities, report references, relationships..."/><Pick value={status} onChange={setStatus} options={['All statuses', ...entityResolutionStatuses]} label="Filter entity resolution status"/></div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Candidate','Entity A','Entity B','Reported relationship','Source reports / basis','Confidence','Review status',''].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{rows.map(candidate => {
        const source = entities.find(entity => entity.id === candidate.sourceId);
        const target = entities.find(entity => entity.id === candidate.targetId);
        return <tr key={candidate.id}><td className="mono">{candidate.id}</td><td><span className="mono">{candidate.sourceId}</span><div className="text-[9px] text-muted-foreground mt-1">{source?.type} · {source?.institution}</div><div className="mono text-[9px] mt-1">{source?.identifier}</div></td><td><span className="mono">{candidate.targetId}</span><div className="text-[9px] text-muted-foreground mt-1">{target?.type} · {target?.institution}</div><div className="mono text-[9px] mt-1">{target?.identifier}</div></td><td>{candidate.relationship}</td><td>{candidate.sourceReports.join(', ')}<div className="text-[9px] text-muted-foreground mt-1">{candidate.basis}</div></td><td><Badge tone={candidate.confidence === 'High' ? 'green' : candidate.confidence === 'Medium' ? 'blue' : 'amber'}>{candidate.confidence}</Badge></td><td><Badge>{candidate.status}</Badge></td><td><Button variant="outline" size="sm" onClick={() => openReview(candidate)}>Review</Button></td></tr>;
      })}</tbody></table></div>
      {!rows.length && <Empty text="No entity match candidates match these filters. Add a candidate to begin cross-report review."/>}
    </Panel>

    <Modal open={addOpen} onOpenChange={setAddOpen} title="Add potential entity match" description="Record a possible cross-report relationship for review. This does not merge entities.">
      <form onSubmit={addCandidate}><div className="form-grid"><label className="form-field">Entity A<Pick value={sourceId} onChange={setSourceId} options={entityOptions} label="First entity"/></label><label className="form-field">Entity B<Pick value={targetId} onChange={setTargetId} options={entityOptions} label="Second entity"/></label><label className="form-field">Relationship type<Pick value={relationship} onChange={setRelationship} options={['Reported cross-report association', 'Possible phone number match', 'Possible wallet or account alias', 'Shared device association', 'Possible ownership relationship', 'Other reported relationship']} label="Reported relationship type"/></label><label className="form-field">Evidence confidence<Pick value={confidence} onChange={setConfidence} options={['Low', 'Medium', 'High']} label="Evidence confidence"/></label><label className="form-field full">Source report reference and basis<textarea required minLength={5} value={basis} onChange={event => setBasis(event.target.value)} placeholder="Fictional report reference and why the records may match."/></label></div><div className="modal-actions"><Button type="submit" disabled={sourceId === targetId}><Plus/>Add candidate for review</Button></div></form>
    </Modal>

    <Modal open={Boolean(selected)} onOpenChange={open => { if (!open) setSelectedId(null); }} title={selected ? `Review match · ${selected.id}` : 'Review match'} description="Record an analyst decision and notes in the local demo workspace.">
      {selected && <form onSubmit={saveReview}><div className="detail-grid"><Panel title="Entity A"><div className="panel-body"><p className="mono">{selected.sourceId}</p><p className="mt-2">{entities.find(entity => entity.id === selected.sourceId)?.type}</p><p className="mono text-[10px] mt-2">{entities.find(entity => entity.id === selected.sourceId)?.identifier}</p><p className="text-[10px] text-muted-foreground mt-2">{entities.find(entity => entity.id === selected.sourceId)?.institution}</p></div></Panel><Panel title="Entity B"><div className="panel-body"><p className="mono">{selected.targetId}</p><p className="mt-2">{entities.find(entity => entity.id === selected.targetId)?.type}</p><p className="mono text-[10px] mt-2">{entities.find(entity => entity.id === selected.targetId)?.identifier}</p><p className="text-[10px] text-muted-foreground mt-2">{entities.find(entity => entity.id === selected.targetId)?.institution}</p></div></Panel></div><Panel className="mt-4" title="Reported basis"><div className="panel-body text-[11px] leading-6">{selected.relationship} · {selected.basis}<p className="mt-2 text-muted-foreground">Source references: {selected.sourceReports.join(', ')} · {selected.confidence} confidence</p></div></Panel><div className="form-grid mt-4"><label className="form-field">Review decision<Pick value={reviewStatus} onChange={value => setReviewStatus(value as EntityResolutionStatus)} options={entityResolutionStatuses} label="Entity match review decision"/></label><label className="form-field full">Analyst notes<textarea value={notes} onChange={event => setNotes(event.target.value)} placeholder="Record supporting evidence, limitations, or reason for ruling out this candidate."/></label></div><div className="modal-actions"><Button type="submit">Save review decision</Button></div></form>}
    </Modal>
  </>;
}
