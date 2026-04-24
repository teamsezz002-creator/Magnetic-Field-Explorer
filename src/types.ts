export type FilingPhase = 'none' | 'scattered' | 'aligned';
export type QuizStatus = 'locked' | 'unlocked' | 'active' | 'completed';

export interface SimState {
    currentIntensity: number; 
    direction: 'forward' | 'reverse';
    filingPhase: FilingPhase;
    wireInPlace: boolean;
    batteryInPlace: boolean;
    wiresConnected: boolean;
    compasses: { id: string; x: number; y: number }[];
    tasks: {
        rod: boolean;
        battery: boolean;
        connect: boolean;
        sprinkle: boolean;
        activate: boolean;
        tap: boolean;
        compass: boolean;
    };
    stars: number;
    quizStatus: QuizStatus;
    quizScore: number;
}

export interface Vector2D {
    x: number;
    y: number;
}
