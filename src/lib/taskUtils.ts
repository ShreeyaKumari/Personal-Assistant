export interface Task {
  id: string;
  name: string;
  start: string;
  end: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  locked?: boolean;
}

export function generateTaskId() {
  return Math.random().toString(36).substring(2, 9);
}

/**
 * Merges new suggestions with existing tasks.
 * Logic:
 * 1. Keep all 'completed' tasks as is.
 * 2. Keep all 'locked' tasks as is.
 * 3. Replace or add other tasks.
 */
export function mergeTasks(existing: Task[], incoming: Partial<Task>[]): Task[] {
  const completedOrLocked = existing.filter(t => t.completed || t.locked);
  const otherExistingNames = existing.filter(t => !t.completed && !t.locked).map(t => t.name);

  // Convert partial incoming to full Task objects
  const newTasks: Task[] = incoming.map(t => ({
    id: t.id || generateTaskId(),
    name: t.name || "Untitled Task",
    start: t.start || "00:00",
    end: t.end || "00:00",
    priority: t.priority || "medium",
    completed: t.completed || false,
    locked: t.locked || false,
  }));

  // Smart Merge: If an incoming task name exists but isn't completed/locked, check for updates
  // For this simple version, we'll append new ones and keep the protected ones.
  return [...completedOrLocked, ...newTasks].sort((a, b) => a.start.localeCompare(b.start));
}
