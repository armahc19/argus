import { useMemo, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { CheckCheck, LockKeyhole, Radio, Send, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useDemo } from './store';
import { institutions, type IndicatorShare } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pick, SearchField, dateLabel } from './ui';

const analystRole = 'ARGUS authorized analyst';

export function CrossInstitutionalIntelligenceSharing() {
  const { state, mutate } = useDemo();
  const [viewer, setViewer] = useState(analystRole);
  const [postingInstitution, setPostingInstitution] = useState(institutions[0]?.name ?? 'MTN MoMo');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [recipients, setRecipients] = useState<string[]>([]);
  const [rationale, setRationale] = useState('');
  const [shareOpen, setShareOpen] = useState(false);
  const selected = state.indicators.find(indicator => indicator.id === selectedId);
  const visibleIndicators = useMemo(() => state.indicators.filter(indicator => viewer === analystRole || indicator.institution === viewer || state.indicatorShares.some(share => share.indicatorId === indicator.id && share.sharedWith.includes(viewer))).filter(indicator => `${indicator.id} ${indicator.category} ${indicator.identifier} ${indicator.institution}`.toLowerCase().includes(query.toLowerCase())), [state.indicators, state.indicatorShares, viewer, query]);
  const visibleShares = state.indicatorShares.filter(share => viewer === analystRole || share.sharedBy === viewer || share.sharedWith.includes(viewer)).sort((a, b) => b.sharedAt.localeCompare(a.sharedAt));
  const received = state.indicatorShares.filter(share => viewer !== analystRole && share.sharedWith.includes(viewer)).length;
  const pending = state.indicatorShares.filter(share => viewer === analystRole ? share.acknowledgedBy.length < share.sharedWith.length : share.sharedWith.includes(viewer) && !share.acknowledgedBy.includes(viewer)).length;
  const activeInstitution = viewer === analystRole ? postingInstitution : viewer;
  const canShare = selected && (viewer === analystRole || selected.institution === viewer);

  function shareIndicator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !recipients.length || !rationale.trim() || (viewer !== analystRole && selected.institution !== viewer)) return;
    const share: IndicatorShare = { id: `SHR-DEMO-${Date.now().toString().slice(-8)}`, indicatorId: selected.id, sharedBy: activeInstitution, sharedWith: recipients, rationale: rationale.trim(), sharedAt: new Date().toISOString(), acknowledgedBy: [] };
    mutate(current => ({ ...current, indicatorShares: [share, ...current.indicatorShares] }), 'Fraud indicator shared with institutions', share.id);
    setShareOpen(false);
    setSelectedId(null);
    setRecipients([]);
    setRationale('');
  }

  function acknowledge(share: IndicatorShare) {
    if (viewer === analystRole || !share.sharedWith.includes(viewer) || share.acknowledgedBy.includes(viewer)) return;
    mutate(current => ({ ...current, indicatorShares: current.indicatorShares.map(item => item.id === share.id ? { ...item, acknowledgedBy: [...item.acknowledgedBy, viewer] } : item) }), 'Shared indicator acknowledged', share.id);
  }

  return <>
    <PageHeading eyebrow="Authorised institution exchange" title="Cross-Institutional Intelligence Sharing" subtitle="Share relevant masked fraud indicators with selected institutions and track receipt acknowledgements." actions={<Pick value={viewer} onChange={setViewer} options={[analystRole, ...institutions.map(item => item.name)]} label="View intelligence sharing as"/>} />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4"><Kpi label="Visible indicators" value={String(visibleIndicators.length)} icon={<Radio/>} note="role-scoped demo view"/><Kpi label="Exchange records" value={String(visibleShares.length)} icon={<Share2/>} tone="blue" note="local sharing history"/><Kpi label="Received by this role" value={String(received)} icon={<LockKeyhole/>} tone="cyan" note="selected institution"/><Kpi label="Awaiting acknowledgement" value={String(pending)} icon={<CheckCheck/>} tone="amber" note="simulated receipt state"/></div>
    <div className="my-5"><Notice>Sharing is scoped to the selected demo institutions and masked placeholder indicators. This frontend does not encrypt data, authenticate institutions, enforce security boundaries, or send information outside this browser.</Notice></div>

    {viewer === analystRole && <div className="mb-5"><label className="form-field max-w-sm">Share on behalf of<Pick value={postingInstitution} onChange={setPostingInstitution} options={institutions.map(item => item.name)} label="Institution to share from"/></label></div>}
    <Panel title="Available fraud indicators" subtitle="An institution view includes its own indicators and indicators explicitly shared with it." action={<Badge tone="muted">{visibleIndicators.length} indicators</Badge>}>
      <div className="table-filters"><SearchField value={query} onChange={setQuery} placeholder="Search indicator, category, or source..."/></div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Indicator','Classification','Source institution','Observed','Risk','Status','Sharing action'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{visibleIndicators.map(indicator => <tr key={indicator.id}><td><Link className="mono tone-cyan" to="/intelligence/$indicatorId" params={{ indicatorId: indicator.id }}>{indicator.id}</Link><div className="mono text-[9px] text-muted-foreground mt-1">{indicator.identifier}</div></td><td>{indicator.category}</td><td>{indicator.institution}</td><td>{dateLabel(indicator.first)} – {dateLabel(indicator.last)}</td><td><Badge>{indicator.risk}</Badge></td><td><Badge>{indicator.status}</Badge></td><td>{viewer === analystRole || indicator.institution === viewer ? <Button variant="outline" size="sm" onClick={() => { setSelectedId(indicator.id); setShareOpen(true); setRecipients([]); setRationale(''); }}><Share2/>Share</Button> : <Badge tone="muted">Received</Badge>}</td></tr>)}</tbody></table></div>
      {!visibleIndicators.length && <Empty text="No indicator records are available to this institution or match the search."/>}
    </Panel>

    <Panel className="mt-5" title="Indicator exchange history" subtitle="Origin institution, recipients, sharing rationale, and receipt acknowledgements." action={<Badge tone="muted">{visibleShares.length} shares</Badge>}>
      <div className="panel-body">{visibleShares.length ? visibleShares.map(share => {
        const indicator = state.indicators.find(item => item.id === share.indicatorId);
        const acknowledged = share.acknowledgedBy.includes(viewer);
        const isRecipient = viewer !== analystRole && share.sharedWith.includes(viewer);
        return <div className="activity-item items-start" key={share.id}><span className="activity-symbol tone-cyan"><Share2/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="mono">{share.id}</span>{indicator && <Link to="/intelligence/$indicatorId" params={{ indicatorId: indicator.id }} className="mono tone-cyan">{indicator.id}</Link>}<Badge tone="muted">{share.sharedBy}</Badge></div><p className="mt-2 text-[11px] leading-6">{share.rationale}</p><small>Shared {dateLabel(share.sharedAt)} · Recipients: {share.sharedWith.join(', ')} · Acknowledged by {share.acknowledgedBy.join(', ') || 'none yet'}</small></div>{isRecipient && <Button size="sm" variant={acknowledged ? 'secondary' : 'outline'} disabled={acknowledged} onClick={() => acknowledge(share)}><CheckCheck/>{acknowledged ? 'Acknowledged' : 'Acknowledge'}</Button>}</div>;
      }) : <Empty text="No indicator exchanges are visible for this institution."/>}</div>
    </Panel>

    <Modal open={shareOpen} onOpenChange={setShareOpen} title={selected ? `Share ${selected.id}` : 'Share indicator'} description="Choose recipients and record why this masked indicator is relevant to them.">
      {selected && canShare && <form onSubmit={shareIndicator}><div className="detail-list px-0"><div><dt>Indicator</dt><dd>{selected.category} · {selected.institution}</dd></div><div><dt>Masked identifier</dt><dd className="mono">{selected.identifier}</dd></div><div><dt>Sharing institution</dt><dd>{activeInstitution}</dd></div></div><div className="form-field mt-4"><span>Authorised recipients</span><div className="flex flex-wrap gap-x-5 gap-y-3 mt-2">{institutions.filter(item => item.name !== activeInstitution).map(item => <label className="flex items-center gap-2 text-[11px]" key={item.name}><Checkbox checked={recipients.includes(item.name)} onCheckedChange={checked => setRecipients(current => checked ? [...new Set([...current, item.name])] : current.filter(name => name !== item.name))}/>{item.name}</label>)}</div></div><label className="form-field mt-4">Sharing rationale<textarea required minLength={8} value={rationale} onChange={event => setRationale(event.target.value)} placeholder="Explain the relevant pattern and why the recipient institution should review it."/></label><div className="modal-actions"><Button type="submit" disabled={!recipients.length || !rationale.trim()}><Send/>Share indicator locally</Button></div></form>}
    </Modal>
  </>;
}
