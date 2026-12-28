import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { makeInitialState, updateHold, type DemoState, type HoldStatus } from './data';
interface DemoContextValue { state: DemoState; mutate: (fn: (s: DemoState) => DemoState, action: string, resource: string) => void; setHoldStatus: (id: string, status: HoldStatus, notes: string) => void; signedOut: boolean; signOut: () => void; signIn: () => void; }
const DemoContext = createContext<DemoContextValue | null>(null);
const STORAGE_KEY = 'argus-demo-v1';
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(makeInitialState);
  const [ready, setReady] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  useEffect(() => { try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) { const value = JSON.parse(raw) as DemoState; if (Array.isArray(value.cases) && Array.isArray(value.holds) && Array.isArray(value.indicators) && Array.isArray(value.audit) && Array.isArray(value.evidence) && value.settings) { const defaults = makeInitialState(); setState({ ...value, holds: value.holds.map(hold => ({ ...hold, status: (hold.status as string) === 'Pending Approval' ? 'Submitted' : (hold.status as string) === 'Expired' ? 'Rejected' : hold.status })), alerts: Array.isArray(value.alerts) ? value.alerts : defaults.alerts, entityResolutions: Array.isArray(value.entityResolutions) ? value.entityResolutions : defaults.entityResolutions, collaborationUpdates: Array.isArray(value.collaborationUpdates) ? value.collaborationUpdates : defaults.collaborationUpdates, accessPolicies: value.accessPolicies ?? defaults.accessPolicies, indicatorShares: Array.isArray(value.indicatorShares) ? value.indicatorShares : defaults.indicatorShares }); } } } catch { toast.error('Demo storage could not be restored. Showing fresh simulated records.'); } setReady(true); }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { toast.error('Changes are available for this session only.'); } } }, [state, ready]);
  function mutate(fn: (s: DemoState) => DemoState, action: string, resource: string) { setState(prev => { const next = fn(prev); return { ...next, audit: [{ id: `AUD-DEMO-${Date.now()}`, user: prev.settings.name, action, resource, timestamp: new Date().toISOString(), description: `${action} in the simulated demo environment.` }, ...next.audit] }; }); toast.success(`${action} — demo only`); }
  const value: DemoContextValue = { state, mutate, setHoldStatus: (id, status, notes) => { const hold = state.holds.find(item => item.id === id); mutate(s => updateHold(s, id, status, notes), 'Hold status changed', `${hold?.caseId ?? 'case unavailable'} · ${id} · ${status}`); }, signedOut, signOut: () => setSignedOut(true), signIn: () => setSignedOut(false) };
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo() { const value = useContext(DemoContext); if (!value) throw new Error('ARGUS screens require DemoProvider'); return value; }
