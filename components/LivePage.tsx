import React, { useEffect, useState } from 'react';
import { api, subscribeLive } from '../services/api';
import { GlobalLiveState, Finding } from '../types';

const LivePage: React.FC = () => {
  const [live, setLive] = useState<GlobalLiveState | null>(null);
  const [feed, setFeed] = useState<Finding[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getLiveState().then(setLive).catch(() => setError('Unable to load live state'));
    api.getFeed().then(setFeed).catch(() => {});
    const unsub = subscribeLive((state) => {
      setLive(state);
    });
    const poll = setInterval(() => api.getFeed().then(setFeed).catch(() => {}), 5000);
    return () => {
      unsub();
      clearInterval(poll);
    };
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-slate-400">Global Rolling Simulation</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">
              {live?.week || 'Loading…'}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase font-bold text-slate-400">Global Tick</div>
            <div className="text-3xl font-mono font-black text-indigo-600 dark:text-indigo-300">{live?.tick ?? '—'}</div>
            <div className="text-[10px] text-slate-500">Last update {live ? `${Math.round((Date.now() - live.lastUpdate) / 1000)}s ago` : '—'}</div>
          </div>
        </div>
        {error && <div className="text-sm text-red-500">{error}</div>}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Survivors', val: live?.metrics.survivors, color: 'text-emerald-500' },
            { label: 'Casualties', val: live?.metrics.casualties, color: 'text-red-500' },
            { label: 'Divergence', val: live ? live.metrics.divergence.toFixed(3) : '—', color: 'text-purple-500' },
            { label: 'Emergence Score', val: live ? live.metrics.emergenceScore.toFixed(3) : '—', color: 'text-indigo-500' },
          ].map(stat => (
            <div key={stat.label} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="text-[10px] uppercase font-bold text-slate-400">{stat.label}</div>
              <div className={`text-2xl font-black ${stat.color}`}>{stat.val ?? '—'}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-bold uppercase text-slate-400">Live Event Feed</div>
        </div>
        <div className="space-y-2 max-h-[320px] overflow-y-auto">
          {feed.length === 0 && <div className="text-sm text-slate-500">Waiting for findings…</div>}
          {feed.map(item => (
            <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm flex justify-between">
              <div>
                <div className="font-bold text-slate-700 dark:text-slate-200">Score {item.score.toFixed(3)}</div>
                <div className="text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</div>
              </div>
              <div className="text-xs text-right text-slate-500">{item.tags || ''}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LivePage;
