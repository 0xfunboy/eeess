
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
