import React, { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, subscribeLive } from '../services/api';
import { GlobalLiveState, Finding, Report } from '../types';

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
    return Array.from({ length: total }, (_, i) => i < survivors);
  }, [live]);

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6 transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-6 pb-4 border-b border-slate-50 dark:border-slate-800">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Global Live Experiment
              <span className="text-[10px] px-2 py-0.5 rounded-full uppercase bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">Rolling Epochs</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Current epoch: {live?.week || 'Loading…'} — auto-rotates weekly with slight param drift.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right px-4 border-r border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Global Ticks</div>
              <div className="text-2xl font-mono font-bold text-slate-800 dark:text-slate-100">{live?.tick ?? '—'}</div>
              <div className="text-[10px] text-slate-500">Last update {live ? `${Math.round((Date.now() - live.lastUpdate) / 1000)}s ago` : '—'}</div>
            </div>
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

        <div className="bg-slate-900 dark:bg-black rounded-2xl p-6 shadow-xl relative overflow-hidden transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Population Vitality Map</h3>
            <div className="text-[10px] text-slate-500 font-mono">Alpha Human Child / Canine Puppy / Artificial Neural Network</div>
          </div>
          <div className="grid grid-cols-12 md:grid-cols-24 gap-1.5 min-h-[120px]">
            {survivorGrid.map((alive, idx) => (
              <div
                key={idx}
                className={`h-4 rounded-sm transition-all duration-300 ${alive ? 'bg-emerald-500' : 'bg-slate-700'}`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { type: 'Human Child', color: 'text-indigo-600 dark:text-indigo-400' },
            { type: 'Canine Puppy', color: 'text-emerald-600 dark:text-emerald-400' },
            { type: 'Artificial Neural Network', color: 'text-amber-600 dark:text-amber-400' }
          ].map(agent => (
            <div key={agent.type} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col relative overflow-hidden transition-colors">
              <div className="absolute top-0 right-0 px-3 py-1 bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-tighter rounded-bl-lg">Alpha Leader</div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className={`font-bold text-lg ${agent.color}`}>{agent.type}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                      Live
                    </span>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  Epoch {live?.week || '—'}
                </div>
              </div>
              <div className="space-y-4 mb-6">
                {[
                  { l: 'Curiosity Choice', v: live ? live.metrics.entropy : 0.2, c: '#a855f7' },
                  { l: 'Entropy Tolerance', v: live ? live.metrics.entropy : 0.2, c: '#f59e0b' }
                ].map(bar => (
                  <div key={bar.l}>
                    <div className="flex justify-between text-[10px] font-bold mb-1 uppercase tracking-tight text-slate-400 dark:text-slate-500"><span>{bar.l}</span><span>{Math.round(bar.v * 100)}%</span></div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden transition-colors"><div className="h-full transition-all duration-300" style={{ width: `${Math.min(100, bar.v * 100)}%`, backgroundColor: bar.c }}></div></div>
                  </div>
                ))}
              </div>
              <div className="mt-auto h-16 flex items-end gap-1">
                {(live ? [live.metrics.divergence, live.metrics.entropy, live.metrics.emergenceScore] : [0.1, 0.2, 0.1]).map((val, idx) => (
                  <div key={idx} className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-t-sm relative overflow-hidden transition-colors">
                    <div className="absolute bottom-0 left-0 w-full bg-indigo-200 dark:bg-indigo-500/40 transition-all duration-500" style={{ height: `${Math.abs(val) * 80}%` }}></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6">Evolutionary Drift Analysis</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricsHistory}>
                  <defs><linearGradient id="colorSpreadLive" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ec4899" stopOpacity={0.2}/><stop offset="95%" stopColor="#ec4899" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="t" hide />
                  <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36}/>
                  <Area type="monotone" name="Divergence" dataKey="divergence" stroke="#8b5cf6" strokeWidth={3} fill="none" />
                  <Area type="monotone" name="Entropy" dataKey="entropy" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSpreadLive)" />
                  <Area type="monotone" name="Emergence" dataKey="emergence" stroke="#10b981" strokeWidth={2} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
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
        </div>

        <div className="space-y-6">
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
      </div>
    </div>
  );
};

export default LivePage;
