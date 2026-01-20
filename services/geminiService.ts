import { GoogleGenerativeAI } from "@google/generative-ai";
import { StudyTask, StudySession } from "../types";
import { getTodayDateString } from "../utils/format";

// We strictly follow the instructions to use process.env.API_KEY directly.
// In a real deployed environment, ensure this is handled securely via proxy if needed,
// but for this architecture, we use the client directly as requested.

const ai = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || "");

export const getStudyAnalysis = async (
  tasks: StudyTask[],
  sessions: StudySession[],
  userMessage?: string
): Promise<string> => {
  const today = getTodayDateString();
  const todaySessions = sessions.filter(s => s.date === today);
  
  // Calculate stats for context
  const taskStats = tasks.map(task => {
    const taskSeconds = todaySessions
      .filter(s => s.taskId === task.id)
      .reduce((acc, curr) => acc + curr.durationSeconds, 0);
    return {
      name: task.name,
      target: task.dailyTargetMinutes,
      actual: Math.round(taskSeconds / 60),
      percentage: Math.round((taskSeconds / 60 / task.dailyTargetMinutes) * 100)
    };
  });

  const totalStudied = taskStats.reduce((acc, curr) => acc + curr.actual, 0);
  const totalTarget = taskStats.reduce((acc, curr) => acc + curr.target, 0);

  const contextData = JSON.stringify({
    date: today,
    totalStudiedMinutes: totalStudied,
    totalTargetMinutes: totalTarget,
    details: taskStats
  }, null, 2);

  const prompt = userMessage 
    ? `User Question: "${userMessage}".\n\nCurrent Study Context: ${contextData}`
    : `Analyze my study routine for today based on this data: ${contextData}.
       My goal is 6 hours total (typically 3 subjects x 2 hours).
       Be encouraging but firm about consistency. If I'm behind, suggest a strategy to catch up. 
       If I'm doing well, praise the specific consistency. Keep it concise (max 3 paragraphs).`;

  try {
    const model = ai.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text() || "I couldn't generate an analysis right now. Please keep studying!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to your study brain right now. Please check your connection.";
  }
};