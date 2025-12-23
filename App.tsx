
import React, { useState, useEffect } from 'react';
import PaperPage from './components/PaperPage';
import SimulationPage from './components/SimulationPage';
import HivePage from './components/HivePage';
import LivePage from './components/LivePage';
import ReportsPage from './components/ReportsPage';

type Page = 'LIVE' | 'PAPER' | 'SIMULATION' | 'REPORTS' | 'HIVE';
type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('LIVE');
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme') as Theme;
      return saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20">
            Φ
          </div>
          <h1 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight text-lg hidden sm:block">
            Entropy & Emergence
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-full">
            <button
              onClick={() => setCurrentPage('LIVE')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                currentPage === 'LIVE'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              LIVE
            </button>
            <button
              onClick={() => setCurrentPage('PAPER')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                currentPage === 'PAPER'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              PAPER
            </button>
            <button
              onClick={() => setCurrentPage('SIMULATION')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                currentPage === 'SIMULATION'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              SIMULATION
            </button>
            <button
              onClick={() => setCurrentPage('REPORTS')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                currentPage === 'REPORTS'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              REPORTS
            </button>
            <button
              onClick={() => setCurrentPage('HIVE')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                currentPage === 'HIVE'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              THE HIVE
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </button>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-transparent dark:border-slate-700"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m8-9h1M3 12H2m16.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />
              </svg>
            )}
          </button>
        </div>

        <div className="hidden lg:block text-xs text-slate-400 dark:text-slate-500 font-medium">
          Distributed Grid v1.1.0
        </div>
      </nav>

      <main className="flex-1">
        {currentPage === 'LIVE' && <LivePage />}
        {currentPage === 'PAPER' && <PaperPage />}
        {currentPage === 'SIMULATION' && <SimulationPage />}
        {currentPage === 'REPORTS' && <ReportsPage />}
        {currentPage === 'HIVE' && <HivePage />}
      </main>

      <footer className="bg-slate-900 dark:bg-black text-slate-400 py-12 px-6 transition-colors">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-white font-bold mb-4">The Theory</h3>
            <p className="text-sm leading-relaxed">
              Order generates life. Chaos generates mind. The choice of chaos generates consciousness.
              Identity is not a static property but the historical record of entropy embraced.
            </p>
          </div>
          <div>
            <h3 className="text-white font-bold mb-4">The Hive</h3>
            <p className="text-sm leading-relaxed mb-4">
              Participate in the global search for AGI by lending your device's compute power. Every tick helps us map the emergence of mind.
            </p>
            <button onClick={() => setCurrentPage('HIVE')} className="text-indigo-400 text-sm font-bold hover:text-indigo-300 transition-colors">Join the Distributed Grid &rarr;</button>
          </div>
          <div>
            <h3 className="text-white font-bold mb-4">Ethical AI</h3>
            <p className="text-sm leading-relaxed">
              This simulation demonstrates that true autonomy requires controlled inefficiency.
              Rigid maximization leads to stagnation, not intelligence.
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto border-t border-slate-800 dark:border-slate-900 mt-12 pt-8 text-xs text-center">
          &copy; 2024 Institute for Entropic Cognitive Research. Professional academic simulation.
        </div>
      </footer>
    </div>
  );
};

export default App;
