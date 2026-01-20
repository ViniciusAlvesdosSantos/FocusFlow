import React from 'react';
import { Play, Pause, Square, Maximize2, Activity } from 'lucide-react';
import { formatTime } from '../utils/format';
import { StudyTask } from '../types';
import { useTranslation } from 'react-i18next';

interface TimerDisplayProps {
  isActive: boolean;
  elapsedSeconds: number;
  remainingSeconds: number;
  activeTask: StudyTask | null;
  onToggle: () => void;
  onStop: () => void;
  onMaximize?: () => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  isActive,
  elapsedSeconds,
  remainingSeconds,
  activeTask,
  onToggle,
  onStop,
  onMaximize,
}) => {
  const { t } = useTranslation();
  if (!activeTask) return null;

  const totalSeconds = elapsedSeconds + remainingSeconds;
  const progress = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-3xl z-50 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
      {/* DESIGN NOTE: 
         We moved from a full-width bar to a "Floating Island." 
         This feels more modern and less intrusive than a footer bar.
      */}
      <div className="relative bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-black/50">
        
        {/* Progress Line - Subtle & Precise */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-slate-800">
          <div
            className="h-full bg-[var(--color-orange-dark)] transition-all duration-1000 ease-linear shadow-[0_0_10px_var(--color-orange-dark)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between px-6 py-4 gap-6">
          
          {/* LEFT: Context (Task) */}
          <div className="flex flex-col flex-1 min-w-0 border-r border-white/5 pr-6">
            <div className="flex items-center gap-2 mb-1">
              <span className={`flex h-2 w-2 rounded-full transition-colors duration-300 ${isActive ? 'bg-[var(--color-orange-dark)] shadow-[0_0_8px_var(--color-orange-dark)]' : 'bg-slate-500'}`} />
              <span className="text-[10px] uppercase tracking-[0.15em] font-bold text-slate-400">
                {isActive ? t('timer.active') : t('timer.paused')}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h3 className="text-white font-medium text-lg truncate" title={activeTask.name}>
                {activeTask.name}
              </h3>
            </div>
          </div>

          {/* CENTER: The Data (Time) */}
          <div className="flex flex-col items-center justify-center min-w-[140px]">
            <span className={`text-5xl font-mono font-medium tracking-tight tabular-nums transition-colors duration-300 ${isActive ? 'text-white' : 'text-slate-400'}`}>
              {formatTime(remainingSeconds)}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <Activity size={12} className="text-[var(--color-teal-dark)]" />
              <span className="text-xs font-medium text-[var(--color-teal-dark)]">
                {t('timer.total')}: {formatTime(totalSeconds)}
              </span>
            </div>
          </div>

          {/* RIGHT: The Action (Controls) */}
          <div className="flex items-center gap-3 pl-6 border-l border-white/5">
             {onMaximize && (
              <button
                onClick={onMaximize}
                className="group p-2.5 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all"
                title={t('timer.maximize')}
              >
                <Maximize2 size={18} className="transition-transform group-hover:scale-110" />
              </button>
            )}
            
            <button
              onClick={onStop}
              className="group p-2.5 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
              title={t('timer.stop')}
            >
              <Square size={18} fill="currentColor" className="opacity-80 transition-transform group-hover:scale-110" />
            </button>

            <button
              onClick={onToggle}
              className={`
                h-12 w-12 flex items-center justify-center rounded-xl shadow-lg transition-all transform hover:scale-105 active:scale-95
                ${isActive 
                  ? 'bg-slate-700 text-white hover:bg-slate-600 ring-1 ring-white/10' 
                  : 'bg-[var(--color-orange-dark)] text-white hover:brightness-110 shadow-[0_0_15px_-3px_var(--color-orange-dark)]'
                }
              `}
              title={isActive ? t('timer.pause') : t('timer.start')}
            >
              {isActive ? (
                <Pause size={22} fill="currentColor" />
              ) : (
                <Play size={22} fill="currentColor" className="ml-1" />
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};