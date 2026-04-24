import React from 'react';

const RightHandRuleDiagram: React.FC<{ direction: 'forward' | 'reverse' }> = ({ direction }) => {
  const isUp = direction === 'forward';
  
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg overflow-visible">
      <defs>
          <linearGradient id="vertWireGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="30%" stopColor="#f59e0b" />
              <stop offset="60%" stopColor="#fcd34d" />
              <stop offset="85%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
      </defs>

      {/* Field Lines (Back part) - behind the wire */}
      <path d="M 15,50 A 35,12 0 0,1 85,50" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 3" opacity="0.4" />
      
      {/* 3D Wire - Vertical */}
      <rect x="42" y="5" width="16" height="90" rx="3" fill="url(#vertWireGrad)" />
      
      {/* Current Arrow inside Wire */}
      {isUp ? (
        <path d="M 50,30 L 50,15 M 50,15 L 45,22 M 50,15 L 55,22" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />
      ) : (
        <path d="M 50,70 L 50,85 M 50,85 L 45,78 M 50,85 L 55,78" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />
      )}
      
      {/* Field Lines (Front part) - over the wire */}
      <path d="M 15,50 A 35,12 0 0,0 85,50" fill="none" stroke="#0ea5e9" strokeWidth="3" opacity="0.9" />
      
      {/* Direction Arrows on Field Lines */}
      {isUp ? (
         // Counter-clockwise
         <path d="M 85,50 L 80,45 M 85,50 L 90,45" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : (
         // Clockwise
         <path d="M 15,50 L 10,55 M 15,50 L 20,55" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}

      {/* Clean Abstract Hand */}
      <g transform={isUp ? "translate(50, 60)" : "translate(50, 40) rotate(180)"}>
          {/* Main Palm/Fingers Block crossing the wire */}
          <path d="M -15,-8 C 5,-12 20,-5 25,10 C 25,25 5,30 -15,25 C -25,22 -25,-5 -15,-8 Z" fill="#fdb396" stroke="#c05c3b" strokeWidth="1.5" />
          
          {/* Thumb Pointing Up/Down */}
          <path d="M 12,-5 C 15,-25 8,-35 0,-35 C -5,-35 -8,-30 -5,-20 C -2,-10 -5,0 -5,0" fill="#fdb396" stroke="#c05c3b" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M 0,-30 C 2,-30 4,-26 2,-20" stroke="#c05c3b" strokeWidth="1" fill="none" />
          
          {/* Finger Lines (Wrapping Front) */}
          <path d="M 22,10 C 0,5 -15,10 -20,12" stroke="#c05c3b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M 23,16 C 0,11 -15,16 -20,18" stroke="#c05c3b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M 20,22 C 0,17 -13,21 -18,23" stroke="#c05c3b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>

      {/* Labels */}
      <text x="30" y={isUp ? "15" : "92"} fontSize="14" fill="white" fontWeight="900" textAnchor="middle">I</text>
      <text x={isUp ? "90" : "10"} y={isUp ? "66" : "42"} fontSize="14" fill="#0ea5e9" fontWeight="900" textAnchor="middle">B</text>
    </svg>
  );
}

export default RightHandRuleDiagram;
