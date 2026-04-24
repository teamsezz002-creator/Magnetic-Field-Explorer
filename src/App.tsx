/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Simulator } from './components/Simulator';
import { SimState } from './types';
import { Battery, Star } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<SimState>({
    currentIntensity: 0,
    direction: 'forward',
    filingPhase: 'none',
    wireInPlace: false,
    batteryInPlace: false,
    wiresConnected: false,
    compasses: [],
    tasks: {
      rod: false,
      battery: false,
      connect: false,
      sprinkle: false,
      activate: false,
      tap: false,
      compass: false,
    },
    stars: 0,
    quizStatus: 'locked',
    quizScore: 0,
  });

  useEffect(() => {
    let newStars = 0;
    const t = state.tasks;
    if (t.rod) newStars++;
    if (t.battery) newStars++;
    if (t.connect) newStars++;
    if (t.sprinkle) newStars++;
    if (t.activate) newStars++;
    if (t.tap) newStars++;
    if (t.compass) newStars++;
    newStars += state.quizScore;
    
    let newStatus = state.quizStatus;
    if (t.rod && t.battery && t.connect && t.sprinkle && t.activate && t.tap && t.compass && state.quizStatus === 'locked') {
         newStatus = 'unlocked';
    }

    if (newStars !== state.stars || newStatus !== state.quizStatus) {
        setState(s => ({ ...s, stars: newStars, quizStatus: newStatus }));
    }
  }, [state.tasks, state.quizScore, state.quizStatus, state.stars]);

  return (
    <div id="magnetic-field-explorer" className="h-screen w-screen overflow-hidden bg-slate-50 flex flex-col font-sans select-none">
      {/* Header */}
      <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Battery className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-800 tracking-tight capitalize">Magnetic Field Explorer</h1>
            <p className="text-xs text-slate-500 font-medium">Chapter 12: Electromagnetism</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 shadow-sm rounded-full">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span className="text-sm font-black text-amber-600">{state.stars}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full border border-slate-200">
            <div className={`w-2.5 h-2.5 rounded-full ${state.currentIntensity > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-semibold text-slate-600">
              CIRCUIT: {state.currentIntensity > 0 ? 'LIVE' : 'OPEN'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: Controls */}
        <aside className="w-80 border-r border-slate-200 bg-white p-6 flex flex-col gap-8 shadow-[1px_0_10px_rgba(0,0,0,0.02)] z-10">
          <Sidebar state={state} setState={setState} />
        </aside>

        {/* Right Panel: Simulation */}
        <section className="flex-1 relative bg-slate-50 overflow-hidden">
          <Simulator state={state} setState={setState} />
        </section>
      </main>
    </div>
  );
}
