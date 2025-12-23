import React, { useEffect, useMemo, useState } from 'react';
import { api, subscribeLive } from '../services/api';
import { GlobalLiveState, Finding, Report } from '../types';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type MetricSample = { t: number; divergence: number; entropy: number; emergence: number };

const LivePage: React.FC = () => {
  const [live, setLive] = useState<GlobalLiveState | null>(null);
  const [feed, setFeed] = useState<Finding[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [metricsHistory, setMetricsHistory] = useState<MetricSample[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getLiveState().then(setLive).catch(() => setError('Unable to load live state'));
    api.getFeed().then(setFeed).catch(() => {});
    api.getReports().then(setReports).catch(() => {});

    const unsub = subscribeLive((state) => {
      setLive(state);
      setMetricsHistory((prev) => [...prev, {
        t: state.tick,
        divergence: state.metrics.divergence,
        entropy: state.metrics.entropy,
        emergence: state.metrics.emergenceScore
      }].slice(-300));
    });
    const poll = setInterval(() => {
      api.getFeed().then(setFeed).catch(() => {});
      api.getReports().then(setReports).catch(() => {});
    }, 7000);
    return () => {
      unsub();
      clearInterval(poll);
    };
  }, []);

  const survivorGrid = useMemo(() => {
    const total = 72;
    const survivors = Math.min(total, Math.max(0, live?.metrics.survivors ?? total));
    const cells = [];
    for (let i = 0; i < total; i++) {
      const alive = i < survivors;
      cells.push(alive);
    }
    return cells;
  }, [live]);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="text-xs uppercase font-bold text-slate-400">Global Rolling Simulation</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">
              {live?.week || 'Loading…'}
            </div>
            <div className="text-xs text-slate-500 mt-1">Epoch auto-rotates weekly; parameters drift slightly each epoch.</div>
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

        <div className="bg-slate-900 dark:bg-black rounded-xl p-4 shadow-inner">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <div>Population Vitality Grid</div>
            <div className="text-indigo-300">Alpha Leaders (conceptual): Human / Animal / ANN</div>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {survivorGrid.map((alive, idx) => (
              <div key={idx} className={`h-3 rounded-sm ${alive ? 'bg-emerald-500' : 'bg-slate-700'} transition-all duration-200`} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Human', 'Animal', 'ANN'].map(label => (
            <div key={label} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-slate-800 dark:text-slate-100">Alpha {label}</div>
                <div className="text-[10px] uppercase text-slate-400">Live</div>
              </div>
              <div className="space-y-2 text-xs text-slate-500">
                <div>Entropy tolerance: {live ? (live.metrics.entropy * 100).toFixed(1) + '%' : '—'}</div>
                <div>Divergence: {live ? (live.metrics.divergence * 100).toFixed(1) + '%' : '—'}</div>
                <div>Status: {live ? 'Evolving' : '—'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex justify-between items-center mb-4">
          <div className="text-xs font-bold uppercase text-slate-400">Epoch Trend</div>
          <div className="text-xs text-slate-500">Params drift each epoch; no manual sliders here.</div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={metricsHistory}>
              <defs>
                <linearGradient id="entropyFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="t" hide />
              <YAxis stroke="#94a3b8" fontSize={10} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="divergence" name="Divergence" stroke="#a855f7" fill="none" strokeWidth={2}/>
              <Area type="monotone" dataKey="entropy" name="Entropy" stroke="#6366f1" fill="url(#entropyFill)" strokeWidth={2}/>
              <Area type="monotone" dataKey="emergence" name="Emergence Score" stroke="#10b981" fill="none" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-bold uppercase text-slate-400">Epoch Reports</div>
        </div>
        <div className="space-y-3">
          {reports.map(rep => (
            <div key={rep.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="flex justify-between items-center">
                <div className="font-bold text-slate-800 dark:text-slate-100">Epoch {rep.epoch_id}</div>
                <div className="text-xs text-slate-500">{new Date(rep.created_at).toLocaleString()}</div>
              </div>
              <div className="mt-2 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">{rep.content_md}</div>
            </div>
          ))}
          {reports.length === 0 && <div className="text-sm text-slate-500">No reports yet.</div>}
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
