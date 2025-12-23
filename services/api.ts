import { GlobalLiveState, Epoch, Report, RunRecord, Finding, LeaderboardContributor } from '../types';

const base = '';

async function jsonRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(base + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) throw new Error(`Request failed ${res.status}`);
  return res.json();
}

export const api = {
  getLiveState: () => jsonRequest<GlobalLiveState>('/api/global/live'),
  getFeed: () => jsonRequest<any[]>('/api/feed'),
  getEpochs: () => jsonRequest<Epoch[]>('/api/epochs'),
  getEpoch: (id: string) => jsonRequest<any>(`/api/epochs/${id}`),
  getReports: () => jsonRequest<Report[]>('/api/reports'),
  getReport: (id: string) => jsonRequest<Report>(`/api/reports/${id}`),
  createRun: (payload: { config: any; seed?: string; userId?: string; epochId?: string }) =>
    jsonRequest<RunRecord>('/api/runs', { method: 'POST', body: JSON.stringify(payload) }),
  closeRun: (id: string, payload: { status?: string; metrics?: any[] }) =>
    jsonRequest<{ ok: boolean }>(`/api/runs/${id}/close`, { method: 'POST', body: JSON.stringify(payload) }),
  submitFinding: (payload: { runId?: string; epochId?: string; score: number; tags?: string[]; evidence?: any; oracle_verdict?: string; contributorId?: string }) =>
    jsonRequest<Finding>('/api/findings', { method: 'POST', body: JSON.stringify(payload) }),
  getRun: (id: string) => jsonRequest<RunRecord>(`/api/runs/${id}`),
  getLeaderboard: () => jsonRequest<LeaderboardContributor[]>('/api/leaderboard'),
};

export function subscribeLive(onData: (state: GlobalLiveState) => void) {
  const es = new EventSource('/api/stream');
  es.onmessage = (ev) => {
    try {
      const payload = JSON.parse(ev.data);
      if (payload?.type === 'global' && payload.data) onData(payload.data as GlobalLiveState);
    } catch (_) {
      // ignore
    }
  };
  es.onerror = () => {
    es.close();
  };
  return () => es.close();
}
