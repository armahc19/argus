import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import { Wallet, Building2, Smartphone, ArrowUpRight, Route, CircleDot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { entities, transactionsForCase, currency, type Entity, type FraudCase, type Transaction } from './data';
import { Badge, Notice, timeLabel, dateLabel } from './ui';
import { useDemo } from './store';

type EntityNodeType = Node<{ entity: Entity; highlighted: boolean }, 'entity'>;
type IncidentNodeType = Node<{ incident: FraudCase }, 'incident'>;

function EntityNode({ data, selected }: NodeProps<EntityNodeType>) {
  const e = data.entity;
  const Icon =
    e.type === 'Bank account'
      ? Building2
      : e.type === 'Device' || e.type === 'Phone'
        ? Smartphone
        : e.type === 'Cash-out point'
          ? ArrowUpRight
          : Wallet;
  return (
    <div
      className={`graph-node ${selected || data.highlighted ? 'selected' : ''} ${e.type === 'Victim wallet' ? 'victim' : ''} ${e.risk > 70 ? 'suspicious' : ''}`}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-2">
        <Icon className={`size-3 ${e.type === 'Victim wallet' ? 'tone-blue' : e.risk > 70 ? 'tone-amber' : 'tone-cyan'}`} />
        <span className="node-type">{e.type}</span>
      </div>
      <div className="node-id">{e.identifier}</div>
      <div className="node-meta">
        <span>{e.institution}</span>
        <span>{e.id}</span>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

function IncidentNode({ data, selected }: NodeProps<IncidentNodeType>) {
  const incident = data.incident;
  return (
    <div className={`graph-node incident-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-2">
        <CircleDot className="size-3 tone-amber" />
        <span className="node-type">Fraud incident</span>
      </div>
      <div className="node-id">{incident.id}</div>
      <div className="node-meta">
        <span>{incident.category}</span>
        <span>{incident.priority}</span>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = { entity: EntityNode, incident: IncidentNode };

function entityPathLabel(entity: Entity) {
  if (entity.type === 'Victim wallet') return 'Victim wallet';
  if (entity.type === 'Bank account') return 'Bank account';
  if (entity.type === 'Cash-out point') return 'Cash-out point';
  return `${entity.institution} wallet`;
}

/** Case-scoped fund trace graph (pilot). Network expansion and sector filters removed. */
export function TransactionGraph({ caseId = 'ARG-2026-0128' }: { caseId?: string }) {
  const { mutate, state } = useDemo();
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(entities[1] ?? null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<FraudCase | null>(null);
  const [highlight, setHighlight] = useState(false);

  const incident = state.cases.find(item => item.id === caseId);
  const graphTx = useMemo(() => transactionsForCase(caseId, incident?.amount), [caseId, incident?.amount]);
  const graphEntities = useMemo(() => {
    const ids = new Set(graphTx.flatMap(t => [t.sender, t.recipient]));
    return entities.filter(e => ids.has(e.id));
  }, [graphTx]);

  const nodes: (EntityNodeType | IncidentNodeType)[] = [
    ...(incident
      ? [
          {
            id: `incident-${incident.id}`,
            type: 'incident' as const,
            position: { x: 20, y: 125 },
            data: { incident },
          },
        ]
      : []),
    ...graphEntities.map((entity, i) => ({
      id: entity.id,
      type: 'entity' as const,
      position: { x: (i % 4) * 235 + 330, y: (i % 2) * 90 + 70 },
      data: { entity, highlighted: highlight },
    })),
  ];

  const edges: Edge[] = graphTx.map((t, i) => ({
    id: t.id,
    source: t.sender,
    target: t.recipient,
    label: currency(t.amount),
    type: 'smoothstep',
    markerEnd: { type: MarkerType.ArrowClosed, color: highlight ? 'var(--cyan)' : 'var(--blue)' },
    style: { stroke: highlight ? 'var(--cyan)' : 'var(--blue)', strokeWidth: highlight ? 2 : 1.2 },
    labelStyle: { fill: 'var(--muted-foreground)' },
    labelBgStyle: { fill: 'var(--sidebar)' },
    animated: false,
    zIndex: i,
  }));

  if (incident) {
    for (const entity of graphEntities) {
      edges.push({
        id: `incident-link-${incident.id}-${entity.id}`,
        source: `incident-${incident.id}`,
        target: entity.id,
        label: 'Reported in incident',
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--amber)' },
        style: { stroke: 'var(--amber)', strokeWidth: 1.5, strokeDasharray: '5 4' },
        labelStyle: { fill: 'var(--muted-foreground)' },
        labelBgStyle: { fill: 'var(--sidebar)' },
      });
    }
  }

  const total = graphTx.reduce((sum, t) => sum + t.amount, 0);
  const destinations = new Set(
    graphTx.map(t => t.recipient).filter(id => !graphTx.some(t => t.sender === id)),
  );
  const remaining = graphEntities.filter(e => destinations.has(e.id)).reduce((sum, e) => sum + e.balance, 0);

  const pathOrder = useMemo(() => {
    const victim = graphEntities.find(e => e.type === 'Victim wallet') ?? graphEntities[0];
    const ordered: Entity[] = victim ? [victim] : [];
    const seen = new Set(ordered.map(e => e.id));
    for (const tx of [...graphTx].sort((a, b) => a.timestamp.localeCompare(b.timestamp))) {
      if (seen.has(tx.recipient)) continue;
      const next = graphEntities.find(e => e.id === tx.recipient);
      if (next) {
        ordered.push(next);
        seen.add(next.id);
      }
    }
    return ordered.length ? ordered : graphEntities;
  }, [graphEntities, graphTx]);

  return (
    <div className="panel">
      <div className="panel-footer border-b border-border">
        <div className="chart-legend">
          <span>
            <span className="legend-dot bg-blue" />
            Transfer path
          </span>
          <span>
            <span className="legend-dot bg-cyan" />
            Wallet / account
          </span>
          <span>
            <span className="legend-dot bg-amber" />
            Case link
          </span>
        </div>
        <Button
          variant={highlight ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => {
            setHighlight(v => !v);
            mutate(s => s, 'Transaction path inspected', caseId);
          }}
        >
          <Route />
          Highlight path
        </Button>
      </div>

      <div className="graph-workspace">
        <div className="graph-canvas">
          <ReactFlow
            key={`${caseId}-${highlight}`}
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.25}
            maxZoom={2}
            nodesDraggable
            nodesConnectable={false}
            onNodeClick={(_, node) => {
              setSelectedIncident(
                node.type === 'incident' ? (node.data as { incident: FraudCase }).incident : null,
              );
              setSelectedEntity(entities.find(e => e.id === node.id) ?? null);
              setSelectedTransaction(null);
            }}
            onEdgeClick={(_, edge) => {
              setSelectedIncident(null);
              setSelectedTransaction(graphTx.find(t => t.id === edge.id) ?? null);
            }}
          >
            <Background gap={22} size={1} color="var(--border)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>

        <aside className="graph-inspector">
          {selectedTransaction ? (
            <>
              <div className="eyebrow">Transaction inspector</div>
              <h3 className="mono text-[12px] mb-4">{selectedTransaction.id}</h3>
              <Badge>{selectedTransaction.status}</Badge>
              <dl className="detail-list grid-cols-1 px-0">
                <div>
                  <dt>Transfer amount</dt>
                  <dd className="tone-cyan">{currency(selectedTransaction.amount)}</dd>
                </div>
                <div>
                  <dt>Sender → recipient</dt>
                  <dd className="mono text-[10px]">
                    {selectedTransaction.sender} → {selectedTransaction.recipient}
                  </dd>
                </div>
                <div>
                  <dt>Institution</dt>
                  <dd>{selectedTransaction.institution}</dd>
                </div>
                <div>
                  <dt>Timestamp</dt>
                  <dd>
                    {dateLabel(selectedTransaction.timestamp)} · {timeLabel(selectedTransaction.timestamp)} UTC
                  </dd>
                </div>
                <div>
                  <dt>Related case</dt>
                  <dd className="mono">{selectedTransaction.caseId}</dd>
                </div>
              </dl>
            </>
          ) : selectedIncident ? (
            <>
              <div className="eyebrow">Fraud incident</div>
              <h3 className="mono text-[12px] mb-3">{selectedIncident.id}</h3>
              <div className="flex gap-2">
                <Badge>{selectedIncident.status}</Badge>
                <Badge>{selectedIncident.priority}</Badge>
              </div>
              <dl className="detail-list grid-cols-1 px-0">
                <div>
                  <dt>Incident type</dt>
                  <dd>{selectedIncident.category}</dd>
                </div>
                <div>
                  <dt>Reported amount</dt>
                  <dd>{currency(selectedIncident.amount)}</dd>
                </div>
                <div>
                  <dt>Reporting institution</dt>
                  <dd>{selectedIncident.institution}</dd>
                </div>
              </dl>
              <Button asChild variant="outline" className="w-full">
                <Link to="/cases/$caseId" params={{ caseId: selectedIncident.id }}>
                  Open case workspace
                </Link>
              </Button>
            </>
          ) : selectedEntity ? (
            <>
              <div className="eyebrow">Entity inspector</div>
              <div className="flex items-center justify-between mb-4">
                <Wallet className="size-5 tone-cyan" />
                <Badge tone={selectedEntity.risk > 70 ? 'amber' : 'blue'}>{selectedEntity.type}</Badge>
              </div>
              <h3 className="mono text-[13px]">{selectedEntity.identifier}</h3>
              <dl className="detail-list grid-cols-1 px-0">
                <div>
                  <dt>Institution</dt>
                  <dd>{selectedEntity.institution}</dd>
                </div>
                <div>
                  <dt>Known simulated balance</dt>
                  <dd className="tone-cyan">{currency(selectedEntity.balance)}</dd>
                </div>
                <div>
                  <dt>Analytical risk score</dt>
                  <dd>
                    <span className={selectedEntity.risk > 70 ? 'tone-amber' : 'tone-muted'}>
                      {selectedEntity.risk} / 100
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Linked case references</dt>
                  <dd className="mono text-[10px]">{Array.from(new Set(selectedEntity.caseIds)).join(', ')}</dd>
                </div>
              </dl>
              <Notice>Fictional analytical signal. Connections do not establish ownership or prove wrongdoing.</Notice>
            </>
          ) : (
            <p className="text-muted-foreground">Select a transfer or wallet on the graph to inspect details.</p>
          )}
        </aside>
      </div>

      <div className="graph-summary">
        <div>
          <small>
            TRANSACTION PATH · {graphTx.length} transfer{graphTx.length === 1 ? '' : 's'}
          </small>
          <p className="text-[10px] leading-5">
            {pathOrder.length
              ? pathOrder.map(entityPathLabel).join(' → ')
              : 'No transfers linked to this case in the demo.'}
          </p>
        </div>
        <div>
          <small>Total traced</small>
          <strong>{currency(total)}</strong>
        </div>
        <div>
          <small>At known destinations</small>
          <strong className="tone-cyan">{currency(remaining)}</strong>
        </div>
        <div>
          <small>Unreconciled</small>
          <strong className="tone-amber">{currency(Math.max(0, total - remaining))}</strong>
        </div>
      </div>
    </div>
  );
}
