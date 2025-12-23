import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import {
  getLiveState,
  addSseClient,
  listEpochs,
  getEpoch,
  createRun,
  getRun,
  closeRun,
  submitFinding,
  getLeaderboard,
  getReports,
  getLiveFeed
} from './worker.js';

initDb();

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  addSseClient(res);
});

app.get('/api/global/live', (req, res) => {
  res.json(getLiveState());
});

app.get('/api/epochs', (req, res) => {
  res.json(listEpochs());
});

app.get('/api/epochs/:id', (req, res) => {
  const epoch = getEpoch(req.params.id);
  if (!epoch) return res.status(404).json({ error: 'epoch not found' });
  res.json(epoch);
});

app.get('/api/reports', (req, res) => {
  res.json(getReports());
});

app.get('/api/reports/:id', (req, res) => {
  const report = getReports().find(r => r.id === req.params.id || r.epoch_id === req.params.id);
  if (!report) return res.status(404).json({ error: 'report not found' });
  res.json(report);
});

app.get('/api/feed', (req, res) => {
  res.json(getLiveFeed());
});

app.post('/api/runs', (req, res) => {
  const { config, seed, userId, epochId } = req.body || {};
  if (!config) return res.status(400).json({ error: 'config required' });
  const run = createRun({ config, seed, userId, epochId });
  res.status(201).json(run);
});

app.get('/api/runs/:id', (req, res) => {
  const run = getRun(req.params.id);
  if (!run) return res.status(404).json({ error: 'run not found' });
  res.json(run);
});

app.post('/api/runs/:id/close', (req, res) => {
  const { status, metrics } = req.body || {};
  closeRun(req.params.id, status || 'completed', metrics || []);
  res.json({ ok: true });
});

app.post('/api/findings', (req, res) => {
  const { runId, epochId, score, tags, evidence, oracle_verdict, contributorId } = req.body || {};
  if (score === undefined) return res.status(400).json({ error: 'score required' });
  const finding = submitFinding({ runId, epochId, score, tags, evidence, oracle_verdict, contributorId });
  res.status(201).json(finding);
});

app.get('/api/leaderboard', (req, res) => {
  res.json(getLeaderboard());
});

app.get('/healthz', (_req, res) => res.json({ ok: true }));

app.use((req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.listen(PORT, () => {
  console.log(`[eeess] backend listening on :${PORT}`);
});
