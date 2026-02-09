
import React, { useState, useEffect } from 'react';
import { AppStatus, DSAResponse, User } from './types';
import { analyzeProblem } from './services/geminiService';
import Visualizer from './components/Visualizer';
import AnalysisView from './components/AnalysisView';
import PseudocodeView from './components/PseudocodeView';
import AuthView from './components/AuthView';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [data, setData] = useState<DSAResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for saved session
  useEffect(() => {
    const saved = localStorage.getItem('algotutor_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem('algotutor_user');
      }
    }
  }, []);

  const handleAuthSuccess = (userData: User) => {
    setUser(userData);
    localStorage.setItem('algotutor_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('algotutor_user');
    setData(null);
    setStatus(AppStatus.IDLE);
    setInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setStatus(AppStatus.LOADING);
    setError(null);
    try {
      const result = await analyzeProblem(input);
      setData(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError('Failed to analyze the problem. Please check your backend connection.');
      setStatus(AppStatus.ERROR);
    }
  };

  if (!user) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { setStatus(AppStatus.IDLE); setData(null); }}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110">
              <span className="text-white font-black text-xl italic">A</span>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-emerald-600">
              AlgoTutor Pro
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-slate-900 text-sm font-bold">
                {user.username}
              </span>
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-tighter">Premium Learner</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all uppercase tracking-wider"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 pb-24 w-full">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Paste a LeetCode problem below.</h2>
          <p className="text-slate-600 max-w-2xl mx-auto mb-8">
            Get an instant visual breakdown including intuition, step-by-step animations, and strategy comparisons.
          </p>
          <form onSubmit={handleSubmit} className="relative max-w-3xl mx-auto">
            <textarea
              className="w-full p-4 pr-32 rounded-3xl border-2 border-slate-200 bg-white shadow-xl shadow-slate-200/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all min-h-[140px] outline-none"
              placeholder="e.g. Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={status === AppStatus.LOADING}
            />
            <button
              type="submit"
              disabled={status === AppStatus.LOADING || !input.trim()}
              className="absolute bottom-6 right-6 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {status === AppStatus.LOADING ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Analyzing...
                </>
              ) : 'Visualize Solution'}
            </button>
          </form>
        </div>

        {status === AppStatus.LOADING && (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
               <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
            <h3 className="text-2xl font-bold text-slate-800">Gemini is thinking...</h3>
            <p className="text-slate-500 max-w-sm text-center mt-2">Breaking down data structures and complexity for your visual learning journey.</p>
          </div>
        )}

        {status === AppStatus.ERROR && (
          <div className="max-w-lg mx-auto bg-white border border-red-100 p-8 rounded-3xl text-center shadow-xl shadow-red-100/20">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Analysis Failed</h3>
            <p className="text-slate-600 mb-6">{error}</p>
            <button 
              onClick={() => setStatus(AppStatus.IDLE)} 
              className="bg-slate-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-slate-800 transition-colors"
            >
              Back to Input
            </button>
          </div>
        )}

        {status === AppStatus.SUCCESS && data && (
          <div className="grid lg:grid-cols-12 gap-8 items-start animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="lg:col-span-8 space-y-8">
              <Visualizer steps={data.steps} />
              <AnalysisView analysis={data.analysis} approaches={data.approaches} />
            </div>
            <div className="lg:col-span-4 space-y-8 lg:sticky lg:top-24">
              <PseudocodeView steps={data.pseudocode} />
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                   <span className="text-xl">💡</span>
                   <h4 className="font-bold text-emerald-900">Expert Tip</h4>
                </div>
                <p className="text-sm text-emerald-800/80 leading-relaxed font-medium">
                  Use the <span className="text-emerald-950 font-bold">"Listen to Explanation"</span> button in the visualizer to hear me talk through the logic. Combined with the pseudocode highlights, this is the fastest way to build algorithmic intuition.
                </p>
              </div>
            </div>
          </div>
        )}

        {status === AppStatus.IDLE && (
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            {[
              { icon: '🎯', title: 'Focus on Intuition', desc: 'No more memorizing. Understand the "why" behind every pointer move and swap.' },
              { icon: '✨', title: 'AI Narrated Steps', desc: 'A professional AI tutor explains the logic of each step in plain English.' },
              { icon: '⚡', title: 'Complexity Visualized', desc: 'Directly compare Brute Force vs Optimized approaches to see speed in action.' }
            ].map((feature, i) => (
              <div key={i} className="group bg-white p-8 rounded-3xl border border-slate-100 text-center shadow-lg shadow-slate-200/30 hover:shadow-indigo-100 transition-all duration-300 hover:-translate-y-1">
                <span className="text-5xl block mb-6 transition-transform group-hover:scale-110">{feature.icon}</span>
                <h4 className="font-bold text-slate-900 mb-3 text-lg">{feature.title}</h4>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-100 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
               <span className="text-slate-500 font-bold text-xs italic">A</span>
            </div>
            <span className="font-bold text-slate-400 text-sm tracking-tight">AlgoTutor Pro</span>
          </div>
          <p className="text-slate-400 text-xs">
            Built with Gemini 3 Pro & React. Optimized for educational excellence.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
