
import React, { useState, useRef } from 'react';
import { VisualState } from '../types';
import { generateSpeech } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audio';

interface VisualizerProps {
  steps: VisualState[];
}

const Visualizer: React.FC<VisualizerProps> = ({ steps }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const step = steps[currentStep];

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsSpeaking(false);
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      stopAudio();
      return;
    }

    setIsSpeaking(true);
    try {
      const base64Audio = await generateSpeech(step.explanation);
      if (!base64Audio) {
        setIsSpeaking(false);
        return;
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const ctx = audioContextRef.current;
      const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => setIsSpeaking(false);
      
      sourceNodeRef.current = source;
      source.start();
    } catch (err) {
      console.error("Audio error:", err);
      setIsSpeaking(false);
    }
  };

  const handleStepChange = (newStep: number) => {
    stopAudio();
    setCurrentStep(newStep);
  };

  if (!step) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Visual Step: {step.label}</h3>
        <div className="flex gap-2">
          <button 
            disabled={currentStep === 0}
            onClick={() => handleStepChange(currentStep - 1)}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 transition-colors"
          >
            ← Previous
          </button>
          <span className="px-4 py-2 text-sm font-medium text-slate-500">
            {currentStep + 1} / {steps.length}
          </span>
          <button 
            disabled={currentStep === steps.length - 1}
            onClick={() => handleStepChange(currentStep + 1)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      <div className="min-h-[200px] flex flex-col items-center justify-center space-y-8 py-8">
        {/* Array Visualization */}
        <div className="flex gap-2 items-end">
          {step.data.map((item, idx) => {
            const isHighlighted = step.highlights.includes(idx);
            const activePointers = step.pointers.filter(p => p.index === idx);
            
            return (
              <div key={idx} className="relative flex flex-col items-center group">
                {/* Pointer Indicators */}
                <div className="absolute -top-12 flex flex-col items-center gap-1">
                  {activePointers.map((p) => (
                    <div key={p.name} className="flex flex-col items-center">
                       <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1 rounded uppercase whitespace-nowrap">{p.name}</span>
                       <div className="w-0.5 h-4 bg-indigo-400"></div>
                    </div>
                  ))}
                </div>

                <div 
                  className={`w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center border-2 rounded-lg text-lg font-bold transition-all duration-300
                    ${isHighlighted ? 'bg-indigo-500 text-white border-indigo-600 scale-110 shadow-lg' : 'bg-slate-50 text-slate-700 border-slate-200'}
                  `}
                >
                  {item}
                </div>
                <span className="mt-2 text-xs text-slate-400 font-mono">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-100 relative group/explanation">
        <div className="flex justify-between items-start mb-1">
          <h4 className="text-amber-800 font-semibold">Step Execution</h4>
          <button 
            onClick={handleSpeak}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${isSpeaking ? 'bg-amber-500 text-white animate-pulse' : 'bg-white text-amber-700 hover:bg-amber-100 border border-amber-200 shadow-sm'}`}
          >
            {isSpeaking ? (
              <>
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1zm0 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1zm0 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"></path></svg>
                Stop Narration
              </>
            ) : (
              <>
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 14.828a1 1 0 01-1.414 0L10 11.586l-3.243 3.242a1 1 0 11-1.414-1.414L8.586 10 5.343 6.757a1 1 0 011.414-1.414L10 8.414l3.243-3.242a1 1 0 111.414 1.414L11.414 10l3.243 3.243a1 1 0 010 1.415z" clipRule="evenodd"></path></svg>
                Listen to Explanation
              </>
            )}
          </button>
        </div>
        <p className="text-amber-900 leading-relaxed italic pr-12">"{step.explanation}"</p>
      </div>
    </div>
  );
};

export default Visualizer;
