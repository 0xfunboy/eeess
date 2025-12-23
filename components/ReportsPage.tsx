import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Epoch, Report } from '../types';

const ReportsPage: React.FC = () => {
  const [epochs, setEpochs] = useState<Epoch[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getEpochs().then(setEpochs).catch(() => setError('Unable to load epochs'));
    api.getReports().then(setReports).catch(() => {});
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs uppercase font-bold text-slate-400">Epoch Reports</div>
            <div className="text-xl font-black text-slate-800 dark:text-white">Weekly rollups</div>
          </div>
        </div>
        {error && <div className="text-sm text-red-500">{error}</div>}
        <div className="space-y-3">
          {epochs.map(ep => (
            <div key={ep.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">{ep.week}</div>
                  <div className="text-xs text-slate-500">{new Date(ep.start_ts).toLocaleDateString()} → {new Date(ep.end_ts).toLocaleDateString()}</div>
                </div>
                <div className="text-xs font-bold uppercase text-slate-400">{ep.status}</div>
              </div>
              <div className="text-xs text-slate-500 mt-2">Params: {ep.params_json}</div>
            </div>
          ))}
          {epochs.length === 0 && <div className="text-sm text-slate-500">No epochs yet.</div>}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="text-xs uppercase font-bold text-slate-400 mb-3">Reports</div>
        <div className="space-y-3">
          {reports.map(rep => (
            <div key={rep.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="flex justify-between items-center">
                <div className="font-bold text-slate-800 dark:text-slate-100">Epoch {rep.epoch_id}</div>
                <div className="text-xs text-slate-500">{new Date(rep.created_at).toLocaleString()}</div>
              </div>
              <pre className="mt-2 text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{rep.content_md}</pre>
            </div>
          ))}
          {reports.length === 0 && <div className="text-sm text-slate-500">No reports yet.</div>}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
