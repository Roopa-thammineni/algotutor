
import React from 'react';
import { ProblemAnalysis, Approach } from '../types';

interface AnalysisViewProps {
  analysis: ProblemAnalysis;
  approaches: Approach[];
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis, approaches }) => {
  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">The Challenge</h2>
        <p className="text-slate-600 leading-relaxed mb-6">{analysis.restatement}</p>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              Key Observations
            </h3>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4 text-sm">
              {analysis.keyObservations.map((obs, i) => (
                <li key={i}>{obs}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              The Toolbox
            </h3>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-sm text-slate-700">
                <span className="font-bold text-indigo-600">Recommended:</span> {analysis.recommendedDataStructure}
              </p>
              <p className="text-xs text-slate-500 mt-1">{analysis.constraintsInterpretation}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Strategy Comparison */}
      <div className="grid md:grid-cols-2 gap-4">
        {approaches.map((app, i) => (
          <div key={i} className={`p-6 rounded-xl border-2 ${app.isOptimized ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
            <div className="flex justify-between items-start mb-2">
              <h3 className={`font-bold text-lg ${app.isOptimized ? 'text-indigo-800' : 'text-slate-700'}`}>
                {app.name}
              </h3>
              <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${app.isOptimized ? 'bg-indigo-600 text-white' : 'bg-slate-400 text-white'}`}>
                {app.complexity}
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {app.visualConcept}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisView;
