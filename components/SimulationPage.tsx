
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area
} from 'recharts';
import { 
  AgentType, 
  EnvironmentType, 
  AgentState, 
  SimulationMetrics, 
  Memory,
  SimulationConfig
} from '../types';
import { 
  ENVIRONMENTS, 
  INITIAL_ENERGY, 
  SURVIVAL_THRESHOLD, 
  STABILITY_WINDOW, 
  POPULATION_SIZE
} from '../constants';
import { GoogleGenAI } from "@google/genai";
import { api } from '../services/api';

const DEFAULT_CONFIG: SimulationConfig = {
  entropyMultiplier: 1.0,
  cognitivePlasticity: 1.0,
  resourceScarcity: 0.5,
  mortalityRate: 1.0,
  rotationSpeed: 100
};

const SimulationPage: React.FC = () => {
  // State
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [agents, setAgents] = useState<AgentState[]>([]);
  const [metrics, setMetrics] = useState<SimulationMetrics[]>([]);
  const [ticks, setTicks] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isSimulationFinished, setIsSimulationFinished] = useState(false);
  const [report, setReport] = useState<string>("");
  const [geminiInsight, setGeminiInsight] = useState<string>("Phase: Stabilization. Waiting for process initiation.");
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  const [runId, setRunId] = useState<string | null>(null);
  const [contributorId] = useState<string>(() => {
    const existing = localStorage.getItem('eeess_contributor');
    if (existing) return existing;
    const id = `anon-${Math.random().toString(16).slice(2, 10)}`;
    localStorage.setItem('eeess_contributor', id);
    return id;
  });
  
  const timerRef = useRef<number | null>(null);
  const isRequestingRef = useRef(false);
  const lastErrorTimeRef = useRef<number>(0);

  // Initialize Populations
  const initSimulation = useCallback(() => {
    const types = [AgentType.HUMAN, AgentType.ANIMAL, AgentType.ANN];
    const initialAgents: AgentState[] = [];
    
    types.forEach((type) => {
      for (let i = 0; i < POPULATION_SIZE; i++) {
        initialAgents.push({
          id: `${type}-${i}`,
          type,
          populationId: i,
          energyLevel: INITIAL_ENERGY,
          entropyTolerance: 0.1,
          curiosity: 0.0,
          identityVector: [0, 0, 0, 0, 0],
          memory: [],
          stabilityHistory: [],
          currentEnvironment: ENVIRONMENTS[EnvironmentType.STABLE],
          status: 'SURVIVING',
          ticksAlive: 0,
          stagnancyCounter: 0,
          isLeader: i === 0
        });
      }
    });
    
    setAgents(initialAgents);
    setMetrics([]);
    setTicks(0);
    setIsSimulationFinished(false);
    setIsRunning(true);
    setReport("");
    setGeminiInsight("Parallel trials launched. Monitoring initial survival stabilization.");
    isRequestingRef.current = false;
    lastErrorTimeRef.current = 0;
    api.createRun({ config, userId: contributorId }).then(run => setRunId(run.id)).catch(() => {});
  }, [config, contributorId]);

  const persistRunOutcome = async (finalMetrics: SimulationMetrics[], status: string) => {
    if (runId) {
      try {
        await api.closeRun(runId, { status, metrics: finalMetrics.map(m => ({ ts: m.time, metrics: m })) });
        const last = finalMetrics[finalMetrics.length - 1];
        if (last) {
          await api.submitFinding({
            runId,
            score: last.identityDivergence || 0,
            tags: ['user-run', 'divergence'],
            evidence: last,
            contributorId
          });
        }
      } catch (e) {
        console.error('Persist run outcome failed', e);
      }
    }
  };

  const generateFinalReport = async (finalMetrics: SimulationMetrics[], finalAgents: AgentState[]) => {
    if (isRequestingRef.current) return;
    
    setIsRunning(false);
    setIsSimulationFinished(true);

    if (Date.now() - lastErrorTimeRef.current < 60000) {
      setReport("All clones have died. Simulation failed: Total bio-energetic collapse. External analysis API is in cooldown. Preliminary data shows maximum identity divergence was achieved before termination.");
      await persistRunOutcome(finalMetrics, 'completed');
      return;
    }

    isRequestingRef.current = true;
    setGeminiInsight("Simulation terminated. Generating final neuro-entropic report.");
    
    try {
      const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;
      if (!ai) {
        setReport("All clones have died. Simulation failed: External analysis skipped (Gemini API key not configured).");
        await persistRunOutcome(finalMetrics, 'completed');
        return;
      }

      const maxCuriosity = finalMetrics.length > 0 
        ? Math.max(...finalMetrics.map(m => m.identityDivergence)) 
        : 0;
      
      const prompt = `
        REPORT SCIENTIFICO FINALE: Simulazione Entropia e Emergenza della Mente.
        
        Dati finali dall'esperimento:
        - Ticks totali di sopravvivenza: ${ticks}
        - Divergenza identitaria di picco (Alpha): ${maxCuriosity.toFixed(4)}
        - Configurazione ambientale: Entropia ${config.entropyMultiplier}x, Plasticità ${config.cognitivePlasticity}x, Scarsità ${(config.resourceScarcity * 100).toFixed(0)}%.
        
        Obiettivo: Generare un report tecnico-scientifico estremamente dettagliato in linguaggio naturale. 
        Il report deve analizzare con tono accademico la correlazione tra l'esaurimento energetico e la divergenza cognitiva. 
        Analizza se il "momento della morte" è stato preceduto da un'impennata di scelte entropiche (curiosità) o da stagnazione.
        
        REQUISITO MANDATORIO: Il report deve iniziare esattamente con la frase "All clones have died. Simulation failed: " seguita dalla tua analisi.
        Usa un tono estremamente accademico, denso di termini come "omeostasi", "deriva stocastica", "complessità emergente", "selezione entropica".
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setReport(response.text || "All clones have died. Simulation failed: Data corruption occurred during report generation.");
      await persistRunOutcome(finalMetrics, 'completed');
    } catch (e: any) {
      if (e?.message?.includes('429')) lastErrorTimeRef.current = Date.now();
      setReport("All clones have died. Simulation failed: Total population collapse due to thermodynamic depletion. Identity vectors remained partially differentiated at the moment of system termination.");
      await persistRunOutcome(finalMetrics, 'failed');
    } finally {
      isRequestingRef.current = false;
    }
  };

  const fetchInsight = async (currentAgents: AgentState[]) => {
    if (isRequestingRef.current || isSimulationFinished || !isRunning) return;
    if (Date.now() - lastErrorTimeRef.current < 60000) return;

    isRequestingRef.current = true;
    try {
      const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;
      if (!ai) {
        setGeminiInsight("System Observer: Gemini key not configured.");
        return;
      }
      const leaders = currentAgents.filter(a => a.isLeader);
      const prompt = `
        Analizza brevemente la simulazione corrente (ticks: ${ticks}):
        - Leader Umano: curiosità ${leaders.find(l => l.type === AgentType.HUMAN)?.curiosity.toFixed(2) || 0}
        - Leader ANN: curiosità ${leaders.find(l => l.type === AgentType.ANN)?.curiosity.toFixed(2) || 0}
        Commenta la dinamica di scelta tra ordine e caos. Max 2 frasi, stile accademico.
      `;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setGeminiInsight(response.text || "Oscillazione cognitiva rilevata.");
    } catch (e: any) {
      if (e?.message?.includes('429')) {
        lastErrorTimeRef.current = Date.now();
        setGeminiInsight("System Observer: API Rate Limit reached.");
      }
    } finally {
      isRequestingRef.current = false;
    }
  };

  const updateSimulation = useCallback(() => {
    setAgents(prevAgents => {
      const now = Date.now();
      const livingAndRecentDead = prevAgents.filter(a => {
        if (!a.deathTimestamp) return true;
        return (now - a.deathTimestamp) < 10000;
      });

      const livingAgentsCount = livingAndRecentDead.filter(a => a.status !== 'DEAD').length;

      if (livingAndRecentDead.length > 0 && livingAgentsCount === 0) {
        if (!isSimulationFinished) {
          generateFinalReport(metrics, prevAgents);
        }
        return livingAndRecentDead;
      }
      
      if (livingAndRecentDead.length === 0 && ticks > 0) {
        if (!isSimulationFinished) generateFinalReport(metrics, prevAgents);
        return [];
      }

      const nextAgents = livingAndRecentDead.map(agent => {
        if (agent.status === 'DEAD') return agent;

        const env = agent.currentEnvironment;
        const scarcityMod = 1 - config.resourceScarcity;
        const successChance = env.predictability * env.resourceAvailability * scarcityMod;
        const roll = Math.random();
        const isEntropicAction = Math.random() < agent.curiosity;
        
        let energyGain = 0;
        let novelty = 0;
        let updatedIdentityVector = agent.identityVector;

        if (isEntropicAction) {
          energyGain = roll < (successChance * 0.4) ? 14 : -20; 
          novelty = Math.random() * env.entropyGradient * config.entropyMultiplier;
          updatedIdentityVector = agent.identityVector.map((v) => v + (Math.random() - 0.5) * novelty * 3);
        } else {
          energyGain = roll < successChance ? 5 : -4;
          novelty = 0.005;
        }

        energyGain -= (config.mortalityRate * 0.5);
        const newEnergy = Math.max(0, agent.energyLevel + energyGain);
        
        if (newEnergy <= 0) {
          return { ...agent, status: 'DEAD' as const, energyLevel: 0, deathTimestamp: Date.now(), isLeader: false };
        }

        const newMemory = [{
          timestamp: ticks,
          environmentType: env.type,
          actionType: isEntropicAction ? 'ENTROPIC' : 'OPTIMAL',
          energyChange: energyGain,
          novelty
        } as Memory, ...agent.memory].slice(0, 15);

        let newStatus = agent.status;
        let newTolerance = agent.entropyTolerance;
        let newCuriosity = agent.curiosity;
        let newStagnancyCounter = agent.stagnancyCounter;

        const isStable = newEnergy > SURVIVAL_THRESHOLD;
        const newStabilityHistory = [isStable ? 1 : 0, ...agent.stabilityHistory].slice(0, STABILITY_WINDOW);
        const stabilityCount = newStabilityHistory.filter(s => s === 1).length;

        if (stabilityCount >= STABILITY_WINDOW) {
          const maintenanceThreshold = Math.max(0.1, 0.28 / config.entropyMultiplier);
          const growthBase = 0.02 * config.cognitivePlasticity;
          
          let curiosityChange = (env.entropyGradient >= maintenanceThreshold) 
            ? (env.entropyGradient - maintenanceThreshold) * growthBase
            : (env.entropyGradient - maintenanceThreshold) * 0.01;
          
          newTolerance = Math.min(1, agent.entropyTolerance + (0.005 * config.cognitivePlasticity));
          newCuriosity = Math.min(0.98, Math.max(0, agent.curiosity + curiosityChange));

          const isHighPerformance = newEnergy > 70 && newTolerance > 0.6;
          const isGrowthFlat = Math.abs(curiosityChange) < 0.001;
          
          if (isHighPerformance && isGrowthFlat && !isEntropicAction) {
            newStagnancyCounter++;
          } else {
            newStagnancyCounter = Math.max(0, newStagnancyCounter - 2);
          }

          if (newStagnancyCounter > 150) newStatus = 'STAGNANT';
          else if (newCuriosity > 0.7) newStatus = 'INDIVIDUALIZED';
          else if (newCuriosity > 0.4) newStatus = 'EVOLVING';
          else newStatus = 'SURVIVING';
        } else if (newEnergy < SURVIVAL_THRESHOLD) {
          newCuriosity = Math.max(0, agent.curiosity - 0.12);
          newStatus = 'SURVIVING';
          newStagnancyCounter = 0;
        }

        let nextEnv = agent.currentEnvironment;
        if (ticks > 0 && ticks % config.rotationSpeed === 0) {
          const envTypes = Object.values(EnvironmentType);
          const otherTypes = envTypes.filter(type => type !== agent.currentEnvironment.type);
          nextEnv = ENVIRONMENTS[otherTypes[Math.floor(Math.random() * otherTypes.length)]];
        }

        return { ...agent, energyLevel: newEnergy, entropyTolerance: newTolerance, curiosity: newCuriosity, memory: newMemory, stabilityHistory: newStabilityHistory, status: newStatus, currentEnvironment: nextEnv, ticksAlive: agent.ticksAlive + 1, stagnancyCounter: newStagnancyCounter, isLeader: false, identityVector: updatedIdentityVector };
      });

      const sorted = [...nextAgents].sort((a, b) => {
        if (a.status === 'DEAD' && b.status !== 'DEAD') return 1;
        if (a.status !== 'DEAD' && b.status === 'DEAD') return -1;
        return 0;
      });

      const types = [AgentType.HUMAN, AgentType.ANIMAL, AgentType.ANN];
      types.forEach(type => {
        const typeGroup = sorted.filter(a => a.type === type && a.status !== 'DEAD');
        if (typeGroup.length > 0) {
          const leader = typeGroup.reduce((prev, curr) => (prev.curiosity > curr.curiosity) ? prev : curr);
          leader.isLeader = true;
        }
      });

      return sorted;
    });

    setTicks(t => t + 1);
  }, [ticks, config, isSimulationFinished, metrics, generateFinalReport]);

  useEffect(() => {
    if (agents.length === 0 || isSimulationFinished) return;
    const living = agents.filter(a => a.status !== 'DEAD');
    if (living.length === 0) return;
    const avgEntropy = living.reduce((acc, a) => acc + a.entropyTolerance, 0) / living.length;
    const avgEfficiency = living.reduce((acc, a) => acc + (a.energyLevel / INITIAL_ENERGY), 0) / living.length;
    const curiosityValues = living.map(a => a.curiosity);
    const meanCuriosity = curiosityValues.reduce((a, b) => a + b, 0) / living.length;
    const variance = curiosityValues.reduce((a, b) => a + Math.pow(b - meanCuriosity, 2), 0) / living.length;
    setMetrics(prev => [...prev, { time: ticks, avgEntropy, avgEfficiency, identityDivergence: calculateDivergence(living.filter(a => a.isLeader)), populationSpread: Math.sqrt(variance) * 5 }].slice(-150));
  }, [agents, ticks, isSimulationFinished]);

  const calculateDivergence = (leaders: AgentState[]) => {
    if (leaders.length < 2) return 0;
    let totalDist = 0;
    let pairs = 0;
    for (let i = 0; i < leaders.length; i++) {
      for (let j = i + 1; j < leaders.length; j++) {
        const dist = Math.sqrt(leaders[i].identityVector.reduce((acc, val, idx) => acc + Math.pow(val - leaders[j].identityVector[idx], 2), 0));
        totalDist += dist;
        pairs++;
      }
    }
    return totalDist / pairs;
  };

  useEffect(() => {
    if (isRunning && !isSimulationFinished) {
      timerRef.current = window.setInterval(updateSimulation, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning, isSimulationFinished, updateSimulation]);

  useEffect(() => { if (ticks > 0 && ticks % 400 === 0) fetchInsight(agents); }, [ticks]);

  const leadAgents = useMemo(() => agents.filter(a => a.isLeader), [agents]);

  const getAgentColor = (type: AgentType) => {
    switch (type) {
      case AgentType.HUMAN: return 'text-indigo-600 dark:text-indigo-400';
      case AgentType.ANIMAL: return 'text-emerald-600 dark:text-emerald-400';
      case AgentType.ANN: return 'text-amber-600 dark:text-amber-400';
      default: return 'text-slate-600 dark:text-slate-400';
    }
  };

  if (isSimulationFinished && report) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 md:p-12 max-w-4xl w-full space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700 transition-colors">
          <div className="flex items-center gap-4 text-red-600 dark:text-red-400">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-2xl">⚠️</div>
            <h2 className="text-2xl font-black uppercase tracking-tighter">System Terminated: Population Collapse</h2>
          </div>
          <div className="bg-slate-50 dark:bg-slate-950 p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-slate-800 serif leading-relaxed transition-colors">
            <div className="text-sm font-sans font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6 border-b border-slate-200 dark:border-slate-800 pb-2">Institutional Report #{(Math.random()*1000).toFixed(0)}</div>
            <div className="whitespace-pre-wrap text-lg text-slate-800 dark:text-slate-200">{report}</div>
          </div>
          <div className="flex flex-wrap gap-4">
             <button onClick={() => { setTicks(0); setReport(""); setIsSimulationFinished(false); }} className="flex-1 py-4 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-bold hover:bg-slate-800 dark:hover:bg-indigo-700 transition-all">New Experiment</button>
             <button onClick={() => { setReport(""); setIsSimulationFinished(false); initSimulation(); }} className="flex-1 py-4 border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">Rerun Config</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <style>{`
        @keyframes radiant-glow {
          0%, 100% { box-shadow: 0 0 4px 1px currentColor; }
          50% { box-shadow: 0 0 12px 3px currentColor; }
        }
        .animate-radiant {
          animation: radiant-glow 2s ease-in-out infinite;
        }
      `}</style>

      {/* Header with Integrated Sliders */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6 transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-6 pb-6 border-b border-slate-50 dark:border-slate-800">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Execution Control Center
              <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase ${ticks > 0 ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400'}`}>
                {ticks > 0 ? 'Live Trial' : 'Configuration'}
              </span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {ticks > 0 ? `Monitoring ${agents.filter(a => a.status !== 'DEAD').length} survivors.` : 'Adjust environment parameters before launching.'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right px-4 border-r border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Global Ticks</div>
              <div className="text-2xl font-mono font-bold text-slate-800 dark:text-slate-100">{ticks}</div>
            </div>
            {ticks === 0 ? (
              <button onClick={initSimulation} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20 transition-all">Launch Parallel Trial</button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setIsRunning(!isRunning)} className={`px-8 py-3 rounded-xl font-bold transition-all ${isRunning ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'}`}>
                  {isRunning ? "Pause" : "Resume"}
                </button>
                <button onClick={() => { setTicks(0); setIsRunning(false); }} className="px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Reset</button>
              </div>
            )}
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8">
          {[
            { label: 'Entropy', val: config.entropyMultiplier, step: 0.1, min: 0.1, max: 3, field: 'entropyMultiplier', suffix: 'x' },
            { label: 'Plasticity', val: config.cognitivePlasticity, step: 0.1, min: 0.5, max: 5, field: 'cognitivePlasticity', suffix: 'x' },
            { label: 'Scarcity', val: Math.round(config.resourceScarcity * 100), step: 5, min: 0, max: 95, field: 'resourceScarcity', suffix: '%' },
            { label: 'Mortality', val: config.mortalityRate, step: 0.1, min: 0.5, max: 3, field: 'mortalityRate', suffix: 'x' },
            { label: 'Rotation', val: config.rotationSpeed, step: 10, min: 50, max: 500, field: 'rotationSpeed', suffix: 't' }
          ].map((s) => (
            <div key={s.field} className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                <span>{s.label}</span>
                <span className="text-indigo-600 dark:text-indigo-400">{s.val}{s.suffix}</span>
              </div>
              {ticks === 0 ? (
                <input 
                  type="range" min={s.min} max={s.max} step={s.step} 
                  value={s.field === 'resourceScarcity' ? config.resourceScarcity * 100 : s.val} 
                  onChange={(e) => setConfig({ ...config, [s.field]: s.field === 'resourceScarcity' ? parseFloat(e.target.value) / 100 : parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-600"
                />
              ) : (
                <div className="h-1.5 bg-slate-50 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-200 dark:bg-indigo-500/30" style={{ width: `${((s.val - s.min) / (s.max - s.min)) * 100}%` }}></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Simulation View */}
      <div className="bg-slate-900 dark:bg-black rounded-2xl p-6 shadow-xl relative overflow-hidden transition-colors">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Population Vitality Map</h3>
          <div className="flex gap-4 text-[10px] text-slate-500 font-mono">
            {leadAgents.map(l => (
              <div key={l.type} className="flex items-center gap-1">Alpha {l.type.split(' ')[0]}: {(l.curiosity * 100).toFixed(0)}%</div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-12 md:grid-cols-24 gap-1.5 min-h-[120px]">
          {agents.map((agent) => {
            const isDying = agent.status === 'DEAD' && agent.deathTimestamp;
            const opacity = isDying ? Math.max(0, 1 - (Date.now() - (agent.deathTimestamp || 0)) / 10000) : 1;
            
            let extraClasses = "";
            let colorBase = agent.type === AgentType.HUMAN ? '99, 102, 241' : 
                          agent.type === AgentType.ANIMAL ? '16, 185, 129' : '245, 158, 11';
            
            let finalBg = `rgba(${colorBase}, ${0.3 + agent.curiosity * 0.7})`;

            switch (agent.status) {
              case 'DEAD':
                finalBg = '#1e293b'; 
                extraClasses = "grayscale";
                break;
              case 'STAGNANT':
                finalBg = `rgba(${colorBase}, 0.2)`;
                extraClasses = "border-dashed border-slate-500 border grayscale-[0.5]";
                break;
              case 'EVOLVING':
                extraClasses = "animate-pulse ring-1 ring-white/20";
                break;
              case 'INDIVIDUALIZED':
                finalBg = `rgba(${colorBase}, 1)`;
                extraClasses = "animate-radiant ring-1 ring-white shadow-lg";
                break;
              default:
                break;
            }

            return (
              <div 
                key={agent.id} 
                className={`h-4 rounded-sm transition-all duration-300 relative group flex items-center justify-center overflow-hidden hover:scale-125 hover:z-30 hover:shadow-lg hover:shadow-indigo-500/20 transform ${extraClasses} ${agent.isLeader ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 z-10 scale-125' : ''}`}
                style={{ 
                  opacity,
                  backgroundColor: finalBg,
                  color: `rgb(${colorBase})`
                }}
              >
                {agent.status === 'INDIVIDUALIZED' && <div className="w-1 h-1 bg-white rounded-full"></div>}
                {agent.status === 'STAGNANT' && <div className="w-1.5 h-0.5 bg-slate-400 rotate-45"></div>}
                {agent.isLeader && <div className="absolute top-0 right-0 w-1 h-1 bg-white"></div>}

                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-[10px] rounded shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border dark:border-slate-700">
                  <div className="font-bold border-b dark:border-slate-700 mb-1">{agent.type} #{agent.populationId}</div>
                  <div className="flex justify-between">Status: <span className="font-bold">{agent.status}</span></div>
                  <div className="flex justify-between">Energy: <span>{Math.round(agent.energyLevel)}%</span></div>
                  <div className="flex justify-between">Curiosity: <span>{Math.round(agent.curiosity * 100)}%</span></div>
                  {isDying && <div className="text-red-500 italic mt-1 font-bold">DECEASED - REMOVING</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {leadAgents.map((agent) => (
              <div key={agent.id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col relative overflow-hidden border-indigo-50 transition-colors">
                <div className="absolute top-0 right-0 px-3 py-1 bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-tighter rounded-bl-lg">Alpha Leader</div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className={`font-bold text-lg ${getAgentColor(agent.type)}`}>{agent.type}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight ${agent.status === 'SURVIVING' ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400' : agent.status === 'EVOLVING' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : agent.status === 'STAGNANT' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'}`}>
                        {agent.status}
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">{agent.currentEnvironment.type}</div>
                </div>
                <div className="space-y-4 mb-6">
                  {[{l: 'Curiosity Choice', v: agent.curiosity, c: 'bg-purple-500'}, {l: 'Entropy Tolerance', v: agent.entropyTolerance, c: 'bg-amber-500'}].map(bar => (
                    <div key={bar.l}>
                      <div className="flex justify-between text-[10px] font-bold mb-1 uppercase tracking-tight text-slate-400 dark:text-slate-500"><span>{bar.l}</span><span>{Math.round(bar.v * 100)}%</span></div>
                      <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden transition-colors"><div className="h-full transition-all duration-300" style={{ width: `${bar.v * 100}%`, backgroundColor: bar.c === 'bg-purple-500' ? '#a855f7' : '#f59e0b' }}></div></div>
                    </div>
                  ))}
                </div>
                <div className="mt-auto h-16 flex items-end gap-1">
                  {agent.identityVector.map((val, idx) => (
                    <div key={idx} className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-t-sm relative overflow-hidden transition-colors"><div className="absolute bottom-0 left-0 w-full bg-indigo-200 dark:bg-indigo-500/40 transition-all duration-500" style={{ height: `${Math.abs(val) * 15}%` }}></div></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
             <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6">Evolutionary Drift Analysis</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics}>
                  <defs><linearGradient id="colorSpread" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ec4899" stopOpacity={0.2}/><stop offset="95%" stopColor="#ec4899" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={document.documentElement.classList.contains('dark') ? '#1e293b' : '#f1f5f9'} vertical={false} />
                  <XAxis dataKey="time" hide />
                  <YAxis stroke={document.documentElement.classList.contains('dark') ? '#475569' : '#94a3b8'} fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#ffffff', color: document.documentElement.classList.contains('dark') ? '#f8fafc' : '#0f172a' }} />
                  <Legend verticalAlign="top" height={36}/>
                  <Area type="monotone" name="Divergence" dataKey="identityDivergence" stroke="#8b5cf6" strokeWidth={3} fill="none" />
                  <Area type="monotone" name="Variance" dataKey="populationSpread" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorSpread)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-indigo-900 dark:bg-indigo-950 text-indigo-100 rounded-2xl p-6 shadow-xl transition-colors">
             <div className="flex items-center gap-2 mb-2"><span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 bg-indigo-800 dark:bg-indigo-900 px-2 py-1 rounded">Observer Module</span></div>
              <p className="text-sm italic font-medium leading-relaxed">"{geminiInsight}"</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4 transition-colors">
             <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b dark:border-slate-800 pb-2">Swarm Status</h3>
             <div className="grid grid-cols-2 gap-4">
                {[
                  {l: 'Survivors', v: agents.filter(a => a.status !== 'DEAD').length, c: 'text-emerald-600 dark:text-emerald-400'},
                  {l: 'Casualties', v: agents.filter(a => a.status === 'DEAD').length, c: 'text-red-400 dark:text-red-500'},
                  {l: 'Evolved', v: agents.filter(a => a.status === 'INDIVIDUALIZED').length, c: 'text-purple-600 dark:text-purple-400'},
                  {l: 'Stagnant', v: agents.filter(a => a.status === 'STAGNANT').length, c: 'text-amber-600 dark:text-amber-500'}
                ].map(stat => (
                  <div key={stat.l} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl transition-colors">
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter">{stat.l}</div>
                    <div className={`text-2xl font-mono font-black ${stat.c}`}>{stat.v}</div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationPage;
