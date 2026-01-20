import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase.config';
import { StudyTask, StudySession, TimerState } from '../types';

// ID do usuário (por enquanto fixo, depois pode usar auth)
const USER_ID = 'default-user';



// ==================== TASKS ====================

export const saveTasks = async (tasks: StudyTask[]) => {
  try {
    const docRef = doc(db, 'users', USER_ID, 'data', 'tasks');
    await setDoc(docRef, {
      tasks,
      updatedAt: Timestamp.now(),
    });
  } catch (error: any) {
    console.error('❌ Erro ao salvar tasks no Firebase:', error);
    throw error;
  }
};

export const getTasks = async (): Promise<StudyTask[]> => {
  try {
    const docRef = doc(db, 'users', USER_ID, 'data', 'tasks');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const tasks = docSnap.data().tasks || [];
      return tasks;
    }
    return [];
  } catch (error: any) {
    console.error('❌ Erro ao buscar tasks do Firebase:', error);
    return [];
  }
};

// ==================== SESSIONS ====================

export const saveSessions = async (sessions: StudySession[]) => {
  try {
    const docRef = doc(db, 'users', USER_ID, 'data', 'sessions');
    await setDoc(docRef, {
      sessions,
      updatedAt: Timestamp.now(),
    });
  } catch (error: any) {
    console.error('❌ Erro ao salvar sessions no Firebase:', error);
    throw error;
  }
};

export const getSessions = async (): Promise<StudySession[]> => {
  try {
    const docRef = doc(db, 'users', USER_ID, 'data', 'sessions');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const sessions = docSnap.data().sessions || [];
      return sessions;
    }
    return [];
  } catch (error: any) {
    console.error('❌ Erro ao buscar sessions do Firebase:', error);
    return [];
  }
};

// ==================== TIMER STATE ====================

export const saveTimerState = async (timerState: TimerState) => {
  try {
    const docRef = doc(db, 'users', USER_ID, 'data', 'timerState');
    await setDoc(docRef, {
      ...timerState,
      updatedAt: Timestamp.now(),
    });
  } catch (error: any) {
    console.error('❌ Erro ao salvar timer state no Firebase:', error);
    throw error;
  }
};

export const getTimerState = async (): Promise<TimerState | null> => {
  try {
    const docRef = doc(db, 'users', USER_ID, 'data', 'timerState');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        isActive: data.isActive,
        activeTaskId: data.activeTaskId,
        elapsedSeconds: data.elapsedSeconds,
        startTime: data.startTime,
        taskDurationMinutes: data.taskDurationMinutes,
      };
    }
    return null;
  } catch (error: any) {
    console.error('❌ Erro ao buscar timer state do Firebase:', error);
    return null;
  }
};

// ==================== SYNC ALL DATA ====================

export const syncAllData = async () => {
  try {
    const [tasks, sessions, timerState] = await Promise.all([
      getTasks(),
      getSessions(),
      getTimerState(),
    ]);

    return {
      tasks,
      sessions,
      timerState,
    };
  } catch (error) {
    console.error('Erro ao sincronizar dados:', error);
    throw error;
  }
};
