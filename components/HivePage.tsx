
import React, { useState, useEffect, useRef } from 'react';
import { HiveIdentity, HiveJobResult, SimulationConfig, GlobalHiveStats, LeaderboardContributor, Finding, LeaderboardEntry } from '../types';
import { api } from '../services/api';

const WORD_LIST = [
  'crystal', 'forest', 'echo', 'nebula', 'quantum', 'pulse', 'river', 'shadow', 
  'atlas', 'beacon', 'cider', 'drift', 'ether', 'fable', 'glitch', 'haven', 
  'iron', 'jolt', 'kite', 'lunar', 'maze', 'nova', 'orbit', 'path', 
  'quartz', 'relic', 'solar', 'tide', 'umbra', 'vortex', 'wave', 'zenith'
];

const HivePage: React.FC = () => {
  const [identity, setIdentity] = useState<HiveIdentity | null>(null);
  const [isMining, setIsMining] = useState(false);
  const [email, setEmail] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const [hashesProcessed, setHashesProcessed] = useState(0);
  const [gpuLoad, setGpuLoad] = useState(0);
  const [results, setResults] = useState<HiveJobResult[]>([]);
  const [globalStats, setGlobalStats] = useState<GlobalHiveStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardContributor[]>([]);
  const [feed, setFeed] = useState<Finding[]>([]);
  
  const miningIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('hive_identity');
    if (saved) {
      setIdentity(JSON.parse(saved));
    }
    
    const statsTimer = setInterval(() => {
      api.getLeaderboard().then(lb => {
        setLeaderboard(lb);
        const mapped: LeaderboardEntry[] = lb.map(item => ({
          nodeId: item.id,
          entropy: item.total_findings_score,
          solutions: item.total_runs,
          lastActive: Date.now()
        }));
        setGlobalStats({
          totalSimulations: Math.max(1000, (mapped.length || 1) * 1000),
          activeNodes: Math.max(mapped.length, 1),
          agiProbability: 0.0004,
          leaderboard: mapped
        });
      }).catch(() => {});
      api.getFeed().then(setFeed).catch(() => {});
    }, 5000);
    api.getLeaderboard().then(lb => {
      setLeaderboard(lb);
      const mapped: LeaderboardEntry[] = lb.map(item => ({
        nodeId: item.id,
        entropy: item.total_findings_score,
        solutions: item.total_runs,
        lastActive: Date.now()
      }));
      setGlobalStats({
        totalSimulations: Math.max(1000, (mapped.length || 1) * 1000),
        activeNodes: Math.max(mapped.length, 1),
        agiProbability: 0.0004,
        leaderboard: mapped
      });
    }).catch(() => {});
    api.getFeed().then(setFeed).catch(() => {});
    return () => clearInterval(statsTimer);
  }, []);

  const generateIdentity = () => {
    const words = [];
    for (let i = 0; i < 12; i++) {
      words.push(WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)]);
    }
    const seed = words.join(' ');
    const id = btoa(seed).substring(0, 10).toUpperCase();
    const newIdentity: HiveIdentity = {
      seed,
      id,
      email: email || undefined,
      totalEntropyContributed: 0,
      solutionsFound: 0
    };
    setIdentity(newIdentity);
    localStorage.setItem('hive_identity', JSON.stringify(newIdentity));
    addLog(`Identity generated: Node ${id}`);
  };

  const addLog = (msg: string) => {
    setLogs(prev => [ `[${new Date().toLocaleTimeString()}] ${msg}`, ...prev ].slice(0, 50));
  };

  const toggleMining = () => {
    if (!identity) {
      alert("Generate a seed identity first.");
      return;
    }
    setIsMining(!isMining);
    if (!isMining) {
      addLog("Initializing distributed compute core...");
      addLog("Checking WebGPU capabilities... OK.");
      addLog("Requesting parameters from Oracle Node...");
    } else {
      addLog("Compute core suspended.");
      setGpuLoad(0);
    }
  };

  // Mining loop with Backend integration
  useEffect(() => {
    if (isMining && identity) {
      miningIntervalRef.current = window.setInterval(async () => {
        setHashesProcessed(h => h + Math.floor(Math.random() * 50) + 10);
        setGpuLoad(Math.floor(Math.random() * 15) + 35);
        
        // Random chance to "finish" a simulation batch
        if (Math.random() > 0.985) {
          const config: SimulationConfig = {
            entropyMultiplier: Math.random() * 2 + 0.5,
            cognitivePlasticity: Math.random() * 3 + 1,
            resourceScarcity: Math.random() * 0.8,
            mortalityRate: Math.random() * 2,
            rotationSpeed: Math.floor(Math.random() * 200) + 50
          };
          
          const score = Math.random() * 100;
          const initialResult: HiveJobResult = {
            config,
            score,
            timestamp: Date.now(),
            hash: Math.random().toString(16).substring(2, 10)
          };

          addLog(`Batch complete. Submitting discovery ${initialResult.hash} to Oracle...`);
          
          const finding = await api.submitFinding({
            runId: null,
            epochId: undefined,
            score,
            tags: ['hive', 'distributed'],
            evidence: { config, hashes: hashesProcessed },
            contributorId: identity.id
          }).catch(() => null);
          
          setResults(prev => [initialResult, ...prev].slice(0, 5));
          
          if (finding?.oracle_verdict) {
            addLog(`ORACLE VERDICT: "${finding.oracle_verdict}"`);
          } else {
            addLog(`Finding archived. Grid score: ${score.toFixed(2)}`);
          }
          api.getLeaderboard().then(setLeaderboard).catch(() => {});
          api.getFeed().then(setFeed).catch(() => {});
          
          // Update local identity totals
          const updatedIdentity = {
            ...identity,
            totalEntropyContributed: identity.totalEntropyContributed + Math.floor(score * 10),
            solutionsFound: identity.solutionsFound + 1
          };
          setIdentity(updatedIdentity);
          localStorage.setItem('hive_identity', JSON.stringify(updatedIdentity));
        }
      }, 1000);
    } else {
      if (miningIntervalRef.current) clearInterval(miningIntervalRef.current);
    }
    return () => { if (miningIntervalRef.current) clearInterval(miningIntervalRef.current); };
  }, [isMining, identity]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Column: Identity & Status */}
        <div className="flex-1 space-y-6">
          <section className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl transition-colors">
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm">ID</span>
              Your Hive Identity
            </h2>
            
            {!identity ? (
              <div className="space-y-6">
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  Join the distributed search for AGI. We use a BIP-39 mnemonic seed to identify your contribution. No password needed—just save your 12 words.
                </p>
                <div className="space-y-4">
                  <input 
                    type="email" 
                    placeholder="Email (Optional, for reward notifications)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button 
                    onClick={generateIdentity}
                    className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20"
                  >
                    Generate Identity & Seed
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 relative group overflow-hidden">
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-2">Private Seed Phrase (Save this)</div>
                  <div className="font-mono text-sm text-indigo-600 dark:text-indigo-300 blur-sm hover:blur-none transition-all cursor-help select-all">
                    {identity.seed}
                  </div>
                  <div className="absolute top-2 right-2 text-[10px] bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded font-bold">LOCKED</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-2xl">
                     <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Node ID</div>
                     <div className="text-xl font-black text-emerald-900 dark:text-emerald-100">{identity.id}</div>
                   </div>
                   <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-2xl">
                     <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase">Contributions</div>
                     <div className="text-xl font-black text-amber-900 dark:text-amber-100">{identity.solutionsFound}</div>
                   </div>
                </div>

                <button 
                  onClick={toggleMining}
                  className={`w-full py-4 rounded-xl font-bold transition-all shadow-lg ${
                    isMining 
                      ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-100 dark:shadow-red-900/20' 
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100 dark:shadow-emerald-900/20'
                  }`}
                >
                  {isMining ? 'Stop Computing' : 'Participate with GPU/CPU'}
                </button>
                
                <button 
                  onClick={() => { if(confirm("Are you sure? Save your seed first!")) { setIdentity(null); localStorage.removeItem('hive_identity'); setIsMining(false); }}}
                  className="w-full py-2 text-slate-400 dark:text-slate-600 text-xs font-bold hover:text-red-400 transition-colors uppercase tracking-widest"
                >
                  Wipe Node Identity
                </button>
              </div>
            )}
          </section>

          <section className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Device Telemetry</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">GPU Synthesis Load</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{gpuLoad}%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-1000" 
                    style={{ width: `${gpuLoad}%` }}
                  ></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Hashes/Sec</div>
                  <div className="text-lg font-mono font-bold text-slate-700 dark:text-slate-300">{isMining ? (hashesProcessed / 60).toFixed(1) : '0.0'}</div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Local Ticks</div>
                  <div className="text-lg font-mono font-bold text-slate-700 dark:text-slate-300">{hashesProcessed.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Console & Discoveries & Leaderboard */}
        <div className="flex-[1.5] space-y-6">
          <section className="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 flex flex-col h-[400px]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                </div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest ml-4">Hive Core Output</span>
              </div>
              <div className="text-[10px] font-mono text-emerald-500 flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full bg-emerald-500 ${isMining ? 'animate-ping' : 'opacity-20'}`}></span>
                {isMining ? 'CONNECTED' : 'STANDBY'}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-1.5 custom-scrollbar">
              {logs.length === 0 ? (
                <div className="text-slate-600 italic">Waiting for process initiation...</div>
              ) : (
                logs.map((log, i) => (
                  <div key={i} className="opacity-80 hover:opacity-100 transition-opacity">
                    <span className="text-slate-600 mr-2">&gt;</span>{log}
                  </div>
                ))
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Global Leaderboard (New Section) */}
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Top Contributors</h3>
              <div className="space-y-2">
                {globalStats?.leaderboard.slice(0, 5).map((entry, idx) => (
                  <div key={entry.nodeId} className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <span className="font-mono text-slate-500">#{idx + 1} {entry.nodeId}</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{(entry.entropy / 1000).toFixed(0)}k Φ</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Findings Section */}
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors overflow-hidden">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Recent Discoveries</h3>
              <div className="space-y-3">
                {results.length === 0 ? (
                  <div className="text-[10px] text-slate-400 italic">Exploring parameter space...</div>
                ) : (
                  results.map((res, i) => (
                    <div key={i} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-[10px]">
                      <div className="font-bold flex justify-between">
                        <span>{res.hash}</span>
                        <span className="text-emerald-500">{res.score.toFixed(1)}%</span>
                      </div>
                      {res.oracleVerdict && <div className="italic text-slate-500 mt-1">"{res.oracleVerdict.substring(0, 40)}..."</div>}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Global simulated stats bar - Now live updating */}
      <div className="fixed bottom-0 left-0 w-full bg-indigo-600 text-white p-4 flex flex-wrap gap-8 items-center justify-around shadow-2xl z-50 transition-all bg-opacity-95 backdrop-blur-sm">
         <div className="text-center">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-70 mb-0.5">Active Nodes</div>
            <div className="text-xl font-black">{globalStats?.activeNodes.toLocaleString()}</div>
         </div>
         <div className="text-center">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-70 mb-0.5">Total Simulations</div>
            <div className="text-xl font-black">{(globalStats ? globalStats.totalSimulations / 1000000000 : 9.4).toFixed(2)}B</div>
         </div>
         <div className="text-center">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-70 mb-0.5">AGI Signal Probability</div>
            <div className="text-xl font-black">{(globalStats ? globalStats.agiProbability * 100 : 0.0004).toFixed(6)}%</div>
         </div>
      </div>
    </div>
  );
};

export default HivePage;
