import React, { useState } from 'react';
import { SimState } from '../types';
import { motion } from 'motion/react';
import { Award } from 'lucide-react';

interface QuizProps {
    state: SimState;
    setState: React.Dispatch<React.SetStateAction<SimState>>;
}

const QUESTIONS = [
    {
        q: "If the current flows FORWARD (Left to Right) on this wire, the magnetic field beneath the wire points:",
        options: ["Into the screen", "Out of the screen", "To the left", "To the right"],
        answer: 1 // Out of the screen (Right Hand Rule: thumb right, fingers curl out from bottom)
    },
    {
        q: "What happens to the magnetic field strength if you move the compass further from the wire?",
        options: ["It increases", "It stays the same", "It decreases", "It reverses direction"],
        answer: 2 // It decreases
    },
    {
        q: "According to the Right-Hand Thumb Rule, what does your thumb represent?",
        options: ["Magnetic Field Direction", "Current Direction", "Compass North", "Battery Voltage"],
        answer: 1 // Current Direction
    }
];

export const QuizOverlay: React.FC<QuizProps> = ({ state, setState }) => {
    const [currentQ, setCurrentQ] = useState(0);
    const [selected, setSelected] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [localScore, setLocalScore] = useState(0);

    if (state.quizStatus === 'locked' || state.quizStatus === 'unlocked') return null;

    if (state.quizStatus === 'completed') {
        return (
            <div className="absolute inset-x-0 top-10 flex justify-center pointer-events-none z-50">
                <motion.div initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-yellow-900 px-8 py-4 rounded-2xl flex items-center gap-4 shadow-2xl border-4 border-yellow-200">
                    <Award className="w-10 h-10 text-white drop-shadow-sm" />
                    <div>
                        <p className="font-bold capitalize tracking-wide text-sm text-yellow-900">Lab Mastered!</p>
                        <p className="text-xl font-black text-white">{state.stars} / 10 Stars Earned</p>
                    </div>
                </motion.div>
            </div>
        );
    }

    const handleAnswer = () => {
        if (selected === null) return;
        const correct = selected === QUESTIONS[currentQ].answer;
        if (correct) setLocalScore(s => s + 1);
        
        setShowResult(true);
        setTimeout(() => {
            if (currentQ < QUESTIONS.length - 1) {
                setCurrentQ(c => c + 1);
                setSelected(null);
                setShowResult(false);
            } else {
                setState(s => ({ ...s, quizStatus: 'completed', quizScore: localScore + (correct ? 1 : 0) }));
            }
        }, 1500);
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6 pointer-events-auto">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
                <div className="bg-purple-600 p-6 text-white text-center relative shadow-inner">
                    <h2 className="text-xl font-bold tracking-wide capitalize flex items-center justify-center gap-2">
                        <Award className="w-5 h-5 text-amber-300" /> Final Assessment
                    </h2>
                    <p className="text-purple-200 text-xs font-bold mt-2 capitalize tracking-wide">Question {currentQ + 1} of {QUESTIONS.length}</p>
                </div>
                <div className="p-8">
                    <p className="text-lg font-bold text-slate-800 mb-6 leading-snug">{QUESTIONS[currentQ].q}</p>
                    <div className="flex flex-col gap-3">
                        {QUESTIONS[currentQ].options.map((opt, i) => {
                            const isCorrect = i === QUESTIONS[currentQ].answer;
                            const isSelected = selected === i;
                            let btnClass = "border-slate-200 hover:border-purple-400 hover:bg-purple-50 text-slate-700 bg-white";
                            
                            if (showResult) {
                                if (isCorrect) btnClass = "border-emerald-500 bg-emerald-50 text-emerald-700";
                                else if (isSelected) btnClass = "border-red-500 bg-red-50 text-red-700";
                                else btnClass = "border-slate-100 opacity-40 bg-slate-50";
                            } else if (isSelected) {
                                btnClass = "border-purple-500 bg-purple-50 text-purple-700 ring-4 ring-purple-100";
                            }

                            return (
                                <button 
                                    key={i} 
                                    disabled={showResult}
                                    onClick={() => setSelected(i)}
                                    className={`p-4 rounded-xl border-2 text-left font-bold transition-all shadow-sm ${btnClass}`}
                                >
                                    {opt}
                                </button>
                            );
                        })}
                    </div>
                    <button 
                        disabled={selected === null || showResult}
                        onClick={handleAnswer}
                        className="mt-8 w-full py-4 bg-purple-600 text-white text-sm font-bold capitalize tracking-wide rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform active:scale-[0.98]"
                    >
                        {showResult ? 'Checking...' : 'Submit Answer'}
                    </button>
                    <p className="text-center text-xs text-slate-400 capitalize font-bold mt-4 tracking-wide">
                        Hint: Use the lab observations
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
