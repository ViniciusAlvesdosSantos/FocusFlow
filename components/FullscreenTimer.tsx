import React from 'react';
import { Pause, Play, Minimize2, X } from 'lucide-react';
import { formatTime } from '../utils/format';
import { StudyTask } from '../types';
import { useTranslation } from 'react-i18next';

interface FullscreenTimerProps {
  isActive: boolean;
  elapsedSeconds: number;
  remainingSeconds: number;
  activeTask: StudyTask | null;
  onToggle: () => void;
  onClose: () => void;
}

export const FullscreenTimer: React.FC<FullscreenTimerProps> = ({
  isActive,
  elapsedSeconds,
  remainingSeconds,
  activeTask,
  onToggle,
  onClose,
}) => {
  const { t } = useTranslation();
  if (!activeTask) return null;

  const totalSeconds = elapsedSeconds + remainingSeconds;
  const progress = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
  
  // Design Decision: We override specific task colors to maintain Brand consistency in Zen Mode.
  // The 'Orange' is the only accent color allowed here to prevent visual fatigue.
  const circumference = 2 * Math.PI * 140; // Larger radius for immersive feel
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  const isComplete = remainingSeconds === 0 && elapsedSeconds > 0;

  return (
    <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col items-center justify-center animate-in fade-in duration-700 font-sans">
      
      {/* 1. Subtle Texture: Adds depth without noise */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none" />

      {/* 2. Top Right Actions: Minimal & out of the way */}
      <div className="absolute top-8 right-8 flex gap-4">
        <button
          onClick={onClose}
          className="group flex items-center gap-2 px-4 py-2 rounded-full text-slate-500 hover:text-white hover:bg-white/5 transition-all duration-300"
        >
          <span className="text-xs font-medium tracking-widest opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
            MINIMIZE
          </span>
          <Minimize2 size={20} className="opacity-70 group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {/* 3. The Monolith: Main Centerpiece */}
      <div className="relative flex flex-col items-center justify-center scale-100 md:scale-110 lg:scale-125 transition-transform duration-700">
        
        {/* The Task Label (Eyebrow) */}
        <div className={`mb-12 text-center transition-opacity duration-500 ${isActive ? 'opacity-50' : 'opacity-100'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5">
            <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[var(--color-orange-dark)] animate-pulse' : 'bg-slate-500'}`} />
            <span className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase">
              {activeTask.name}
            </span>
          </div>
        </div>

        {/* The Geometric Timer */}
        <div className="relative w-[320px] h-[320px]">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 320 320">
            {/* Track (Background Ring) - Very faint */}
            <circle
              cx="160"
              cy="160"
              r="140"
              fill="none"
              stroke="#1e293b" // slate-800
              strokeWidth="2"
            />
            
            {/* Progress Ring - Thin, Orange, Elegant */}
            <circle
              cx="160"
              cy="160"
              r="140"
              fill="none"
              stroke="var(--color-orange-dark)"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear shadow-[0_0_15px_var(--color-orange-dark)]"
              style={{ filter: 'drop-shadow(0 0 8px rgba(249, 115, 22, 0.4))' }}
            />
          </svg>

          {/* The Digits */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
             {isComplete ? (
               <div className="text-center animate-in zoom-in duration-500">
                 <span className="block text-6xl mb-2">✨</span>
                 <span className="text-2xl font-light text-white tracking-widest uppercase">{t('timer.complete')}</span>
               </div>
             ) : (
               <div className="flex flex-col items-center">
                 <span className="text-[5.5rem] leading-none font-light tracking-tighter text-white font-mono tabular-nums select-none">
                    {formatTime(remainingSeconds)}
                 </span>
                 <span className="text-sm font-medium text-slate-500 mt-4 tracking-widest uppercase">
                   {isActive ? t('timer.focusing') : t('timer.paused')}
                 </span>
               </div>
             )}
          </div>
        </div>

        {/* 4. The Controls: Detached from the ring, floating below */}
        <div className="mt-16 flex items-center gap-8">
           <button 
             onClick={onToggle}
             className={`
               group relative flex items-center justify-center w-20 h-20 rounded-full transition-all duration-500
               ${isActive 
                 ? 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white border border-white/5' 
                 : 'bg-[var(--color-orange-dark)] text-white hover:scale-105 shadow-[0_0_40px_-10px_var(--color-orange-dark)]'
               }
             `}
           >
             {isActive ? (
               <Pause size={32} fill="currentColor" className="opacity-80" />
             ) : (
               <Play size={32} fill="currentColor" className="ml-1" />
             )}
           </button>
        </div>

      </div>

      {/* 5. Footer Info */}
      <div className="absolute bottom-8 text-slate-600 text-xs tracking-widest font-mono opacity-60">
        {formatTime(elapsedSeconds)} {t('timer.elapsed')}
      </div>

    </div>
  );
};