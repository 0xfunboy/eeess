
import { GoogleGenAI } from "@google/genai";
import { 
  HiveJobResult, 
  GlobalHiveStats, 
  SimulationConfig, 
  LeaderboardEntry 
} from "../types";

const STORAGE_KEY = 'entropy_hive_global_state_v1';

export class HiveService {
  private static instance: HiveService;
  private state: GlobalHiveStats;

  private constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      this.state = JSON.parse(saved);
    } else {
      // Seed initial mock data for the "Global Grid"
      this.state = {
        totalSimulations: 9420451000,
        activeNodes: 1402,
        agiProbability: 0.0004,
        leaderboard: [
          { nodeId: 'OMEGA-7', entropy: 1254000, solutions: 88, lastActive: Date.now() - 5000 },
          { nodeId: 'NEO-FLUX', entropy: 982000, solutions: 65, lastActive: Date.now() - 12000 },
          { nodeId: 'ZEN-GRID', entropy: 754200, solutions: 42, lastActive: Date.now() - 60000 },
          { nodeId: 'HIVE-MIND', entropy: 542100, solutions: 31, lastActive: Date.now() - 100000 }
        ]
      };
      this.save();
    }
  }

  public static getInstance(): HiveService {
    if (!HiveService.instance) {
      HiveService.instance = new HiveService();
    }
    return HiveService.instance;
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  public getStats(): GlobalHiveStats {
    // Simulate some real-time drift
    return {
      ...this.state,
      totalSimulations: this.state.totalSimulations + Math.floor(Math.random() * 100),
      agiProbability: Math.min(0.99, this.state.agiProbability + 0.00000001)
    };
  }

  /**
   * Returns a specific area of the parameter space for the client to explore.
   * This mimics a "work dispatch" from a real SETI server.
   */
  public getJobParameters(): { minEntropy: number; maxEntropy: number } {
    const center = Math.random() * 2 + 0.5;
    return {
      minEntropy: Math.max(0.1, center - 0.2),
      maxEntropy: Math.min(3.0, center + 0.2)
    };
  }

  /**
   * Submits a finding to the global grid.
   * If the score is high enough, it triggers the Oracle (Gemini) for validation.
   */
  public async submitResult(nodeId: string, result: HiveJobResult): Promise<HiveJobResult> {
    this.state.totalSimulations += 1500; // Average ticks per sub-simulation batch
    
    // Update Leaderboard
    let entry = this.state.leaderboard.find(e => e.nodeId === nodeId);
    if (!entry) {
      entry = { nodeId, entropy: 0, solutions: 0, lastActive: Date.now() };
      this.state.leaderboard.push(entry);
    }
    
    entry.entropy += Math.floor(result.score * 10);
    entry.solutions += 1;
    entry.lastActive = Date.now();
    
    // Sort leaderboard
    this.state.leaderboard.sort((a, b) => b.entropy - a.entropy);
    
    // AI Oracle Validation for high scores (> 85%)
    if (result.score > 85) {
      result.oracleVerdict = await this.queryOracle(result.config, result.score);
    }

    this.save();
    return result;
  }

  private async queryOracle(config: SimulationConfig, score: number): Promise<string> {
    const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!geminiApiKey) {
      return "Oracle offline: configure VITE_GEMINI_API_KEY to enable validation.";
    }

    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      const prompt = `
        Distributed Grid Discovery: Node found a potential Proto-AGI candidate.
        Config: Entropy Multiplier=${config.entropyMultiplier.toFixed(3)}, 
        Cognitive Plasticity=${config.cognitivePlasticity.toFixed(3)}, 
        Scarcity=${config.resourceScarcity.toFixed(3)}, 
        Score=${score.toFixed(2)}%.
        
        As the Hive Oracle, provide a short (max 20 words) scientific analysis of why this specific balance of chaos and survival might lead to emergent consciousness. 
        Be extremely academic and precise. Use terms like "stochastic homeostasis" or "identity divergence".
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      
      return response.text || "Validation successful. Parameters indicate high cognitive drift potential.";
    } catch (e) {
      console.error("Oracle offline:", e);
      return "Local heuristic validation: Stable entropic emergence detected.";
    }
  }
}
