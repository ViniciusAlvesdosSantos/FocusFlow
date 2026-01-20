import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { StudySession, StudyTask } from '../types';
import { formatDurationHuman } from '../utils/format';

interface CalendarViewProps {
  sessions: StudySession[];
  tasks: StudyTask[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ sessions, tasks }) => {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = useState(new Date());

  // --- CALENDAR LOGIC ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

  // Generate the grid array in blocks of 10 days per row
  const calendarGrid = useMemo(() => {
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({ day: i, fullDate: dateStr });
    }
    // Split into blocks of 10
    const blocks: { day: number|null, fullDate: string|null }[][] = [];
    for (let i = 0; i < days.length; i += 10) {
      blocks.push(days.slice(i, i + 10));
    }
    return blocks;
  }, [year, month, daysInMonth]);

  // --- DATA MAPPING ---
  const getDayData = (dateStr: string | null) => {
    if (!dateStr) return { minutes: 0, intensity: 0 };

    const daySessions = sessions.filter(s => s.date === dateStr);
    const totalSeconds = daySessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);
    const minutes = Math.floor(totalSeconds / 60);

    // Intensity Scale (The "Heat" of the brand)
    let intensity = 0;
    if (minutes > 0) intensity = 1;      // Light
    if (minutes > 45) intensity = 2;     // Medium
    if (minutes > 120) intensity = 3;    // High
    if (minutes > 240) intensity = 4;    // Ultra

    return { minutes, intensity, count: daySessions.length };
  };

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const monthNames = [
    t('calendar.month_0', 'January'),
    t('calendar.month_1', 'February'),
    t('calendar.month_2', 'March'),
    t('calendar.month_3', 'April'),
    t('calendar.month_4', 'May'),
    t('calendar.month_5', 'June'),
    t('calendar.month_6', 'July'),
    t('calendar.month_7', 'August'),
    t('calendar.month_8', 'September'),
    t('calendar.month_9', 'October'),
    t('calendar.month_10', 'November'),
    t('calendar.month_11', 'December'),
  ];

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
      {/* Streak Title above month */}
      <div className="px-6 pt-6 pb-2">
        <h3 className="text-lg font-bold text-white mb-2">{t('calendar.streak_title')} 🔥 </h3>
      </div>
      {/* HEADER toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800/60 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
            <CalendarIcon size={18} />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg tracking-tight">
              {monthNames[month]} <span className="text-slate-500 font-normal">{year}</span>
            </h2>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button onClick={handleNextMonth} className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* GRID CONTAINER */}
      <div className="p-6">
        
        {/* The Calendar Grid in blocks of 10 */}
        <div className="flex flex-col gap-2">
          {calendarGrid.map((block, blockIdx) => (
            <div key={blockIdx} className="grid grid-cols-10 gap-2">
              {block.map((cell, index) => {
                const { minutes, intensity } = getDayData(cell.fullDate);
                const isToday = cell.fullDate === new Date().toISOString().split('T')[0];
                const getBackground = (level: number) => {
                  switch (level) {
                    case 0: return 'bg-slate-900/50 hover:bg-slate-800';
                    case 1: return 'bg-orange-950/30 border-orange-900/20';
                    case 2: return 'bg-orange-900/40 border-orange-800/40';
                    case 3: return 'bg-orange-700/30 border-orange-600/50';
                    case 4: return 'bg-[var(--color-orange-dark)] text-white shadow-[0_0_20px_-5px_var(--color-orange-dark)] border-transparent';
                    default: return '';
                  }
                };
                const getTextColor = (level: number) => {
                  if (level === 4) return 'text-white font-bold';
                  return 'text-slate-400 group-hover:text-slate-200';
                };
                return (
                  <div
                    key={cell.fullDate}
                    className={`
                      group relative h-24 rounded-xl border border-slate-800/60 p-2 transition-all duration-300
                      flex flex-col justify-between cursor-pointer hover:border-slate-600 hover:shadow-lg hover:-translate-y-1
                      ${getBackground(intensity)}
                      ${isToday ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-950 z-10' : ''}
                    `}
                  >
                    {/* Date Number */}
                    <span className={`text-sm ${getTextColor(intensity)}`}>
                      {cell.day}
                    </span>
                    {/* Content inside the day */}
                    {minutes > 0 && (
                      <div className="flex items-end gap-1">
                        {intensity === 4 ? (
                          <div className="w-full text-center">
                            <span className="text-xs font-bold">★ {formatDurationHuman(minutes)}</span>
                          </div>
                        ) : (
                          <>
                            <div className={`text-xs font-medium ${intensity === 3 ? 'text-orange-200' : 'text-slate-500'}`}>
                              {minutes}m
                            </div>
                            {/* Tiny bar chart viz */}
                            <div className="flex-1 flex gap-[2px] h-1 mb-1 opacity-60">
                              <div className={`h-full w-full rounded-full ${intensity >= 1 ? 'bg-orange-500' : 'bg-transparent'}`} />
                              <div className={`h-full w-full rounded-full ${intensity >= 2 ? 'bg-orange-500' : 'bg-transparent'}`} />
                              <div className={`h-full w-full rounded-full ${intensity >= 3 ? 'bg-orange-500' : 'bg-transparent'}`} />
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    {/* Invisible Overlay for Detail (Optional) */}
                    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors rounded-xl" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      
      {/* FOOTER Summary */}
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Clock size={14} />
            <span>{t('calendar.total_this_month', 'Total this month')}: <span className="text-slate-300 font-mono font-medium">
               {Math.floor(
                 calendarGrid
                   .flat()
                   .reduce((acc, cell) => acc + (getDayData(cell.fullDate).minutes || 0), 0) / 60
               )}h
            </span></span>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-800 border border-slate-600"></div> 0m</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-900/50 border border-orange-800"></div> &lt;1h</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500 border border-orange-400"></div> 2h+</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[var(--color-orange-dark)] shadow-[0_0_8px_var(--color-orange-dark)]"></div> 4h+</div>
          </div>
        </div>
    </div>
  );
};