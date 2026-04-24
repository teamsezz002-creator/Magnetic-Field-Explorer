import React from 'react';
import { SimState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Repeat, Layers, BookOpen, Battery as BatteryIcon, Compass, Hammer, Star } from 'lucide-react';
import RightHandRuleDiagram from './RightHandRuleDiagram';

interface SidebarProps {
  state: SimState;
  setState: React.Dispatch<React.SetStateAction<SimState>>;
}

export const Sidebar: React.FC<SidebarProps> = ({ state, setState }) => {
  const handleDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('toolType', type);
  };

  const TASKS_DATA = [
    { id: 'rod',      label: '1. Place Copper Rod', isQuiz: false },
    { id: 'battery',  label: '2. Place Battery', isQuiz: false },
    { id: 'connect',  label: '3. Connect Circuit', isQuiz: false },
    { id: 'sprinkle', label: '4. Sprinkle Filings', isQuiz: false },
    { id: 'activate', label: '5. Power On', isQuiz: false },
    { id: 'tap',      label: '6. Tap Board', isQuiz: false },
    { id: 'compass',  label: '7. Verify Field', isQuiz: false },
    { id: 'quiz',     label: '8. Final Quiz', isQuiz: true },
  ];

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-2 custom-scrollbar pb-6">
      {/* Task List */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 capitalize tracking-wide flex items-center justify-between">
          <span>Lab Objectives</span>
          <span className="text-amber-500 flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" /> {state.stars}/10 Stars
          </span>
        </h3>
        <div className="flex flex-col gap-2">
          {TASKS_DATA.map((task) => {
            let done = false;
            if (task.isQuiz) {
              done = state.quizStatus === 'completed';
            } else {
              done = state.tasks[task.id as keyof typeof state.tasks];
            }
            
            return (
              <div key={task.id} className="flex items-center gap-3">
                <div className={`p-1 rounded-full transition-colors ${done ? (task.isQuiz ? 'bg-purple-100 text-purple-600' : 'bg-amber-100 text-amber-500') : 'bg-slate-100 text-slate-300'}`}>
                  <Star className="w-3 h-3 fill-current" />
                </div>
                <span className={`text-[11px] font-bold ${done ? 'text-slate-800' : 'text-slate-400'}`}>
                  {task.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Toolbox */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <h3 className="text-xs font-bold text-slate-400 capitalize tracking-wide mb-3 flex items-center gap-2">
          <Layers className="w-3 h-3" />
          Lab Toolbox
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Copper Rod Tool */}
          <div 
            draggable={!state.wireInPlace} 
            onDragStart={(e) => handleDragStart(e, 'rod')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-grab active:cursor-grabbing transition-all ${
              state.wireInPlace ? 'bg-slate-100 border-slate-200 opacity-50' : 'bg-white border-orange-200 hover:border-orange-400 hover:shadow-md'
            }`}
          >
            <div className={`p-2 rounded-lg ${state.wireInPlace ? 'bg-slate-100 text-slate-400' : 'bg-orange-100 text-orange-600'}`}>
              <div className="w-5 h-1 bg-current rounded-full" />
            </div>
            <span className="text-[10px] font-bold text-slate-600">Copper Rod</span>
          </div>

          {/* Battery Tool */}
          <div 
            draggable={!state.batteryInPlace} 
            onDragStart={(e) => handleDragStart(e, 'battery')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-grab active:cursor-grabbing transition-all ${
              state.batteryInPlace ? 'bg-slate-100 border-slate-200 opacity-50' : 'bg-white border-blue-200 hover:border-blue-400 hover:shadow-md'
            }`}
          >
            <div className={`p-2 rounded-lg ${state.batteryInPlace ? 'bg-slate-100 text-slate-400' : 'bg-blue-100 text-blue-600'}`}>
              <BatteryIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-600">Battery</span>
          </div>
          
          {/* Iron Filings Shaker */}
          <div 
            draggable={state.wiresConnected} 
            onDragStart={(e) => handleDragStart(e, 'shaker')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-grab active:cursor-grabbing transition-all ${
              !state.wiresConnected ? 'bg-slate-100 border-slate-200 opacity-50' : 'bg-white border-amber-200 hover:border-amber-400 hover:shadow-md'
            }`}
          >
            <div className={`p-2 rounded-lg ${!state.wiresConnected ? 'bg-slate-100 text-slate-400' : 'bg-amber-100 text-amber-600'}`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-600 text-center leading-tight">Iron<br/>Filings</span>
          </div>

          {/* Compass Tool */}
          <div 
            draggable 
            onDragStart={(e) => handleDragStart(e, 'compass')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-grab active:cursor-grabbing transition-all bg-white border-emerald-200 hover:border-emerald-400 hover:shadow-md`}
          >
            <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-600">Compass</span>
          </div>
        </div>
      </div>

      {/* Lab Actions */}
      <div className="flex flex-col gap-3">
        {state.quizStatus === 'unlocked' && (
          <button
            onClick={() => setState(s => ({ ...s, quizStatus: 'active' }))}
            className="flex items-center gap-3 p-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors font-bold capitalize tracking-wide justify-center shadow-lg"
          >
            Start Quiz
          </button>
        )}
        {state.quizStatus === 'completed' && (
          <button
            onClick={() => setState(s => ({ ...s, quizStatus: 'active' }))}
            className="flex items-center gap-3 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-bold capitalize tracking-wide justify-center shadow-lg"
          >
            Review Quiz
          </button>
        )}
      </div>

      {/* Control Panel (Only if battery is in place) */}
      <AnimatePresence>
        {state.batteryInPlace && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
          >
            {/* Current Intensity */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 capitalize tracking-wide">Intensity</label>
                <span className="text-sm font-mono font-bold text-blue-600 italic">{state.currentIntensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={state.currentIntensity}
                onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setState(s => ({
                        ...s,
                        currentIntensity: val,
                        tasks: { ...s.tasks, activate: s.tasks.activate || val >= 50 }
                    }));
                }}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Direction Switch */}
            <div className="flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-400 capitalize tracking-wide">Polarity</label>
              <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  onClick={() => setState({ ...state, direction: 'forward' })}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold transition-all ${
                    state.direction === 'forward' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  FORWARD
                </button>
                <button
                  onClick={() => setState({ ...state, direction: 'reverse' })}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold transition-all ${
                    state.direction === 'reverse' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  REVERSE
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
