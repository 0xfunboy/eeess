
export enum AgentType {
  HUMAN = 'Human Child',
  ANIMAL = 'Canine Puppy',
  ANN = 'Artificial Neural Network'
}

export enum EnvironmentType {
  STABLE = 'Stable',
  CHAOTIC = 'Chaotic',
  HOSTILE = 'Hostile',
  RICH = 'Rich',
  SOCIAL = 'Social'
}

export interface Environment {
  type: EnvironmentType;
  resourceAvailability: number; // 0-1
  predictability: number; // 0-1
  riskLevel: number; // 0-1
  socialComplexity: number; // 0-1
  entropyGradient: number; // 0-1
}

export interface Memory {
  timestamp: number;
  environmentType: EnvironmentType;
  actionType: 'OPTIMAL' | 'ENTROPIC';
  energyChange: number;
  novelty: number;
}

export interface SimulationConfig {
  entropyMultiplier: number; // Chaos baseline
  cognitivePlasticity: number; // Growth speed
  resourceScarcity: number; // 1 - availability
  mortalityRate: number; // Energy decay per tick
  rotationSpeed: number; // Ticks between rotations
}

export interface AgentState {
  id: string;
  type: AgentType;
  populationId: number;
  energyLevel: number;
  entropyTolerance: number;
  curiosity: number;
  identityVector: number[];
  memory: Memory[];
  stabilityHistory: number[];
  currentEnvironment: Environment;
  status: 'SURVIVING' | 'EVOLVING' | 'INDIVIDUALIZED' | 'STAGNANT' | 'DEAD';
  ticksAlive: number;
  stagnancyCounter: number; 
  isLeader?: boolean;
  deathTimestamp?: number; // MS when the agent died
}

export interface SimulationMetrics {
  time: number;
  avgEntropy: number;
  avgEfficiency: number;
  identityDivergence: number;
  populationSpread: number;
}

// Backend entities
export interface GlobalLiveState {
  epochId: string | null;
  week: string | null;
  tick: number;
  params: Record<string, number>;
  metrics: {
    survivors: number;
    casualties: number;
    divergence: number;
    entropy: number;
    efficiency: number;
    emergenceScore: number;
  };
  lastUpdate: number;
}

export interface Epoch {
  id: string;
  week: string;
  start_ts: number;
  end_ts: number;
  params_json: string;
  status: string;
  report_id?: string;
}

export interface Report {
  id: string;
  epoch_id: string;
  content_md: string;
  content_html?: string;
  created_at: number;
}

export interface Finding {
  id: string;
  run_id?: string | null;
  epoch_id: string;
  score: number;
  tags?: string | null;
  evidence_json?: string | null;
  oracle_verdict?: string | null;
  created_at: number;
}

export interface RunRecord {
  id: string;
  user_id?: string | null;
  epoch_id?: string | null;
  config_json: string;
  seed?: string | null;
  start_ts: number;
  end_ts?: number | null;
  status: string;
  created_at: number;
  metrics?: Array<{ id?: number; run_id: string; ts: number; metrics_json: string }>;
}

export interface LeaderboardContributor {
  id: string;
  total_runs: number;
  total_findings_score: number;
}

// Hive Specific Types
export interface HiveIdentity {
  seed: string;
  id: string;
  email?: string;
  totalEntropyContributed: number;
  solutionsFound: number;
}

export interface HiveJobResult {
  config: SimulationConfig;
  score: number;
  timestamp: number;
  hash: string;
  oracleVerdict?: string; // New: AI verification result
}

export interface LeaderboardEntry {
  nodeId: string;
  entropy: number;
  solutions: number;
  lastActive: number;
}

export interface GlobalHiveStats {
  totalSimulations: number;
  activeNodes: number;
  agiProbability: number;
  leaderboard: LeaderboardEntry[];
}
