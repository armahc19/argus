import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Banknote, ShieldCheck, CircleDollarSign, FolderOpen, Clock3, Timer, ArrowUpRight, Plus, Check, ChevronRight } from 'lucide-react';
import { useDemo } from './store';
import { currency, operationalMetrics } from './data';
import { Badge, Kpi, PageHeading, Panel, Pick, timeLabel } from './ui';
import { FundsChart } from './charts';

/** Pilot workflow audit actions shown on the Command Center. */
const PILOT_AUDIT_ACTIONS = new Set([
  'Case created',
  'Hold request drafted',
  'Hold request status changed',
  'Transaction path inspected',
  'Case status updated',
  'Case closed',
  'Case escalated',
]);

const PILOT_ACTIVITY_ICONS = {
  'Case created': Plus,
  'Hold request drafted': ShieldCheck,
  'Hold request status changed': Check,
  'Transaction path inspected': ShieldCheck,
  'Case status updated': Check,
  'Case closed': Check,
  'Case escalated': Clock3,
} as const;

export function CommandCenter() {
  const { state } = useDemo();
  const [range, setRange] = useState('6 months');
  const metrics = operationalMetrics(state);
  const activeCases = state.cases.filter(c => c.status !== 'Resolved');
  const pilotActivity = useMemo(
    () => state.audit.filter(a => PILOT_AUDIT_ACTIONS.has(a.action)).slice(0, 6),
    [state.audit],
  );

  return (
    <>
      <PageHeading
        eyebrow="Pilot operations"
        title="Command Center"
        subtitle="Report → case → hold → recovery for the MoMo scam pilot workflow."
        actions={
          <Pick
            value={range}
            onChange={setRange}
            options={['6 months', '90 days', '30 days']}
            label="Dashboard date range"
          />
        }
      />
      <div className="flex justify-between items-center mb-4">
        <div className="system-status">
          <span className="status-light" />
          Pilot snapshot <span className="text-muted-foreground">· simulated data</span>
        </div>
        <span className="text-[9px] text-muted-foreground">
          ARGUS demo · citizen report through recovery
        </span>
      </div>

      <div className="kpi-grid">
        <Kpi label="Total reported fraud" value={metrics.reported.toLocaleString()} prefix="GHS" icon={<Banknote />} tone="blue" note="fictional reported losses" />
        <Kpi label="Funds currently held" value={metrics.held.toLocaleString()} prefix="GHS" icon={<ShieldCheck />} tone="amber" note="simulated holds" />
        <Kpi label="Funds recovered" value={metrics.recovered.toLocaleString()} prefix="GHS" icon={<CircleDollarSign />} tone="cyan" note="pilot recovery totals" />
        <Kpi label="Active fraud cases" value={String(metrics.active)} icon={<FolderOpen />} tone="blue" note="open investigations" />
        <Kpi label="Pending hold requests" value={String(metrics.pending)} icon={<Clock3 />} tone="amber" note="awaiting institution response" />
        <Kpi label="Avg. time to first hold" value={`${metrics.firstHold} min`} icon={<Timer />} tone="cyan" note="pilot SLA indicator" />
      </div>

      <div className="dashboard-top">
        <Panel
          title="Fund recovery overview"
          subtitle="Reported, held, and recovered funds over time"
          action={<span className="text-[9px] mono text-muted-foreground">GHS</span>}
          footer={
            <>
              <div className="chart-legend">
                <span>
                  <span className="legend-dot bg-blue" />
                  Reported
                </span>
                <span>
                  <span className="legend-dot bg-amber" />
                  Held
                </span>
                <span>
                  <span className="legend-dot bg-cyan" />
                  Recovered
                </span>
              </div>
              <span>Fictional aggregate data</span>
            </>
          }
        >
          <div className="panel-body">
            <FundsChart range={range} />
          </div>
        </Panel>
      </div>

      {/*
        Pilot scope: hidden on Command Center (available in dedicated modules if re-enabled)
        - Priority alerts (static demo list)
        - Cases by institution / national league table
        - Recovery rate trend, fraud type distribution, hold response charts
        - Compact transaction network graph (use Fund Tracing)
      */}

      <div className="dashboard-bottom">
        <Panel
          title="Recent pilot activity"
          subtitle="Reporting, tracing, holds, and recovery updates"
          action={
            <Link to="/audit" className="text-[9px] text-muted-foreground flex items-center gap-1">
              Audit log
              <ArrowUpRight className="size-3" />
            </Link>
          }
        >
          <div className="panel-body">
            {pilotActivity.length ? (
              pilotActivity.map((a, i) => {
                const Icon = PILOT_ACTIVITY_ICONS[a.action as keyof typeof PILOT_ACTIVITY_ICONS] ?? Plus;
                return (
                  <div className="activity-item" key={a.id}>
                    <div className={`activity-symbol tone-${['blue', 'cyan', 'amber', 'green', 'cyan', 'blue'][i % 6]}`}>
                      <Icon />
                    </div>
                    <div>
                      <p>{a.action}</p>
                      <small>
                        <span className="mono">{a.resource}</span> · {a.user}
                      </small>
                    </div>
                    <span className="activity-time">{timeLabel(a.timestamp)} UTC</span>
                  </div>
                );
              })
            ) : (
              <p className="text-[11px] text-muted-foreground">No pilot workflow events recorded yet in this demo session.</p>
            )}
          </div>
        </Panel>
      </div>

      <Panel
        title="Active cases"
        subtitle="Open investigations in the pilot register"
        action={
          <Link to="/cases" className="text-[10px] tone-cyan flex items-center gap-1">
            All fraud cases
            <ChevronRight className="size-3" />
          </Link>
        }
      >
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {['Case ID', 'Fraud category', 'Reported amount', 'Institution', 'Status', 'Priority', 'Investigator', ''].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeCases.slice(0, 5).map(c => (
                <tr key={c.id}>
                  <td className="mono">
                    <Link to="/cases/$caseId" params={{ caseId: c.id }}>
                      {c.id}
                    </Link>
                  </td>
                  <td>{c.category}</td>
                  <td className="mono">{currency(c.amount)}</td>
                  <td>{c.institution}</td>
                  <td>
                    <Badge>{c.status}</Badge>
                  </td>
                  <td>
                    <Badge>{c.priority}</Badge>
                  </td>
                  <td className="text-muted-foreground">{c.investigator}</td>
                  <td>
                    <Link to="/cases/$caseId" params={{ caseId: c.id }} title="Open case" aria-label="Open case">
                      <ArrowUpRight className="size-3 text-muted-foreground" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}