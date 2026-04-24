import React, { useEffect, useRef, useState, useMemo } from 'react';
import { SimState, Vector2D } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Battery as BatteryIcon, Hammer, ArrowRight, MousePointer2, Zap, Compass, Sparkles } from 'lucide-react';
import { QuizOverlay } from './QuizOverlay';
import RightHandRuleDiagram from './RightHandRuleDiagram';

interface SimulatorProps {
  state: SimState;
  setState: React.Dispatch<React.SetStateAction<SimState>>;
}

class Particle {
  x: number;
  y: number;
  z: number = 0; 
  angle: number = 0;
  targetAngle: number = 0;
  size: number = 1.5 + Math.random() * 2;
  alpha: number = 0;
  targetAlpha: number = 0;
  falling: boolean = false;

  constructor(canvasWidth: number, canvasHeight: number) {
    const r = Math.pow(Math.random(), 0.6) * Math.max(canvasWidth, canvasHeight) * 0.45;
    const a = Math.random() * Math.PI * 2;
    this.x = canvasWidth / 2 + Math.cos(a) * r;
    this.y = canvasHeight / 2 + Math.sin(a) * r;
    this.z = 100 + Math.random() * 100; // Start high up
  }

  update(wireCenter: Vector2D, currentIntensity: number, direction: 'forward' | 'reverse', phase: 'none' | 'scattered' | 'aligned', time: number) {
    const intensityFactor = currentIntensity / 100;
    const dirFactor = direction === 'forward' ? 1 : -1;
    
    const dx = this.x - wireCenter.x;
    const dy = this.y - wireCenter.y;
    const rSq = Math.max(dx * dx + dy * dy, 400); 
    const r = Math.sqrt(rSq);

    if (phase === 'none') {
        this.targetAlpha = 0;
        this.z = 100 + Math.random() * 100;
        this.falling = false;
    } else if (phase === 'scattered' && !this.falling) {
        this.falling = true;
        this.targetAlpha = 0.4 + Math.random() * 0.5;
    }

    // Smooth alpha
    this.alpha += (this.targetAlpha - this.alpha) * 0.1;

    // Falling animation
    if (this.falling && this.z > 0) {
        this.z -= 5 + Math.random() * 5;
        if (this.z < 0) this.z = 0;
        this.angle += 0.2; // spin while falling
    }

    if (phase === 'scattered' && this.z <= 0) {
        // Just tiny random jitters
        this.angle += (Math.random() - 0.5) * 0.01;
        return;
    }

    if (phase === 'aligned' && this.z <= 0) {
        // Aligned phase
        const theoreticalAngle = Math.atan2(dy, dx) - (Math.PI / 2) * dirFactor;
        
        if (currentIntensity === 0) {
          this.angle += (Math.random() - 0.5) * 0.02;
          return;
        }

        const strength = (intensityFactor * 50) / r;
        this.targetAngle = theoreticalAngle + (Math.random() - 0.5) * (0.5 / (strength + 0.1));

        let diff = this.targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        
        // Faster alignment tap
        this.angle += diff * Math.min(strength * 0.4, 0.4);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.alpha <= 0.01) return;
    ctx.save();
    // Parallax effect for z
    const scale = 1 + this.z * 0.02;
    ctx.translate(this.x, this.y - this.z);
    ctx.scale(scale, scale);
    ctx.rotate(this.angle);
    
    // Filament styling
    ctx.fillStyle = `rgba(30, 41, 59, ${this.alpha})`;
    ctx.shadowBlur = this.z > 0 ? 10 : 2;
    ctx.shadowColor = `rgba(0,0,0,${this.alpha * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.size, this.size * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export const Simulator: React.FC<SimulatorProps> = ({ state, setState }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [dragInfo, setDragInfo] = useState<{ id: string; type: 'compass' | 'battery' } | null>(null);
  const startTime = useRef(Date.now());
  const [handAnim, setHandAnim] = useState<{type: 'sprinkle' | 'tap', x: number, y: number} | null>(null);

  useEffect(() => {
    if (dimensions.width > 0 && particlesRef.current.length === 0) {
      const count = 2500; // Cinematic density
      const particles: Particle[] = [];
      for (let i = 0; i < count; i++) {
        particles.push(new Particle(dimensions.width, dimensions.height));
      }
      particlesRef.current = particles;
    }
  }, [dimensions]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    const observer = new ResizeObserver(updateSize);
    if (containerRef.current) observer.observe(containerRef.current);
    updateSize();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const now = Date.now();
      const time = now - startTime.current;
      const { width, height } = dimensions;
      if (width === 0) return;

      const centerX = width / 2;
      const centerY = height / 2;
      const wireY = centerY;

      // Dark cinematic background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      // Subtle Grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = (time * 0.01) % 40; x < width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = (time * 0.01) % 40; y < height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      // Cinematic Cardboard Plate
      const plateSize = Math.min(width, height) * 0.8;
      
      const plateGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, plateSize);
      plateGradient.addColorStop(0, '#f8fafc');
      plateGradient.addColorStop(1, '#e2e8f0');
      
      ctx.fillStyle = plateGradient;
      ctx.shadowBlur = 80; 
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.roundRect(centerX - plateSize / 2, centerY - plateSize / 2, plateSize, plateSize, 24);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Plate Border
      ctx.strokeStyle = '#cbd5e1'; 
      ctx.lineWidth = 4;
      ctx.stroke();

      // Cinematic Glowing Field Lines
      if (state.currentIntensity > 0 && state.filingPhase !== 'none') {
        const lineCount = 7;
        const maxR = plateSize * 0.45;
        const dirFactor = state.direction === 'forward' ? 1 : -1;
        const intensityAlpha = state.currentIntensity / 100;
        
        ctx.globalCompositeOperation = 'screen';
        
        for (let i = 1; i <= lineCount; i++) {
          const baseR = (i / lineCount) * maxR;
          // Slight pulse
          const pulse = Math.sin(time * 0.003 + i) * 2;
          const r = baseR + pulse;
          
          const alpha = (0.4 - (i / lineCount) * 0.25) * intensityAlpha;
          
          // Outer Glow
          ctx.strokeStyle = `rgba(6, 182, 212, ${alpha * 0.5})`;
          ctx.lineWidth = 8;
          ctx.beginPath(); ctx.arc(centerX, centerY, r, 0, Math.PI * 2); ctx.stroke();
          
          // Core Line
          ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(centerX, centerY, r, 0, Math.PI * 2); ctx.stroke();

          // Animated Arrows along the lines
          const arrowCount = i + 2; // More arrows on outer rings
          const arrowSpeed = 0.001 * dirFactor * (1 + intensityAlpha);
          const arrowAngleOffset = -(time * arrowSpeed) % (Math.PI * 2);
          for (let a = 0; a < arrowCount; a++) {
            const angle = arrowAngleOffset + (a / arrowCount) * Math.PI * 2;
            const ax = centerX + Math.cos(angle) * r;
            const ay = centerY + Math.sin(angle) * r;
            ctx.save();
            ctx.translate(ax, ay);
            ctx.rotate(angle - (Math.PI / 2) * dirFactor);
            ctx.fillStyle = `rgba(16, 185, 129, ${alpha + 0.5})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#10b981';
            ctx.beginPath(); ctx.moveTo(0,-5); ctx.lineTo(12,0); ctx.lineTo(0,5); ctx.fill();
            ctx.restore();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // Circuit Pathway (Glowing when active)
      const circuitY = 80;
      if (state.wiresConnected) {
          ctx.strokeStyle = state.currentIntensity > 0 ? '#38bdf8' : '#334155';
          ctx.shadowBlur = state.currentIntensity > 0 ? 15 : 0;
          ctx.shadowColor = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(centerX - 240, wireY);
          ctx.lineTo(centerX - 240, circuitY);
          ctx.lineTo(centerX - 70, circuitY);
          ctx.moveTo(centerX + 70, circuitY);
          ctx.lineTo(centerX + 240, circuitY);
          ctx.lineTo(centerX + 240, wireY);
          ctx.stroke();
          ctx.shadowBlur = 0;
      } else if (state.batteryInPlace) {
          // Drawing broken connecting wires waiting to be connected
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(centerX - 240, wireY);
          ctx.lineTo(centerX - 240, circuitY + 40);
          ctx.moveTo(centerX - 70, circuitY);
          ctx.lineTo(centerX - 120, circuitY);
          
          ctx.moveTo(centerX + 70, circuitY);
          ctx.lineTo(centerX + 120, circuitY);
          ctx.moveTo(centerX + 240, wireY);
          ctx.lineTo(centerX + 240, circuitY + 40);
          ctx.stroke();
      }

      // Battery Slot & Battery
      if (state.wireInPlace && !state.batteryInPlace) {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(centerX - 50, circuitY - 25, 100, 50, 8); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.beginPath(); ctx.roundRect(centerX - 50, circuitY - 25, 100, 50, 8); ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DROP BATTERY', centerX, circuitY + 5);
        
        // Pulse animation for drop zone if task not done
        if (!state.tasks.battery) {
            const pulseAlpha = (Math.sin(time * 0.005) + 1) * 0.2;
            ctx.fillStyle = `rgba(56, 189, 248, ${pulseAlpha})`;
             ctx.beginPath(); ctx.roundRect(centerX - 55, circuitY - 30, 110, 60, 10); ctx.fill();
        }
      } else if (state.batteryInPlace) {
        // High-Quality Battery
        ctx.shadowBlur = 20; ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(centerX - 50, circuitY - 25, 100, 50, 8); ctx.fill();
        ctx.shadowBlur = 0;
        
        const batGrad = ctx.createLinearGradient(centerX - 50, 0, centerX + 50, 0);
        batGrad.addColorStop(0, '#1e293b'); batGrad.addColorStop(0.5, '#334155'); batGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = batGrad;
        ctx.beginPath(); ctx.roundRect(centerX - 50, circuitY - 25, 100, 50, 8); ctx.fill();
        
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(centerX - 48, circuitY - 23, 20, 46);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Inter", sans-serif';
        ctx.fillText(state.direction === 'forward' ? '+   9V   -' : '-   9V   +', centerX + 10, circuitY + 5);
      }

      // Smart Switch
      ctx.strokeStyle = state.currentIntensity > 0 ? '#38bdf8' : '#cbd5e1'; 
      ctx.lineWidth = 4; 
      ctx.beginPath();
      if (state.currentIntensity > 0) {
        ctx.moveTo(centerX + 70, circuitY); ctx.lineTo(centerX + 110, circuitY);
      } else {
        ctx.moveTo(centerX + 70, circuitY); ctx.lineTo(centerX + 110, circuitY - 30);
      }
      ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath();
      ctx.arc(centerX + 70, circuitY, 6, 0, Math.PI * 2); ctx.arc(centerX + 120, circuitY, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = state.currentIntensity > 0 ? '#38bdf8' : '#cbd5e1'; ctx.beginPath();
      ctx.arc(centerX + 70, circuitY, 3, 0, Math.PI * 2); ctx.arc(centerX + 120, circuitY, 3, 0, Math.PI * 2); ctx.fill();

      // Iron Filings rendering
      particlesRef.current.forEach(p => {
        p.update({ x: centerX, y: centerY }, state.currentIntensity, state.direction, state.filingPhase, time);
        p.draw(ctx);
      });

      // The Copper Wire (Cinematic rendering)
      if (!state.wireInPlace) {
         ctx.setLineDash([6, 6]);
         ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
         ctx.lineWidth = 2;
         ctx.beginPath(); ctx.moveTo(centerX - 350, wireY); ctx.lineTo(centerX + 350, wireY); ctx.stroke();
         ctx.setLineDash([]);
         ctx.fillStyle = '#94a3b8';
         ctx.font = 'bold 12px "Inter", sans-serif';
         ctx.textAlign = 'center';
         ctx.fillText('PLACE COPPER ROD', centerX, wireY - 10);
         
         // Pulse drop zone
         if (!state.tasks.rod) {
             const pulseAlpha = (Math.sin(time * 0.005) + 1) * 0.2;
             ctx.fillStyle = `rgba(234, 88, 12, ${pulseAlpha})`;
             ctx.fillRect(centerX - 350, wireY - 10, 700, 20);
         }
      } else {
          ctx.shadowBlur = 30;
          ctx.shadowColor = state.currentIntensity > 0 ? 'rgba(234, 88, 12, 0.4)' : 'rgba(0,0,0,0.5)';
          
          const wireGradient = ctx.createLinearGradient(0, wireY - 12, 0, wireY + 12);
          wireGradient.addColorStop(0, '#78350f'); 
          wireGradient.addColorStop(0.3, '#f59e0b'); 
          wireGradient.addColorStop(0.5, '#fcd34d'); // Highlight
          wireGradient.addColorStop(0.7, '#ea580c');
          wireGradient.addColorStop(1, '#78350f');
          ctx.fillStyle = wireGradient;
          ctx.fillRect(centerX - 350, wireY - 8, 700, 16);
          ctx.shadowBlur = 0;
    
          // Moving Electrons/Current
          if (state.currentIntensity > 0) {
            const spacing = 60;
            const speed = time * 0.2 * (state.currentIntensity / 100) * (state.direction === 'forward' ? 1 : -1);
            const offset = speed % spacing;
            
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'white';
            for (let x = centerX - 350 + offset; x < centerX + 350; x += spacing) {
              if (x < centerX - 350 || x > centerX + 350) continue;
              ctx.beginPath();
              if (state.direction === 'forward') {
                 ctx.moveTo(x, wireY-4); ctx.lineTo(x+10, wireY); ctx.lineTo(x, wireY+4);
              } else {
                 ctx.moveTo(x, wireY-4); ctx.lineTo(x-10, wireY); ctx.lineTo(x, wireY+4);
              }
              ctx.fill();
            }
            ctx.shadowBlur = 0;
          }
      }

      // Compasses
      state.compasses.forEach(c => {
        const cx = c.x * width;
        const cy = c.y * height;
        const distDx = cx - centerX;
        const distDy = cy - centerY;
        const dirFactor = state.direction === 'forward' ? 1 : -1;
        
        // Target angle calculation
        const targetAngle = state.currentIntensity > 0 
          ? Math.atan2(distDy, distDx) - (Math.PI / 2) * dirFactor
          : 0;

        // Save target in object to animate smoothly
        if (c.currentAngle === undefined) c.currentAngle = 0;
        
        let diff = targetAngle - c.currentAngle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        c.currentAngle += diff * 0.1;

        ctx.save(); ctx.translate(cx, cy);
        
        // Beautiful compass rendering
        ctx.shadowBlur = 20; ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0,0, 26, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        
        // Glass reflection
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(-8, -8, 8, 0, Math.PI*2); ctx.fill();
        
        ctx.shadowBlur = 5; ctx.shadowColor = 'rgba(0,0,0,0.2)';
        ctx.rotate(c.currentAngle);
        
        // Needle
        ctx.beginPath(); ctx.moveTo(0,-20); ctx.lineTo(6,0); ctx.lineTo(-6,0); ctx.fillStyle = '#ef4444'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(0,20); ctx.lineTo(6,0); ctx.lineTo(-6,0); ctx.fillStyle = '#0f172a'; ctx.fill();
        // Pin
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0,0,3,0,Math.PI*2); ctx.fill();
        
        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationRef.current);
  }, [dimensions, state]);

  // Drag and Drop Logic
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('toolType');
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / dimensions.width;
    const y = (e.clientY - rect.top) / dimensions.height;

    const centerX = 0.5;
    const centerY = 0.5;

    if (type === 'rod') {
      const dist = Math.abs(y - centerY); // horizontal line check
      if (dist < 0.15) {
        setState(s => ({ ...s, wireInPlace: true, tasks: { ...s.tasks, rod: true } }));
      }
    } else if (type === 'battery') {
      const circuitY = 70 / dimensions.height;
      const dist = Math.sqrt((x - centerX) ** 2 + (y - circuitY) ** 2);
      if (dist < 0.15) {
        setState(s => ({ ...s, batteryInPlace: true, tasks: { ...s.tasks, battery: true } }));
      }
    } else if (type === 'shaker') {
       const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
       if (dist < 0.3) {
          // Trigger hand scattering animation locally
          setHandAnim({ type: 'sprinkle', x: e.clientX - rect.left, y: e.clientY - rect.top });
          setTimeout(() => {
              setHandAnim(null);
              setState(s => ({ ...s, filingPhase: 'scattered', tasks: { ...s.tasks, sprinkle: true } }));
          }, 1500);
       }
    } else if (type === 'compass') {
      const newCompass = { id: `compass-${Date.now()}`, x, y };
      setState(s => {
        const newList = [...s.compasses, newCompass];
        return {
          ...s, 
          compasses: newList, 
          tasks: { ...s.tasks, compass: s.tasks.compass || newList.length >= 2 }
        };
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / dimensions.width;
    const py = (e.clientY - rect.top) / dimensions.height;

    // Check for compass drag
    const found = state.compasses.find(c => {
        const cx = typeof c.x === 'number' ? c.x : parseFloat(c.x);
        const cy = typeof c.y === 'number' ? c.y : parseFloat(c.y);
      const dx = (cx - px) * dimensions.width;
      const dy = (cy - py) * dimensions.height;
      return Math.sqrt(dx*dx + dy*dy) < 30;
    });

    if (found) {
      setDragInfo({ id: found.id, type: 'compass' });
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } else if (state.tasks.activate && !state.tasks.tap) {
      setHandAnim({ type: 'tap', x: e.clientX - rect.left, y: e.clientY - rect.top });
      setTimeout(() => {
          setHandAnim(null);
          setState(s => ({
              ...s,
              filingPhase: s.currentIntensity > 0 ? 'aligned' : 'scattered',
              tasks: { ...s.tasks, tap: true }
          }));
      }, 1200);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragInfo) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / dimensions.width;
    const py = (e.clientY - rect.top) / dimensions.height;

    if (dragInfo.type === 'compass') {
      setState(s => ({
        ...s,
        compasses: s.compasses.map(c => c.id === dragInfo.id ? { ...c, x: px, y: py } : c)
      }));
    }
  };

  return (
    <div 
        ref={containerRef} 
        className="w-full h-full relative overflow-hidden bg-slate-900"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
    >
      <QuizOverlay state={state} setState={setState} />
      
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDragInfo(null)}
        className="block absolute inset-0 cursor-crosshair"
      />
      
      {/* Cinematic Hand Animations */}
      <AnimatePresence>
        {handAnim && handAnim.type === 'sprinkle' && (
            <motion.div 
               initial={{ y: -50, x: 50, opacity: 0 }}
               animate={{ y: 0, x: 0, opacity: 1, rotate: [0, -15, 15, -15, 0] }}
               exit={{ opacity: 0 }}
               transition={{ duration: 1.5, rotate: { repeat: 3, duration: 0.3 } }}
               className="absolute z-30 pointer-events-none"
               style={{ left: handAnim.x - 32, top: handAnim.y - 32 }}
            >
                <div className="text-amber-500 drop-shadow-2xl opacity-90"><Sparkles className="w-16 h-16 fill-current" /></div>
            </motion.div>
        )}
        {handAnim && handAnim.type === 'tap' && (
            <motion.div 
               initial={{ y: -60, scale: 1.5, opacity: 0, rotate: 0 }}
               animate={{ 
                 y: 0, 
                 scale: 1, 
                 opacity: 1,
                 rotate: [0, -30, 0, -30, 0, -30, 0]
               }}
               exit={{ opacity: 0 }}
               transition={{ duration: 1.2 }}
               className="absolute z-30 pointer-events-none origin-bottom-right"
               style={{ left: handAnim.x - 32, top: handAnim.y - 32 }}
            >
                <Hammer className="w-16 h-16 text-purple-500 transform rotate-45 drop-shadow-xl" strokeWidth={1.5} fill="#e9d5ff" />
            </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
          {state.currentIntensity > 0 && (
              <motion.div 
                 initial={{ opacity: 0, x: 50 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: 50 }}
                 className="absolute top-4 right-4 z-20 pointer-events-none"
              >
                 <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-700 shadow-xl flex flex-col items-center">
                    <h3 className="text-amber-400 font-bold capitalize tracking-wide text-xs mb-1.5 text-center">Right Hand Rule</h3>
                    <div className="w-16 h-16 bg-slate-800/50 rounded-lg p-1 border border-slate-600 shadow-inner">
                        <RightHandRuleDiagram direction={state.direction} />
                    </div>
                    <p className="text-slate-300 text-[9px] mt-1.5 text-center font-medium max-w-[100px] leading-tight">
                        Thumb: {state.direction === 'forward' ? 'Up' : 'Down'} <br/> Fingers: Field
                    </p>
                 </div>
              </motion.div>
          )}
      </AnimatePresence>

      {/* Cinematic Lab Subtitle System */}
      <AnimatePresence mode="wait">
        <motion.div 
            key={`step-${Object.values(state.tasks).filter(Boolean).length}`}
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-none z-20 flex flex-col items-center"
        >
          <div className="bg-slate-900/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-slate-700 shadow-2xl flex items-center gap-3">
             {!state.tasks.rod ? (
                 <>
                   <div className="p-2 bg-orange-500/20 rounded-xl text-orange-400 animate-pulse"><div className="w-5 h-1 bg-current rounded-full" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 1: Drag the <strong className="text-orange-400">Copper Rod</strong> to the board.</span>
                 </>
             ) : !state.tasks.battery ? (
                 <>
                   <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400 animate-pulse"><BatteryIcon className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 2: Drag the <strong className="text-blue-400">Battery</strong> to the circuit.</span>
                 </>
             ) : !state.tasks.connect ? (
                 <>
                   <div className="p-2 bg-cyan-500/20 rounded-xl text-cyan-400 animate-pulse"><MousePointer2 className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 3: Click <strong className="text-cyan-400">Connect Circuit</strong> to wire them.</span>
                 </>
             ) : !state.tasks.sprinkle ? (
                 <>
                   <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400 animate-pulse"><Sparkles className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 4: Drag <strong className="text-amber-400">Iron Filings</strong> over the board.</span>
                 </>
             ) : !state.tasks.activate ? (
                 <>
                   <div className="p-2 bg-emerald-500/20 rounded-xl text-emerald-400 animate-pulse"><Zap className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 5: Increase <strong className="text-emerald-400">Intensity</strong> to close switch.</span>
                 </>
             ) : !state.tasks.tap ? (
                 <>
                   <div className="p-2 bg-purple-500/20 rounded-xl text-purple-400 animate-pulse"><Hammer className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 6: Click anywhere on the board to <strong className="text-purple-400">TAP</strong>.</span>
                 </>
             ) : !state.tasks.compass ? (
                 <>
                   <div className="p-2 bg-rose-500/20 rounded-xl text-rose-400 animate-pulse"><Compass className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Step 7: Drag <strong className="text-rose-400">2 Compasses</strong> onto field.</span>
                 </>
             ) : (
                 <>
                   <div className="p-2 bg-white/20 rounded-xl text-white"><ArrowRight className="w-5 h-5" /></div>
                   <span className="text-white font-medium tracking-wide text-base whitespace-nowrap">Lab Complete! Take the <strong className="text-white">Quiz</strong>.</span>
                 </>
             )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* On-Canvas Cinematic Action Buttons */}
      <div className="absolute right-8 bottom-28 flex flex-col gap-4 z-20">
        <AnimatePresence>
          {state.tasks.battery && state.tasks.rod && !state.tasks.connect && (
             <motion.button
                initial={{ opacity: 0, scale: 0.8, x: 50 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 50 }}
                onClick={() => setState(s => ({ ...s, wiresConnected: true, tasks: { ...s.tasks, connect: true } }))}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-cyan-500 text-cyan-950 px-6 py-4 rounded-2xl shadow-2xl font-bold capitalize tracking-wide flex items-center gap-3 border-2 border-cyan-300 pointer-events-auto"
             >
                 <ArrowRight className="w-5 h-5" /> Connect Circuit
             </motion.button>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
};
