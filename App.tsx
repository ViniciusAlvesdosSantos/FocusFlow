import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import {
  LayoutDashboard,
  Calendar,
  Settings,
  BrainCircuit,
  Plus,
  Trash2,
  X,
  Pencil,
} from "lucide-react";
import { StudyTask, StudySession, AppView, TimerState } from "./types";
import { generateId, getTodayDateString } from "./utils/format";
import { TimerDisplay } from "./components/TimerDisplay";
import { FullscreenTimer } from "./components/FullscreenTimer";
import { ProgressCard } from "./components/ProgressCard";
import { Assistant } from "./components/Assistant";
import { CalendarView } from "./components/CalendarHeatmap";
import LanguageSwitcher from "./components/LanguageSwitcher";
import {
  getTasks,
  saveTasks,
  getSessions,
  saveSessions,
  getTimerState,
  saveTimerState,
} from "./services/firestoreService";
import { getAuth } from "firebase/auth";

// Default tasks for a new user
const DEFAULT_TASKS: StudyTask[] = [
  {
    id: "1",
    name: "Programming Logic",
    dailyTargetMinutes: 120,
    color: "bg-blue-500",
  },
  {
    id: "2",
    name: "Mathematics",
    dailyTargetMinutes: 120,
    color: "bg-emerald-500",
  },
  {
    id: "3",
    name: "English Literature",
    dailyTargetMinutes: 120,
    color: "bg-purple-500",
  },
];

function App() {
  const { t } = useTranslation();
  // -- State --
  const [tasks, setTasks] = useState<StudyTask[]>(DEFAULT_TASKS);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [isLoading, setIsLoading] = useState(true);
  const auth = getAuth();
  // Timer State
  const [timerState, setTimerState] = useState<TimerState>({
    isActive: false,
    activeTaskId: null,
    elapsedSeconds: 0,
    startTime: null,
    taskDurationMinutes: null,
  });

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskGoal, setNewTaskGoal] = useState(120);
  const [isFullscreenTimer, setIsFullscreenTimer] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  // Track if the sync was user-initiated
  const [showSyncStatus, setShowSyncStatus] = useState(false);

  // Delete Confirmation State
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  // -- Effects --
  
  // Load data from Firestore on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [firestoreTasks, firestoreSessions, firestoreTimerState] = await Promise.all([
          getTasks(),
          getSessions(),
          getTimerState(),
        ]);

        if (firestoreTasks.length > 0) {
          setTasks(firestoreTasks);
        }
        if (firestoreSessions.length > 0) {
          setSessions(firestoreSessions);
        }
        if (firestoreTimerState) {
          setTimerState(firestoreTimerState);
        }
      } catch (error: any) {
        console.error('❌ Erro ao carregar dados:', error);
        
        // Se for erro de conexão, mostra mensagem mais amigável
        if (error.code === 'unavailable' || error.message?.includes('offline')) {
          console.warn('⚠️ Firebase offline - Verifique: 1) Internet, 2) Firestore ativado no console');
        }
        
        setSyncStatus('error');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);


  // Helper to trigger sync with feedback
  const syncWithFeedback = async (type: 'tasks' | 'sessions' | 'timer', data: any) => {
    setShowSyncStatus(true);
    setSyncStatus('syncing');
    try {
      if (type === 'tasks') await saveTasks(data);
      if (type === 'sessions') await saveSessions(data);
      if (type === 'timer') await saveTimerState(data);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
    }
  };

  // Only sync on user CRUD actions
  const handleSaveTask = () => {
    if (!newTaskName.trim()) return;

    if (editingTask) {
      setTasks(
        tasks.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                name: newTaskName,
                dailyTargetMinutes: newTaskGoal,
              }
            : t,
        ),
      );
      syncWithFeedback('tasks', tasks.map((t) =>
        t.id === editingTask.id
          ? {
              ...t,
              name: newTaskName,
              dailyTargetMinutes: newTaskGoal,
            }
          : t,
      ));
    } else {
      const colors = [
        "bg-orange-500",
        "bg-pink-500",
        "bg-cyan-500",
        "bg-lime-500",
      ];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newTask: StudyTask = {
        id: generateId(),
        name: newTaskName,
        dailyTargetMinutes: newTaskGoal,
        color: randomColor,
      };
      setTasks([...tasks, newTask]);
      syncWithFeedback('tasks', [...tasks, newTask]);
    }
    closeTaskModal();
  };

  const confirmDeleteTask = () => {
    if (taskToDelete) {
      const updatedTasks = tasks.filter((t) => t.id !== taskToDelete);
      setTasks(updatedTasks);
      syncWithFeedback('tasks', updatedTasks);
      setTaskToDelete(null);
    }
  };

  // When timer stops, save session and sync
  const handleStopTimer = () => {
    if (!timerState.activeTaskId) return;

    const newSession: StudySession = {
      id: generateId(),
      taskId: timerState.activeTaskId,
      startTime: new Date(timerState.startTime || Date.now()).toISOString(),
      endTime: new Date().toISOString(),
      durationSeconds: timerState.elapsedSeconds,
      date: getTodayDateString(),
    };

    setSessions((prev) => {
      const updated = [...prev, newSession];
      syncWithFeedback('sessions', updated);
      return updated;
    });

    setTimerState({
      isActive: false,
      activeTaskId: null,
      elapsedSeconds: 0,
      startTime: null,
      taskDurationMinutes: null,
    });
    setIsFullscreenTimer(false);
  };

  // When timer is paused/resumed, sync timer state
  const handleTogglePause = () => {
    setTimerState((prev) => {
      const updated = { ...prev, isActive: !prev.isActive };
      syncWithFeedback('timer', updated);
      return updated;
    });
  };

  // Auto-hide sync status after success
  useEffect(() => {
    if (syncStatus === 'synced' || syncStatus === 'error') {
      const timer = setTimeout(() => {
        setSyncStatus('idle');
        setShowSyncStatus(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [syncStatus]);

  // Timer Interval
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerState.isActive) {
      timerRef.current = window.setInterval(() => {
        setTimerState((prev) => ({
          ...prev,
          elapsedSeconds: prev.elapsedSeconds + 1,
        }));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerState.isActive]);

  // Auto-stop when timer reaches duration
  useEffect(() => {
    const taskDuration = (timerState.taskDurationMinutes || 0) * 60;
    if (
      timerState.isActive &&
      taskDuration > 0 &&
      timerState.elapsedSeconds >= taskDuration
    ) {
      // Show browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('FocusFlow - Session Complete! 🎉', {
          body: `Great job! You've completed your ${activeTask?.name} session.`,
          icon: '/favicon.ico',
        });
      }
      
      handleStopTimer();
    }
  }, [timerState.elapsedSeconds, timerState.isActive, timerState.taskDurationMinutes]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreenTimer) {
        setIsFullscreenTimer(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreenTimer]);

  // -- Handlers --

  const handleStartTimer = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // If running another task, stop it first
    if (
      timerState.isActive &&
      timerState.activeTaskId &&
      timerState.activeTaskId !== taskId
    ) {
      handleStopTimer();
    }

    // Start new
    setTimerState({
      isActive: true,
      activeTaskId: taskId,
      elapsedSeconds:
        timerState.activeTaskId === taskId ? timerState.elapsedSeconds : 0,
      startTime: Date.now(),
      taskDurationMinutes: task.dailyTargetMinutes,
    });

    // Show fullscreen timer
    setIsFullscreenTimer(true);
  };





  const openTaskModal = (task?: StudyTask) => {
    if (task) {
      setEditingTask(task);
      setNewTaskName(task.name);
      setNewTaskGoal(task.dailyTargetMinutes);
    } else {
      setEditingTask(null);
      setNewTaskName("");
      setNewTaskGoal(120);
    }
    setShowTaskModal(true);
  };

  const closeTaskModal = () => {
    setShowTaskModal(false);
    setEditingTask(null);
    setNewTaskName("");
    setNewTaskGoal(120);
  };



  const handleDeleteTask = (id: string) => {
    setTaskToDelete(id);
  };


  // -- Derived Data --
  const today = getTodayDateString();
  const todaySessions = sessions.filter((s) => s.date === today);

  const getTaskSecondsToday = useCallback(
    (taskId: string) => {
      const storedSeconds = todaySessions
        .filter((s) => s.taskId === taskId)
        .reduce((acc, curr) => acc + curr.durationSeconds, 0);

      // Add current active elapsed time if applicable
      if (timerState.activeTaskId === taskId) {
        return storedSeconds + timerState.elapsedSeconds;
      }
      return storedSeconds;
    },
    [todaySessions, timerState],
  );

  const totalStudiedSeconds =
    todaySessions.reduce((acc, curr) => acc + curr.durationSeconds, 0) +
    (timerState.isActive ? timerState.elapsedSeconds : 0);
  const totalGoalSeconds = tasks.reduce(
    (acc, curr) => acc + curr.dailyTargetMinutes * 60,
    0,
  );
  const totalProgress = Math.min(
    100,
    (totalStudiedSeconds / totalGoalSeconds) * 100,
  );

  const activeTask =
    tasks.find((t) => t.id === timerState.activeTaskId) || null;

  // Calculate remaining seconds for the task
  const remainingSeconds = Math.max(
    0,
    (timerState.taskDurationMinutes || 0) * 60 - timerState.elapsedSeconds,
  );

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t('loading.title')}</h2>
          <p className="text-gray-500 text-sm">{t('loading.sync')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800">
      {/* Firebase Sync Status Indicator */}
      {showSyncStatus && syncStatus !== 'idle' && (
        <div className={`fixed top-4 right-4 z-[200] px-4 py-2 rounded-lg shadow-lg backdrop-blur-sm transition-all duration-300 ${
          syncStatus === 'syncing' ? 'bg-blue-500/90' :
          syncStatus === 'synced' ? 'bg-emerald-500/90' :
          'bg-red-500/90'
        }`}>
          <div className="flex items-center space-x-2 text-white text-sm font-medium">
            {syncStatus === 'syncing' && (
              <>
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{t('sync.saving')}</span>
              </>
            )}
            {syncStatus === 'synced' && (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>{t('sync.saved')}</span>
              </>
            )}
            {syncStatus === 'error' && (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span>{t('sync.error')}</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Sidebar - Mobile Responsive hidden on small screens unless toggled (simplified for this demo) */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6">
          <img src="./public/logo.png" alt="logo" />
          <p className="text-xs text-gray-500 mt-1">{t('sidebar.consistency')}</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button
            onClick={() => setView(AppView.DASHBOARD)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === AppView.DASHBOARD ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <LayoutDashboard size={20} />
            <span>{t('sidebar.dashboard')}</span>
          </button>
          <button
            onClick={() => setView(AppView.CALENDAR)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === AppView.CALENDAR ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <Calendar size={20} />
            <span>{t('sidebar.history')}</span>
          </button>
          <button
            onClick={() => setView(AppView.ASSISTANT)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === AppView.ASSISTANT ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <BrainCircuit size={20} />
            <span>{t('sidebar.ai_coach')}</span>
          </button>
          <button
            onClick={() => setView(AppView.TASKS)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === AppView.TASKS ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <Settings size={20} />
            <span>{t('sidebar.manage_tasks')}</span>
          </button>
        </nav>

        <div className="p-6 border-t border-gray-100">
          <div className="bg-slate-900 rounded-xl p-4 text-white">
            <p className="text-xs text-slate-400 mb-1">{t('sidebar.daily_goal')}</p>
            <div className="flex justify-between items-end mb-2">
              <span className="text-xl font-bold">
                {Math.round(totalProgress)}%
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
              <div
                className="bg-emerald-400 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${totalProgress}%` }}
              ></div>
            </div>
          </div>
          <div className="relative top-4">
            <LanguageSwitcher />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-12 mb-24 overflow-y-auto">
        {/* Header Mobile */}
        <div className="md:hidden flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-indigo-600">FocusFlow</h1>
          {/* Basic nav for mobile */}
          <div className="flex gap-2">
            <button
              onClick={() => setView(AppView.DASHBOARD)}
              className="p-2 bg-white rounded shadow-sm"
            >
              <LayoutDashboard size={18} />
            </button>
            <button
              onClick={() => setView(AppView.ASSISTANT)}
              className="p-2 bg-white rounded shadow-sm"
            >
              <BrainCircuit size={18} />
            </button>
          </div>
        </div>

        {view === AppView.DASHBOARD && (
          <div className="space-y-8 animate-fade-in">
            <header>
              <h2 className="text-3xl font-bold text-gray-900">
                {t('dashboard.title')}
              </h2>
              <p className="text-gray-500 mt-1">
                {t('dashboard.subtitle')}
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map((task) => (
                <ProgressCard
                  key={task.id}
                  task={task}
                  secondsStudied={getTaskSecondsToday(task.id)}
                  isActive={timerState.activeTaskId === task.id}
                  onStart={handleStartTimer}
                  onEdit={(t) => openTaskModal(t)}
                />
              ))}
              <button
                onClick={() => openTaskModal()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-indigo-400 hover:text-indigo-500 transition-colors min-h-[200px]"
              >
                <Plus size={32} />
                <span className="mt-2 font-medium">{t('dashboard.add_area')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CalendarView sessions={sessions} tasks={tasks} />
              </div>
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white shadow-lg">
                <BrainCircuit size={32} className="mb-4 opacity-80" />
                <h3 className="text-xl font-bold mb-2">{t('dashboard.boost_title')}</h3>
                <p className="text-indigo-100 mb-6 text-sm">
                  {t('dashboard.boost_desc')}
                </p>
                <button
                  onClick={() => setView(AppView.ASSISTANT)}
                  className="w-full py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-colors font-medium"
                >
                  {t('dashboard.talk_ai')}
                </button>
              </div>
            </div>
          </div>
        )}

        {view === AppView.CALENDAR && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900">{t('calendar.title')}</h2>
            <CalendarView sessions={sessions} tasks={tasks} />
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50 font-medium text-gray-500 grid grid-cols-4">
                <div className="col-span-1">{t('calendar.date')}</div>
                <div className="col-span-2">{t('calendar.task')}</div>
                <div className="col-span-1 text-right">{t('calendar.duration')}</div>
              </div>
              <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                {[...sessions].reverse().map((session) => {
                  const task = tasks.find((t) => t.id === session.taskId);
                  return (
                    <div
                      key={session.id}
                      className="p-4 grid grid-cols-4 items-center hover:bg-gray-50"
                    >
                      <div className="text-sm text-gray-600">
                        {session.date}
                      </div>
                      <div className="col-span-2 flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${task?.color || "bg-gray-300"}`}
                        ></div>
                        <span className="font-medium text-gray-800">
                          {task?.name || "Deleted Task"}
                        </span>
                      </div>
                      <div className="text-right text-sm font-mono text-gray-600">
                        {Math.floor(session.durationSeconds / 60)}m
                      </div>
                    </div>
                  );
                })}
                {sessions.length === 0 && (
                  <div className="p-8 text-center text-gray-400">
                    {t('calendar.no_sessions')}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === AppView.ASSISTANT && (
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              {t('assistant.title')}
            </h2>
            <Assistant tasks={tasks} sessions={sessions} />
          </div>
        )}

        {view === AppView.TASKS && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold text-gray-900">{t('tasks.title')}</h2>
              <button
                onClick={() => openTaskModal()}
                className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                <Plus size={18} /> {t('tasks.add')}
              </button>
            </div>

            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-lg ${task.color} flex items-center justify-center text-white font-bold opacity-80`}
                    >
                      {task.name.substring(0, 1)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{task.name}</h3>
                      <p className="text-sm text-gray-500">
                        {t('tasks.goal', { hours: Math.floor(task.dailyTargetMinutes / 60), minutes: task.dailyTargetMinutes % 60 })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openTaskModal(task)}
                      className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                      title={t('tasks.edit')}
                    >
                      <Pencil size={20} />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      title={t('tasks.delete')}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Floating Timer */}
      {!isFullscreenTimer && (
        <TimerDisplay
          isActive={timerState.isActive}
          elapsedSeconds={timerState.elapsedSeconds}
          remainingSeconds={remainingSeconds}
          activeTask={activeTask}
          onToggle={handleTogglePause}
          onStop={handleStopTimer}
          onMaximize={() => setIsFullscreenTimer(true)}
        />
      )}

      {/* Fullscreen Timer */}
      {isFullscreenTimer && (
        <FullscreenTimer
          isActive={timerState.isActive}
          elapsedSeconds={timerState.elapsedSeconds}
          remainingSeconds={remainingSeconds}
          activeTask={activeTask}
          onToggle={handleTogglePause}
          onClose={() => setIsFullscreenTimer(false)}
        />
      )}

      {/* Add/Edit Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">
                {editingTask ? t('modal.edit_goal') : t('modal.new_goal')}
              </h3>
              <button
                onClick={closeTaskModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('modal.subject')}
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder={t('modal.placeholder_subject')}
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('modal.daily_goal')}
                </label>
                <input
                  type="number"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newTaskGoal}
                  onChange={(e) => setNewTaskGoal(Number(e.target.value))}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('modal.example_goal')}
                </p>
              </div>
              <button
                onClick={handleSaveTask}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                {editingTask ? t('modal.save') : t('modal.create')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl animate-scale-in">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-500">
                <Trash2 size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {t('modal.delete_title')}
              </h3>
              <p className="text-gray-500 mb-6">
                {t('modal.delete_desc')}
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setTaskToDelete(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  {t('modal.cancel')}
                </button>
                <button
                  onClick={confirmDeleteTask}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
                >
                  {t('modal.delete')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
     
    </div>
  );
}


// Envolvendo o App com o provider do i18n
function AppWithI18n() {
  return (
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  );
}

export default AppWithI18n;
