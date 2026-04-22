import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile } from "../lib/userProfile";
import { Task } from "../lib/taskUtils";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateTaskPlan(
  command: string, 
  profile?: UserProfile, 
  currentTasks: Task[] = []
) {
  let context = "";
  if (profile) {
    context = `
    User Schedule Constraints:
    - Routine Focus (${profile.weekdaySchedule.activity}): ${profile.weekdaySchedule.start} to ${profile.weekdaySchedule.end}
    - Sleep Window: From ${profile.sleepSchedule.sleep} to ${profile.sleepSchedule.wake}
    - Commute: ${profile.commuteTime} minutes
    - Peak Study Preference: ${profile.preferredStudyTime}
    - User Preferences: ${profile.preferences.join(", ")}
    `;
  }

  const existingTasksContext = currentTasks.length > 0 
    ? `Current Task List: ${JSON.stringify(currentTasks.map(t => ({ name: t.name, start: t.start, end: t.end, priority: t.priority })))}`
    : "No existing tasks.";

  const prompt = `Act as a Personal Secretary.
  
  User Intent: "${command}"
  
  ${context}
  ${existingTasksContext}

  Instructions:
  1. Determine if the user wants to RESET (fresh plan) or MODIFY (edit current list).
  2. If the intent is to add a specific task (e.g., "Add dinner"), include it in the returned list.
  3. If the intent is to move something (e.g., "Move study to morning"), adjust the start/end times.
  4. ALWAYS respect core routine (College/Work) and sleep times.
  5. Return a full list of tasks for the day. 
  6. If modifying, try to keep the structure of current tasks unless changes are requested.
  7. DO NOT include tasks the user has already completed unless they need rescheduling.
  8. For each task, provide start and end in 24h format (HH:mm).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          intent: { type: Type.STRING, enum: ["reset", "modify"] },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                start: { type: Type.STRING, description: "Start time HH:mm" },
                end: { type: Type.STRING, description: "End time HH:mm" },
                priority: { 
                  type: Type.STRING,
                  enum: ["high", "medium", "low"]
                }
              },
              required: ["name", "start", "end", "priority"]
            }
          }
        },
        required: ["tasks", "intent"]
      }
    }
  });

  try {
    const parsed = JSON.parse(response.text);
    return parsed;
  } catch (e) {
    console.error("AI Response Parsing Error:", e);
    return {
      intent: "reset",
      tasks: [
        { name: "Recovery Plan", start: "08:00", end: "08:30", priority: "high" },
        { name: "Focus Block", start: "17:00", end: "19:00", priority: "medium" }
      ]
    };
  }
}
