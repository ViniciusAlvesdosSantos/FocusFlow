import React, { useMemo, useState } from 'react';
import { PieChart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDurationHuman } from '../utils/format';

interface StudySession {
  durationSeconds: number;
  taskId: string;
}

interface StudyTask {
  id: string;
  name: string;
  color?: string;
}

export interface SubjectBreakdownProps {
  sessions: StudySession[];
  tasks: StudyTask[];
  emptyMessage?: string;
  fallbackColor?: string;
}



function getTaskColor(task: StudyTask, fallbackIdx: number, fallbackColor: string) {
  if (task.color) return task.color + 'CC'; // add opacity for dark bg
  // fallback: cycle through orange spectrum or use custom fallback
  const oranges = [
    '#ff8800CC', '#ff9900CC', '#ffb300CC', '#ff6f00CC', '#ffa726CC', '#ff7043CC', '#ffb74dCC', '#ff9800CC', '#ffcc80CC', '#ffab40CC'
  ];
  if (fallbackColor) return fallbackColor + 'CC';
  return oranges[fallbackIdx % oranges.length];
}


export const SubjectBreakdown: React.FC<SubjectBreakdownProps> = ({ sessions, tasks, emptyMessage, fallbackColor }) => {
  const { t } = useTranslation();
  // For future: const [range, setRange] = useState<'all'>('all');
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);

  // Aggregate durations by taskId
  const { breakdown, totalSeconds, sortedTaskIds } = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sessions) {
      map.set(s.taskId, (map.get(s.taskId) || 0) + s.durationSeconds);
    }
    const arr = Array.from(map.entries());
    arr.sort((a, b) => b[1] - a[1]);
    const total = arr.reduce((sum, [, sec]) => sum + sec, 0);
    return {
      breakdown: arr,
      totalSeconds: total,
      sortedTaskIds: arr.map(([id]) => id),
    };
  }, [sessions]);

  if (!sessions.length || !breakdown.length || totalSeconds === 0) {
    return (
      <div className="bg-slate-900 border border-white/10 rounded-lg flex flex-col items-center justify-center py-12">
        <PieChart className="w-8 h-8 text-slate-600 mb-2" />
        <span className="text-slate-600 text-sm">{emptyMessage || t('subject_breakdown.empty')}</span>
      </div>
    );
  }

  // Map taskId to task
  const taskMap = useMemo(() => {
    const m = new Map<string, StudyTask>();
    tasks.forEach((t) => m.set(t.id, t));
    return m;
  }, [tasks]);

  // For color fallback
  const taskIdToIdx = Object.fromEntries(sortedTaskIds.map((id, i) => [id, i]));

  // Distribution Bar Segments
  let acc = 0;
  const segments = breakdown.map(([taskId, seconds], i) => {
    const percent = (seconds / totalSeconds) * 100;
    const color = getTaskColor(taskMap.get(taskId) || { id: taskId, name: 'Unknown' }, i, fallbackColor || '');
    const isHovered = hoveredTaskId === taskId;
    const style = {
      width: percent + '%',
      background: color,
      opacity: isHovered || hoveredTaskId === null ? 1 : 0.5,
      transition: 'opacity 0.2s',
      borderRadius: i === 0 ? '8px 0 0 8px' : i === breakdown.length - 1 ? '0 8px 8px 0' : undefined,
      height: '100%',
      cursor: 'pointer',
    };
    acc += percent;
    return <div key={taskId} style={style} title={taskMap.get(taskId)?.name || taskId} />;
  });

  return (
    <div className="bg-slate-900 border border-white/10 rounded-lg p-6">
      {/* Distribution Bar */}
      <div className="flex w-full h-4 mb-6 overflow-hidden rounded-lg" style={{ minHeight: 16 }}>
        {segments}
      </div>
      {/* Precision List */}
      <div className="space-y-2">
        {/* Header Row */}
        <div className="flex items-center gap-4 px-2 py-1 text-slate-500 text-xs font-mono">
          <span className="w-6 text-right">{t('subject_breakdown.rank')}</span>
          <span className="flex-1 truncate">{t('subject_breakdown.subject')}</span>
          <span className="min-w-[64px] text-right">{t('subject_breakdown.time')}</span>
          <span className="flex-1 ml-4">{t('subject_breakdown.share')}</span>
          <span className="w-10 text-right"></span>
        </div>
        {breakdown.map(([taskId, seconds], idx) => {
          const percent = totalSeconds ? (seconds / totalSeconds) * 100 : 0;
          const task = taskMap.get(taskId) || { id: taskId, name: 'Unknown' };
          const color = getTaskColor(task, taskIdToIdx[taskId], fallbackColor || '');
          const isHovered = hoveredTaskId === taskId;
          return (
            <div
              key={taskId}
              className={`flex items-center gap-4 px-2 py-1 rounded transition-colors ${isHovered ? 'bg-white/5' : 'hover:bg-white/5'}`}
              onMouseEnter={() => setHoveredTaskId(taskId)}
              onMouseLeave={() => setHoveredTaskId(null)}
            >
              <span className="w-6 text-right font-mono text-slate-300 text-xs">{idx + 1}</span>
              <span className="flex-1 truncate text-slate-100 text-sm">{task.name}</span>
              <span className="font-mono text-xs text-slate-200 min-w-[64px] text-right">{formatDurationHuman(seconds)}</span>
              <div className="flex-1 ml-4 h-2 bg-white/5 rounded overflow-hidden">
                <div
                  className="h-full rounded"
                  style={{
                    width: percent + '%',
                    background: color,
                    opacity: 0.9,
                    transition: 'width 0.3s',
                  }}
                />
              </div>
              <span className="w-10 text-right font-mono text-xs text-slate-400">{percent.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
