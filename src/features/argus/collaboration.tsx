import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { Building2, MessageSquareText, Plus, Reply, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useDemo } from './store';
import { institutions, type CollaborationKind, type CollaborationUpdate } from './data';
import { Badge, Empty, Kpi, Modal, Notice, PageHeading, Panel, Pick } from './ui';

const analystRole = 'ARGUS authorized analyst';
const updateKinds: CollaborationKind[] = ['Case update', 'Hold coordination', 'Information request', 'Recovery coordination'];

export function IncidentCollaboration() {
  const { state, mutate } = useDemo();
  const [viewer, setViewer] = useState(analystRole);
  const [postingInstitution, setPostingInstitution] = useState(institutions[0]?.name ?? 'MTN MoMo');
  const [caseFilter, setCaseFilter] = useState('All cases');
  const [kind, setKind] = useState<CollaborationKind>('Case update');
  const [caseId, setCaseId] = useState(state.cases[0]?.id ?? 'ARG-2026-0128');
  const [message, setMessage] = useState('');
  const [sharedWith, setSharedWith] = useState<string[]>([]);
  const [replyingTo, setReplyingTo] = useState<CollaborationUpdate | null>(null);
  const [replyText, setReplyText] = useState('');
  const activeInstitution = viewer === analystRole ? postingInstitution : viewer;
  const visible = state.collaborationUpdates.filter(update => (viewer === analystRole || update.institution === viewer || update.sharedWith.includes(viewer)) && (caseFilter === 'All cases' || update.caseId === caseFilter)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const caseOptions = state.cases.map(item => ({ value: item.id, label: `${item.id} · ${item.institution}` }));

  function postUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const recipients = sharedWith.filter(institution => institution !== activeInstitution);
    if (!message.trim() || !recipients.length) return;
    const update: CollaborationUpdate = { id: `COL-DEMO-${Date.now().toString().slice(-8)}`, caseId, institution: activeInstitution, author: state.settings.name, kind, message: message.trim(), sharedWith: recipients, createdAt: new Date().toISOString() };
    mutate(current => ({ ...current, collaborationUpdates: [update, ...current.collaborationUpdates] }), 'Case update shared with institutions', update.id);
    setMessage('');
    setSharedWith([]);
  }

  function postResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!replyingTo || !replyText.trim() || replyingTo.institution === activeInstitution) return;
    const response: CollaborationUpdate = { id: `COL-DEMO-${Date.now().toString().slice(-8)}`, caseId: replyingTo.caseId, institution: activeInstitution, author: state.settings.name, kind: 'Response', message: replyText.trim(), sharedWith: [replyingTo.institution], replyTo: replyingTo.id, createdAt: new Date().toISOString() };
    mutate(current => ({ ...current, collaborationUpdates: [response, ...current.collaborationUpdates] }), 'Institution response shared', response.id);
    setReplyingTo(null);
    setReplyText('');
  }

  return <>
    <PageHeading eyebrow="Cross-institution coordination" title="Incident Collaboration" subtitle="Share case updates and coordinate simulated responses with participating institutions." actions={<><Pick value={viewer} onChange={setViewer} options={[analystRole, ...institutions.map(item => item.name)]} label="View collaboration as institution"/><Pick value={caseFilter} onChange={setCaseFilter} options={['All cases', ...caseOptions]} label="Filter collaboration by case"/></>} />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-3"><Kpi label="Shared updates" value={String(state.collaborationUpdates.length)} icon={<MessageSquareText/>} note="local demo messages"/><Kpi label="Participating institutions" value={String(new Set(state.collaborationUpdates.flatMap(update => [update.institution, ...update.sharedWith])).size)} icon={<Building2/>} tone="blue" note="fictional participants"/><Kpi label="Visible to current role" value={String(visible.length)} icon={<Reply/>} tone="cyan" note="case updates and responses"/></div>
    <div className="my-5"><Notice>Institution visibility and permissions are a frontend demonstration only. Updates are saved in this browser and are not sent to any institution or external service.</Notice></div>
    <div className="dashboard-top">
      <Panel title="Share a case update" subtitle={`Posting institution: ${activeInstitution}`}>
        {viewer === analystRole && <div className="panel-body pb-0"><label className="form-field">Post on behalf of<Pick value={postingInstitution} onChange={setPostingInstitution} options={institutions.map(item => item.name)} label="Posting institution"/></label></div>}
        <form className="panel-body" onSubmit={postUpdate}><div className="form-grid"><label className="form-field">Case<Pick value={caseId} onChange={setCaseId} options={caseOptions} label="Case for collaboration update"/></label><label className="form-field">Update type<Pick value={kind} onChange={value => setKind(value as CollaborationKind)} options={updateKinds} label="Collaboration update type"/></label><label className="form-field full">Update<textarea required minLength={8} value={message} onChange={event => setMessage(event.target.value)} placeholder="Share a case development, request information, or coordinate a response."/></label><div className="form-field full"><span>Share with institutions</span><div className="flex flex-wrap gap-x-5 gap-y-3 mt-2">{institutions.filter(item => item.name !== activeInstitution).map(item => <label className="flex items-center gap-2 text-[11px]" key={item.name}><Checkbox checked={sharedWith.includes(item.name)} onCheckedChange={checked => setSharedWith(current => checked ? [...new Set([...current, item.name])] : current.filter(name => name !== item.name))}/>{item.name}</label>)}</div></div></div><div className="modal-actions"><Button type="submit" disabled={!message.trim() || !sharedWith.some(name => name !== activeInstitution)}><Send/>Share update locally</Button></div></form>
      </Panel>
      <Panel title="Coordination guidance" subtitle="Keep each update tied to a case and a clear recipient list."><div className="panel-body space-y-3 text-[11px] leading-6 text-muted-foreground"><p>Choose a posting institution, select the case, and share with one or more participating institutions.</p><p>Recipients can switch the demo view to their institution and respond to updates shared with them. The originating institution can then see the response.</p><p>Hold request status and recovery totals remain in the Recovery & Resolution Tracking workspace.</p></div></Panel>
    </div>
    <Panel className="mt-5" title="Shared case updates" subtitle="Institution-scoped simulated message timeline." action={<Badge tone="muted">{visible.length} visible</Badge>}>
      <div className="panel-body">{visible.length ? visible.map(update => {
        const parent = update.replyTo ? state.collaborationUpdates.find(item => item.id === update.replyTo) : undefined;
        const canRespond = update.institution !== activeInstitution && !update.replyTo;
        return <article className="activity-item items-start" key={update.id}><span className="activity-symbol tone-cyan"><MessageSquareText/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Link to="/cases/$caseId" params={{ caseId: update.caseId }} className="mono tone-cyan">{update.caseId}</Link><Badge>{update.kind}</Badge><Badge tone="muted">{update.institution}</Badge></div><p className="mt-2 text-[11px] leading-6">{update.message}</p><small>{update.author} · {new Date(update.createdAt).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC · Shared with {update.sharedWith.join(', ') || 'no other institution'}</small>{parent && <p className="mt-2 text-[9px] text-muted-foreground">Response to {parent.id} from {parent.institution}</p>}</div>{canRespond && <Button variant="outline" size="sm" onClick={() => { setReplyingTo(update); setReplyText(''); }}><Reply/>Respond</Button>}</article>;
      }) : <Empty text="No collaboration updates are visible for this institution and case filter."/>}</div>
    </Panel>
    <Modal open={Boolean(replyingTo)} onOpenChange={open => { if (!open) setReplyingTo(null); }} title={replyingTo ? `Respond to ${replyingTo.institution}` : 'Respond to update'} description="Your response will be visible to the originating institution in this local demo.">
      {replyingTo && <form onSubmit={postResponse}><div className="panel-body"><p className="text-[10px] text-muted-foreground mb-3">{replyingTo.caseId} · {replyingTo.kind}</p><p className="text-[11px] leading-6">{replyingTo.message}</p></div><label className="form-field mt-4">Response<textarea required minLength={5} value={replyText} onChange={event => setReplyText(event.target.value)} placeholder="Add a simulated acknowledgement or response."/></label><div className="modal-actions"><Button type="submit"><Send/>Share response locally</Button></div></form>}
    </Modal>
  </>;
}
