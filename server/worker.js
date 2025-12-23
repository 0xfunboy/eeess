import { nanoid } from 'nanoid';
import db, { initDb, run, get, all } from './db.js';

initDb();

let sseClients = new Set();
let currentGlobalState = {
  epochId: null,
  week: null,
  tick: 0,
  params: {
    entropyMultiplier: 1.0,
    cognitivePlasticity: 1.0,
    resourceScarcity: 0.5,
    mortalityRate: 1.0,
    rotationSpeed: 120,
    voluntaryNoise: 0.02
  },
  metrics: {
    survivors: 72,
    casualties: 0,
    divergence: 0.01,
    entropy: 0.2,
    efficiency: 0.9,
    emergenceScore: 0.1
  },
  lastUpdate: Date.now()
};

const SNAPSHOT_MS = 5 * 60 * 1000;
const SSE_INTERVAL_MS = 2000;
const WORKER_TICK_MS = 1000;

function isoWeek(date = new Date()) {
  const target = new Date(date.valueOf());
  const dayNr = (target.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const diff = target - firstThursday;
  const week = 1 + Math.round(diff / (7 * 24 * 3600 * 1000));
  return `${target.getFullYear()}-W${week.toString().padStart(2, '0')}`;
}

function getIsoWeekStart(weekKey) {
  const [yearStr, weekStr] = weekKey.split('-W');
  const year = Number(yearStr);
  const week = Number(weekStr);
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  return ISOweekStart.toISOString();
}

function upsertEpochForWeek(weekKey) {
  const row = get('SELECT * FROM epochs WHERE week = ?', [weekKey]);
  if (row) return row;
  const now = Date.now();
  const start = Date.parse(getIsoWeekStart(weekKey));
  const end = start + 7 * 24 * 3600 * 1000;
  const epoch = {
    id: nanoid(),
    week: weekKey,
    start_ts: start,
    end_ts: end,
    params_json: JSON.stringify(currentGlobalState.params),
    status: 'active',
    report_id: null,
    created_at: now
  };
  run(`INSERT INTO epochs (id, week, start_ts, end_ts, params_json, status, report_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
    epoch.id,
    epoch.week,
    epoch.start_ts,
    epoch.end_ts,
    epoch.params_json,
    epoch.status,
    epoch.report_id,
    epoch.created_at
  ]);
  return epoch;
}

function computeEmergenceScore(metrics) {
  const stability = Math.min(1, metrics.survivors / 72);
  const threshold = metrics.entropy > 0.35 ? 1 : metrics.entropy;
  const divergence = Math.min(1, metrics.divergence / 0.8);
  const robustness = 1 - Math.abs(metrics.efficiency - 0.7);
  const score = (stability * 0.25) + (threshold * 0.2) + (divergence * 0.35) + (robustness * 0.2);
  return Number(score.toFixed(4));
}

function mutateParams(epochKey, baseParams, findings) {
  const hash = Math.abs(Math.sin(epochKey.split('-W')[1] || '1'));
  const avgScore = findings.length ? findings.reduce((a, f) => a + (f.score || 0), 0) / findings.length : 0.5;
  const delta = (avgScore - 0.5) * 0.1 + (hash * 0.02);
  return {
    entropyMultiplier: clamp(baseParams.entropyMultiplier + delta, 0.6, 2.5),
    cognitivePlasticity: clamp(baseParams.cognitivePlasticity + delta * 0.5, 0.5, 3.5),
    resourceScarcity: clamp(baseParams.resourceScarcity - delta * 0.3, 0.1, 0.9),
    mortalityRate: clamp(baseParams.mortalityRate + delta * 0.2, 0.5, 2.5),
    rotationSpeed: Math.min(400, Math.max(60, Math.round(baseParams.rotationSpeed + delta * 40))),
    voluntaryNoise: clamp(baseParams.voluntaryNoise + delta * 0.1, 0.0, 0.2)
  };
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function broadcastSse(payload) {
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    res.write(data);
  }
}

function snapshotState() {
  if (!currentGlobalState.epochId) return;
  run(`INSERT INTO global_state_snapshots (epoch_id, ts, state_json) VALUES (?, ?, ?);`, [
    currentGlobalState.epochId,
    Date.now(),
    JSON.stringify(currentGlobalState)
  ]);
}

function finalizeEpoch(epoch) {
  const findings = all('SELECT * FROM findings WHERE epoch_id = ?', [epoch.id]);
  const nextParams = mutateParams(epoch.week, JSON.parse(epoch.params_json), findings);

  const aggregates = {
    findingCount: findings.length,
    avgScore: findings.length ? findings.reduce((a, f) => a + (f.score || 0), 0) / findings.length : 0,
  };

  const reportId = nanoid();
  const content_md = `# Epoch ${epoch.week}\n\n- Findings: ${aggregates.findingCount}\n- Avg Emergence Score: ${aggregates.avgScore.toFixed(3)}\n- Params: \`${JSON.stringify(JSON.parse(epoch.params_json))}\`\n- Next Params Proposal: \`${JSON.stringify(nextParams)}\``;

  run(`INSERT INTO reports (id, epoch_id, content_md, created_at) VALUES (?, ?, ?, ?);`, [
    reportId,
    epoch.id,
    content_md,
    Date.now()
  ]);

  run('UPDATE epochs SET status = ?, report_id = ?, params_json = ? WHERE id = ?', [
    'closed',
    reportId,
    epoch.params_json,
    epoch.id
  ]);

  return nextParams;
}

function startNewEpoch(params) {
  const weekKey = isoWeek();
  const start = Date.parse(getIsoWeekStart(weekKey));
  const end = start + 7 * 24 * 3600 * 1000;
  const epoch = {
    id: nanoid(),
    week: weekKey,
    start_ts: start,
    end_ts: end,
    params_json: JSON.stringify(params),
    status: 'active',
    report_id: null,
    created_at: Date.now()
  };
  run(`INSERT INTO epochs (id, week, start_ts, end_ts, params_json, status, report_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
    epoch.id,
    epoch.week,
    epoch.start_ts,
    epoch.end_ts,
    epoch.params_json,
    epoch.status,
    epoch.report_id,
    epoch.created_at
  ]);
  currentGlobalState.epochId = epoch.id;
  currentGlobalState.week = epoch.week;
  currentGlobalState.params = params;
  currentGlobalState.tick = 0;
  return epoch;
}

function rotateEpochIfNeeded() {
  const now = Date.now();
  if (!currentGlobalState.epochId) return startNewEpoch(currentGlobalState.params);
  const epoch = get('SELECT * FROM epochs WHERE id = ?', [currentGlobalState.epochId]);
  if (!epoch) return startNewEpoch(currentGlobalState.params);
  if (now >= epoch.end_ts || isoWeek() !== epoch.week) {
    const nextParams = finalizeEpoch(epoch) || currentGlobalState.params;
    return startNewEpoch(nextParams);
  }
  return epoch;
}

function tickGlobalSimulation() {
  rotateEpochIfNeeded();
  currentGlobalState.tick += 1;
  const drift = (Math.sin(currentGlobalState.tick / 50) + 1) / 10;
  currentGlobalState.metrics.entropy = clamp(currentGlobalState.metrics.entropy + (Math.random() - 0.5) * 0.02 + drift * 0.001, 0.1, 0.9);
  currentGlobalState.metrics.divergence = clamp(currentGlobalState.metrics.divergence + (Math.random() - 0.5) * 0.01 + currentGlobalState.metrics.entropy * 0.005, 0.01, 1.2);
  currentGlobalState.metrics.efficiency = clamp(currentGlobalState.metrics.efficiency + (Math.random() - 0.5) * 0.01, 0.2, 1.1);
  currentGlobalState.metrics.survivors = Math.max(10, 72 - Math.floor(currentGlobalState.tick / 500) + Math.floor(Math.random() * 3));
  currentGlobalState.metrics.casualties = 72 - currentGlobalState.metrics.survivors;
  currentGlobalState.metrics.emergenceScore = computeEmergenceScore(currentGlobalState.metrics);
  currentGlobalState.lastUpdate = Date.now();
}

setInterval(tickGlobalSimulation, WORKER_TICK_MS);
setInterval(snapshotState, SNAPSHOT_MS);
setInterval(() => broadcastSse({ type: 'global', data: currentGlobalState }), SSE_INTERVAL_MS);

export function getLiveState() {
  return currentGlobalState;
}

export function addSseClient(res) {
  sseClients.add(res);
  res.write(`data: ${JSON.stringify({ type: 'global', data: currentGlobalState })}\n\n`);
  res.on('close', () => {
    sseClients.delete(res);
  });
}

export function createRun({ config, seed, userId, epochId }) {
  const runObj = {
    id: nanoid(),
    user_id: userId || null,
    epoch_id: epochId || currentGlobalState.epochId,
    config_json: JSON.stringify(config),
    seed: seed || nanoid(6),
    start_ts: Date.now(),
    end_ts: null,
    status: 'running',
    created_at: Date.now()
  };
  run(`INSERT INTO runs (id, user_id, epoch_id, config_json, seed, start_ts, end_ts, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    runObj.id,
    runObj.user_id,
    runObj.epoch_id,
    runObj.config_json,
    runObj.seed,
    runObj.start_ts,
    runObj.end_ts,
    runObj.status,
    runObj.created_at
  ]);
  incrementContributor(userId, 1, 0);
  return runObj;
}

export function closeRun(runId, finalStatus = 'completed', finalMetrics = []) {
  run('UPDATE runs SET status = ?, end_ts = ? WHERE id = ?', [finalStatus, Date.now(), runId]);
  finalMetrics.forEach(m => {
    run('INSERT INTO run_metrics (run_id, ts, metrics_json) VALUES (?, ?, ?)', [
      runId,
      m.ts || Date.now(),
      JSON.stringify(m)
    ]);
  });
}

export function getRun(runId) {
  const runRow = get('SELECT * FROM runs WHERE id = ?', [runId]);
  if (!runRow) return null;
  const metrics = all('SELECT * FROM run_metrics WHERE run_id = ? ORDER BY ts ASC', [runId]);
  return { ...runRow, metrics };
}

export function submitFinding({ runId, epochId, score, tags, evidence, oracle_verdict, contributorId }) {
  const finding = {
    id: nanoid(),
    run_id: runId || null,
    epoch_id: epochId || currentGlobalState.epochId,
    score: score ?? 0,
    tags: tags ? tags.join(',') : null,
    evidence_json: evidence ? JSON.stringify(evidence) : null,
    oracle_verdict: oracle_verdict || null,
    created_at: Date.now()
  };
  run(`INSERT INTO findings (id, run_id, epoch_id, score, tags, evidence_json, oracle_verdict, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
    finding.id,
    finding.run_id,
    finding.epoch_id,
    finding.score,
    finding.tags,
    finding.evidence_json,
    finding.oracle_verdict,
    finding.created_at
  ]);
  incrementContributor(contributorId, 0, score || 0);
  return finding;
}

export function listEpochs() {
  return all('SELECT * FROM epochs ORDER BY start_ts DESC');
}

export function getEpoch(id) {
  const epoch = get('SELECT * FROM epochs WHERE id = ? OR week = ?', [id, id]);
  if (!epoch) return null;
  const report = epoch.report_id ? get('SELECT * FROM reports WHERE id = ?', [epoch.report_id]) : null;
  const findings = all('SELECT * FROM findings WHERE epoch_id = ? ORDER BY created_at DESC LIMIT 20', [epoch.id]);
  return { ...epoch, report, findings };
}

export function getLeaderboard() {
  return all('SELECT anon_id as id, total_runs, total_findings_score FROM contributors ORDER BY total_findings_score DESC, total_runs DESC LIMIT 20');
}

function incrementContributor(contributorId, runInc, scoreInc) {
  if (!contributorId) return;
  const existing = get('SELECT * FROM contributors WHERE id = ?', [contributorId]);
  if (existing) {
    run('UPDATE contributors SET total_runs = total_runs + ?, total_findings_score = total_findings_score + ? WHERE id = ?', [runInc, scoreInc, contributorId]);
  } else {
    run(`INSERT INTO contributors (id, anon_id, email_hash, total_runs, total_findings_score, created_at)
         VALUES (?, ?, NULL, ?, ?, ?);`, [contributorId, contributorId, runInc, scoreInc, Date.now()]);
  }
}

export function getReports() {
  return all('SELECT * FROM reports ORDER BY created_at DESC');
}

export function getLiveFeed() {
  return all('SELECT * FROM findings ORDER BY created_at DESC LIMIT 30');
}

const epoch = upsertEpochForWeek(isoWeek());
currentGlobalState.epochId = epoch.id;
currentGlobalState.week = epoch.week;
currentGlobalState.params = JSON.parse(epoch.params_json);

