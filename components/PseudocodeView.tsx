
import React from 'react';
import { PseudocodeStep } from '../types';

interface PseudocodeViewProps {
  steps: PseudocodeStep[];
}

const PseudocodeView: React.FC<PseudocodeViewProps> = ({ steps }) => {
  return (
    <div className="bg-slate-900 rounded-xl shadow-xl overflow-hidden">
      <div className="px-4 py-2 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Logic & Visual Sync</span>
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/30"></div>
          <div className="w-3 h-3 rounded-full bg-amber-500/30"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500/30"></div>
        </div>
      </div>
      <div className="p-4 space-y-1">
        {steps.map((s, idx) => (
          <div key={idx} className={`group flex flex-col md:flex-row md:items-center gap-2 p-2 rounded transition-colors ${s.isHighlighted ? 'bg-indigo-500/20 border-l-4 border-indigo-500' : 'hover:bg-slate-800'}`}>
            <div className="flex-1">
               <code className="text-indigo-300 font-mono text-sm block">{s.line}</code>
            </div>
            <div className="flex-1">
              <span className="text-[10px] text-slate-500 italic block">
                ✨ Animation Hint: {s.visualEffect}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PseudocodeView;
