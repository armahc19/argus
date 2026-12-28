import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Activity, ArrowDownLeft, ArrowUpRight, Filter, Network, Radio, ShieldAlert, Zap } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge, Empty, Kpi, Notice, PageHeading, Panel, Pick, SearchField, dateLabel, timeLabel } from './ui';
import { analyzeTransactions, currency, entities, institutions, transactions } from './data';

export function TransactionIntelligence() {
  const [approval, setApproval] = useState('All approval states');
  const [institution, setInstitution] = useState('All institutions');
  const [query, setQuery] = useState('');
  const [minimum, setMinimum] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const filtered = useMemo(() => transactions.filter(transaction =>
    (approval === 'All approval states' || transaction.approvalStatus === approval) &&
    (institution === 'All institutions' || transaction.institution === institution) &&
    (!minimum || transaction.amount >= Number(minimum)) &&
    (!from || transaction.timestamp.slice(0, 10) >= from) &&
    (!to || transaction.timestamp.slice(0, 10) <= to) &&
    (!query || `${transaction.id} ${transaction.caseId} ${transaction.sender} ${transaction.recipient} ${transaction.institution} ${entities.find(entity => entity.id === transaction.sender)?.identifier ?? ''} ${entities.find(entity => entity.id === transaction.recipient)?.identifier ?? ''}`.toLowerCase().includes(query.toLowerCase()))
  ), [approval, institution, minimum, from, to, query]);
  const analysis = useMemo(() => analyzeTransactions(filtered), [filtered]);
  const flagged = filtered.filter(transaction => transaction.approvalStatus === 'Flagged for review').length;
  const approved = filtered.filter(transaction => transaction.approvalStatus === 'Approved').length;
  const highRiskEntities = new Set(analysis.relationships.flatMap(relationship => [relationship.sender, relationship.recipient])).size;

  return <>
    <PageHeading eyebrow="Transaction monitoring" title="Transaction Intelligence" subtitle="Analyse approved transaction signals, transfer velocity, recurring patterns, and suspicious relationships." />
    <div className="kpi-grid grid-cols-2 lg:grid-cols-4">
      <Kpi label="Approved transactions" value={String(approved)} icon={<Activity/>} note="in current filtered view" />
      <Kpi label="Flagged for review" value={String(flagged)} icon={<ShieldAlert/>} tone="amber" note="simulated review signals" />
      <Kpi label="Velocity windows" value={String(analysis.velocity.length)} icon={<Zap/>} tone="blue" note="2+ transfers in 15 minutes" />
      <Kpi label="Entities in flagged links" value={String(highRiskEntities)} icon={<Network/>} tone="red" note="analytical leads only" />
    </div>
    <div className="my-5"><Notice>Approval labels, velocity windows, risk scores, and transaction relationships are fictional demo analysis. A flagged pattern is a review lead, not proof of fraud, identity, or account ownership.</Notice></div>

    <Panel title="Transaction signal explorer" subtitle="Filter the transaction set, then inspect derived signals and related case records." action={<Badge tone="muted">{filtered.length} transfers</Badge>}>
      <div className="table-filters"><SearchField value={query} onChange={setQuery} placeholder="Transaction, case, wallet or account..."/><Pick value={approval} onChange={setApproval} options={['Approved', 'Flagged for review', 'All approval states']} label="Transaction approval state"/><Pick value={institution} onChange={setInstitution} options={['All institutions', ...institutions.map(item => item.name)]} label="Transaction institution"/><Input type="number" min="0" placeholder="Min. GHS" aria-label="Minimum transaction amount" className="max-w-[115px]" value={minimum} onChange={event => setMinimum(event.target.value)}/></div>
      <div className="table-filters"><label className="form-field">From<Input type="date" aria-label="Transaction start date" value={from} onChange={event => setFrom(event.target.value)}/></label><label className="form-field">To<Input type="date" aria-label="Transaction end date" value={to} onChange={event => setTo(event.target.value)}/></label><div className="ml-auto flex items-end gap-2 text-[10px] text-muted-foreground"><Filter className="size-3"/>Signals recompute from filtered transfers</div></div>
      <div className="table-wrap"><table className="data-table"><thead><tr>{['Transaction','Timestamp (UTC)','Sender','Recipient','Amount','Institution','Approval signal','Case'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{filtered.slice(0, 100).map(transaction => <tr key={transaction.id}>
        <td className="mono tone-cyan">{transaction.id}</td><td>{dateLabel(transaction.timestamp)} · {timeLabel(transaction.timestamp)}</td><td className="mono">{entities.find(entity => entity.id === transaction.sender)?.identifier ?? transaction.sender}</td><td className="mono">{entities.find(entity => entity.id === transaction.recipient)?.identifier ?? transaction.recipient}</td><td className="mono">{currency(transaction.amount)}</td><td>{transaction.institution}</td><td><Badge tone={transaction.approvalStatus === 'Approved' ? 'green' : 'amber'}>{transaction.approvalStatus}</Badge></td><td><Link to="/cases/$caseId" params={{ caseId: transaction.caseId }} className="mono tone-cyan">{transaction.caseId}<ArrowUpRight className="inline size-3 ml-1"/></Link></td>
      </tr>)}</tbody></table></div>
      {!filtered.length && <Empty text="No transactions match these filters."/>}
      {filtered.length > 100 && <div className="panel-footer">Showing the first 100 of {filtered.length} matching transfers.</div>}
    </Panel>

    <div className="dashboard-top mt-5">
      <Panel title={<><Zap/>Velocity signals</>} subtitle="Repeated transfers from a sender within the same 15-minute window." action={<Badge tone="muted">{analysis.velocity.length} windows</Badge>}>
        {analysis.velocity.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Sender</th><th>Window start (UTC)</th><th>Transfers</th><th>Total value</th><th>Institutions</th></tr></thead><tbody>{analysis.velocity.slice(0, 8).map(signal => <tr key={`${signal.sender}-${signal.windowStart}`}><td className="mono">{signal.sender}</td><td>{dateLabel(signal.windowStart)} · {timeLabel(signal.windowStart)}</td><td><Badge tone="amber">{signal.count}</Badge></td><td className="mono">{currency(signal.total)}</td><td>{signal.institutions.join(', ')}</td></tr>)}</tbody></table></div> : <Empty text="No repeated sender activity in the selected window."/>}
      </Panel>
      <Panel title={<><Network/>Transaction patterns</>} subtitle="Repeated outbound and inbound activity across the selected transfers." action={<Badge tone="muted">{analysis.patterns.length} patterns</Badge>}>
        {analysis.patterns.length ? <div className="panel-body">{analysis.patterns.slice(0, 8).map(signal => <div className="activity-item" key={`${signal.direction}-${signal.entityId}`}><span className={`activity-symbol ${signal.direction === 'Fan-in' ? 'tone-amber' : 'tone-blue'}`}>{signal.direction === 'Fan-in' ? <ArrowDownLeft/> : <ArrowUpRight/>}</span><div className="min-w-0 flex-1"><p><span className="mono">{signal.entityId}</span> · {signal.direction} <Badge>{signal.count} transfers</Badge></p><small>{currency(signal.total)} total · recurring endpoint pattern</small></div><Badge tone="muted">Review</Badge></div>)}</div> : <Empty text="No repeated endpoint patterns in the selected transfers."/>}
      </Panel>
    </div>

    <Panel className="mt-5" title={<><Radio/>Suspicious relationship signals</>} subtitle="Repeated transaction paths involving entities with higher fictional analytical risk scores." action={<Badge tone="amber">{analysis.relationships.length} leads</Badge>}>
      {analysis.relationships.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>From → To</th><th>Transfers</th><th>Total value</th><th>Linked cases</th><th>Highest entity signal</th><th>Basis</th></tr></thead><tbody>{analysis.relationships.slice(0, 12).map(signal => <tr key={`${signal.sender}-${signal.recipient}`}><td className="mono">{signal.sender} → {signal.recipient}</td><td>{signal.count}</td><td className="mono">{currency(signal.total)}</td><td>{signal.cases.length}</td><td><Badge tone="amber">{signal.maxRisk}/100 · signal</Badge></td><td className="text-muted-foreground">Repeated path with higher-risk mock entity</td></tr>)}</tbody></table></div> : <Empty text="No repeated higher-risk transaction paths in the selected transfers."/>}
    </Panel>
  </>;
}
