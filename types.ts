export interface StudyTask {
  id: string;
  name: string;
  dailyTargetMinutes: number; // e.g., 120 minutes (2 hours)
  color: string;
}

export interface StudySession {
  id: string;
  taskId: string;
  startTime: string; // ISO String
  endTime: string | null; // ISO String
  durationSeconds: number;
  date: string; // YYYY-MM-DD
}

export interface DaySummary {
  date: string;
  totalDurationSeconds: number;
  sessions: StudySession[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CALENDAR = 'CALENDAR',
  TASKS = 'TASKS',
  ASSISTANT = 'ASSISTANT'
}

export interface TimerState {
  isActive: boolean;
  activeTaskId: string | null;
  elapsedSeconds: number;
  startTime: number | null; // Timestamp
  taskDurationMinutes: number | null; // Duration of the task in minutes
}