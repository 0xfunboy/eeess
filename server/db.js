import fs from 'fs';
import path from 'path';
import initSqlJs from 'sql.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'eeess.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const SQL = await initSqlJs({ locateFile: file => path.join(path.dirname(new URL(import.meta.url).pathname), '../node_modules/sql.js/dist', path.basename(file)) });
const db = fs.existsSync(DB_PATH) ? new SQL.Database(fs.readFileSync(DB_PATH)) : new SQL.Database();

const migrations = [
  `CREATE TABLE IF NOT EXISTS epochs (
    id TEXT PRIMARY KEY,
    week TEXT UNIQUE,
    start_ts INTEGER NOT NULL,
    end_ts INTEGER NOT NULL,
    params_json TEXT NOT NULL,
    status TEXT NOT NULL,
    report_id TEXT,
    created_at INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS global_state_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    epoch_id TEXT NOT NULL,
    ts INTEGER NOT NULL,
    state_json TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS runs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    epoch_id TEXT,
    config_json TEXT NOT NULL,
    seed TEXT,
    start_ts INTEGER NOT NULL,
    end_ts INTEGER,
    status TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS run_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id TEXT NOT NULL,
    ts INTEGER NOT NULL,
    metrics_json TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS findings (
    id TEXT PRIMARY KEY,
    run_id TEXT,
    epoch_id TEXT NOT NULL,
    score REAL NOT NULL,
    tags TEXT,
    evidence_json TEXT,
    oracle_verdict TEXT,
    created_at INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    epoch_id TEXT NOT NULL,
    content_md TEXT NOT NULL,
    content_html TEXT,
    created_at INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS contributors (
    id TEXT PRIMARY KEY,
    anon_id TEXT UNIQUE,
    email_hash TEXT,
    total_runs INTEGER DEFAULT 0,
    total_findings_score REAL DEFAULT 0,
    created_at INTEGER NOT NULL
  );`
];

function persist() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

export function initDb() {
  db.exec('PRAGMA journal_mode=WAL;');
  db.exec('PRAGMA foreign_keys=ON;');
  migrations.forEach(sql => db.exec(sql));
  persist();
  return db;
}

export function run(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  persist();
}

export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function get(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return row;
}

export default db;
