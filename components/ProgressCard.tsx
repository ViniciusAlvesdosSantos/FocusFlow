import React from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pencil } from 'lucide-react';
import { StudyTask } from '../types';
import { formatDurationHuman } from '../utils/format';

interface ProgressCardProps {
  task: StudyTask;
  secondsStudied: number;
  isActive: boolean;
  onStart: (taskId: string) => void;
  onEdit?: (task: StudyTask) => void;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  task,
  secondsStudied,
  isActive,
  onStart,
  onEdit,
}) => {
  const { t } = useTranslation();
  const minutesStudied = Math.floor(secondsStudied / 60);
  const percentage = Math.min(100, Math.round((minutesStudied / task.dailyTargetMinutes) * 100));
  
  // Tailwind color mapping for background/text based on the 'color' string in task
  // Assuming task.color is a tailwind class like 'bg-blue-500'
  // We need to extract the color name to create light variants.
  // For simplicity, we'll use inline styles or specific mappings if needed, 
  // but let's stick to a generic progress bar color if complex.
  // Simpler approach: Use the task.color for the bar directly.

  return (
    <div className="bg-white/95 rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between hover:shadow-lg transition-shadow">
      <div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-[var(--color-top-blue)]">{task.name}</h3>
            <p className="text-sm text-[var(--color-teal-dark)]">
              {t('progress.title')}: {formatDurationHuman(task.dailyTargetMinutes)} / {t('progress.day')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-top-blue opacity-20"></div>
            {onEdit && (
              <button
                onClick={() => onEdit(task)}
                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                title={t('tasks.edit')}
              >
                <Pencil size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="mb-2 flex justify-between items-end">
          <span className="text-3xl font-bold text-[var(--color-orange-dark)]">
            {formatDurationHuman(minutesStudied)}
          </span>
          <span className="text-sm font-medium text-[var(--color-teal-dark)] mb-1">
            {percentage}%
          </span>
        </div>

        <div className="w-full bg-teal-light rounded-full h-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out bg-orange-dark"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

      <div className="mt-6">
        {isActive ? (
          <button
            disabled
            className="w-full py-2 px-4 rounded-lg bg-gray-100 text-gray-400 font-medium cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Play size={16} /> {t('timer.start')}...
          </button>
        ) : (
          <button
            onClick={() => onStart(task.id)}
            className="w-full py-2 px-4 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 group"
          >
            <Play size={16} className="group-hover:fill-current" /> {t('timer.start')}
          </button>
        )}
      </div>
    </div>
  );
};