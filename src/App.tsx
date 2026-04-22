/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  SkipForward, 
  BrainCircuit, 
  Activity,
  Plus,
  Loader2
} from "lucide-react";
import { Task, mergeTasks, generateTaskId } from "./lib/taskUtils";
import { Settings, LogOut, Trash2, Edit3, Lock, Unlock, X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { generateTaskPlan } from "./services/geminiService";
import { useUserProfile } from "./hooks/useUserProfile";
import Onboarding from "./components/Onboarding";

export default function App() {
  const { profile, isFirstTime, saveProfile } = useUserProfile();
  const [goal, setGoal] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ completedCount: 0, skippedCount: 0 });
  const [aiThinking, setAiThinking] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Persistence: Load tasks from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('user_tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // Persistence: Save tasks to localStorage
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('user_tasks', JSON.stringify(tasks));
      
      // Update stats based on current tasks
      const completed = tasks.filter(t => t.completed).length;
      const skipped = tasks.filter(t => (t as any).skipped).length;
      setStats({ completedCount: completed, skippedCount: skipped });
    }
  }, [tasks]);

  // Handle Goal Submission / Modification
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    setAiThinking(true);
    setLoading(true);
    try {
      const response = await generateTaskPlan(goal, profile || undefined, tasks);
      
      const newTasks = response.tasks || [];
      if (response.intent === 'reset') {
        setTasks(newTasks.map((t: any) => ({
          ...t,
          id: generateTaskId(),
          completed: false,
          locked: false
        })));
      } else {
        const merged = mergeTasks(tasks, newTasks);
        setTasks(merged);
      }
      setGoal(""); // Clear input after success
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setAiThinking(false);
      setLoading(false);
    }
  };

  // Manual Task CRUD
  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    setEditingTask(null);
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addTask = () => {
    const newTask: Task = {
      id: generateTaskId(),
      name: "New Task",
      start: "09:00",
      end: "10:00",
      priority: "medium",
      completed: false,
      locked: true // Manual tasks are locked by default
    };
    setTasks(prev => [...prev, newTask].sort((a, b) => a.start.localeCompare(b.start)));
    setEditingTask(newTask);
  };

  const handleAction = (taskId: string, action: "complete" | "skip") => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          completed: action === "complete",
          skipped: action === "skip"
        } as any;
      }
      return t;
    }));
  };

  const efficiencyRatio = stats.completedCount + stats.skippedCount > 0 
    ? Math.round((stats.completedCount / (stats.completedCount + stats.skippedCount)) * 100) 
    : 0;

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-zinc-700 overflow-hidden text-zinc-100">
      
      {isFirstTime && <Onboarding onComplete={saveProfile} />}
      {showProfileEdit && <Onboarding onComplete={(p) => { saveProfile(p); setShowProfileEdit(false); }} />}
      
      {/* Task Editor Modal */}
      <AnimatePresence>
        {editingTask && (
          <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-serif italic text-zinc-100">Adjust Entry</h3>
                <button onClick={() => setEditingTask(null)} className="text-zinc-500 hover:text-white"><X size={20} /></button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-2 font-mono">Dossier Label</label>
                  <input 
                    type="text" 
                    value={editingTask.name}
                    onChange={(e) => setEditingTask({...editingTask, name: e.target.value})}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-2 font-mono">Commence</label>
                    <input 
                      type="time" 
                      value={editingTask.start}
                      onChange={(e) => setEditingTask({...editingTask, start: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-2 font-mono">Conclude</label>
                    <input 
                      type="time" 
                      value={editingTask.end}
                      onChange={(e) => setEditingTask({...editingTask, end: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-2 font-mono">Priority Tier</label>
                  <div className="flex gap-2">
                    {["low", "medium", "high"].map((p) => (
                      <button
                        key={p}
                        onClick={() => setEditingTask({...editingTask, priority: p as any})}
                        className={cn(
                          "flex-1 py-2 text-[9px] uppercase tracking-widest border rounded transition-all",
                          editingTask.priority === p 
                            ? "bg-zinc-100 text-black border-white" 
                            : "bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={() => updateTask(editingTask.id, editingTask)}
                    className="flex-1 bg-zinc-100 text-black py-4 rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-300 transition-all"
                  >
                    Authorize Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sidebar / Command Panel */}
      <aside className="w-full md:w-[320px] bg-black border-r border-zinc-800 flex flex-col p-8 overflow-y-auto shrink-0">
        <div className="mb-12 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-400"></div>
              <h1 className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">Scribe AI</h1>
            </div>
            <p className="text-2xl font-serif italic text-zinc-100">The Secretary</p>
          </div>
          <button 
            onClick={() => setShowProfileEdit(true)}
            className="p-2 text-zinc-600 hover:text-zinc-100 transition-colors"
            title="Edit Routine"
          >
            <Settings size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-8">
          <section>
            <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Goal or Command</label>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-zinc-800 to-zinc-900 rounded opacity-25 blur-sm transition group-hover:opacity-50"></div>
              <textarea 
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Declare your objective or modify plan..."
                className="relative w-full bg-zinc-900 border border-zinc-800 rounded p-4 text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 h-28 resize-none transition-colors placeholder:text-zinc-700 font-mono text-[11px]"
              />
            </div>
            <p className="mt-2 text-[9px] text-zinc-600 italic">Try: "Add gym at 6pm" or "Move DSA to morning"</p>
          </section>

          <section>
            <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-3 flex justify-between items-center">
              Personal Preferences
              <button 
                onClick={() => {
                  const p = prompt("New preference?");
                  if (p && profile) saveProfile({ ...profile, preferences: [...profile.preferences, p] });
                }}
                className="text-zinc-700 hover:text-zinc-100 transition-colors"
                title="Add Preference"
              >
                <Plus size={12} />
              </button>
            </label>
            <div className="flex flex-wrap gap-2">
              {(profile?.preferences || []).map(p => (
                <span key={p} className="text-[10px] bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-sm text-zinc-500 group relative">
                  {p}
                  <button 
                    onClick={() => {
                      if (profile) saveProfile({ ...profile, preferences: profile.preferences.filter(pref => pref !== p) });
                    }}
                    className="ml-2 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-2">Personalization Engine</label>
              <div className="flex items-center justify-between p-3 bg-zinc-900/50 border border-zinc-800 rounded">
                <span className="text-xs text-zinc-400 italic">Efficiency Rate</span>
                <span className="text-sm font-serif text-zinc-200">{efficiencyRatio}%</span>
              </div>
            </div>
            <div className="p-3 border border-dashed border-zinc-800 rounded min-h-[80px]">
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                <span className="text-zinc-300">Adaptive Status:</span> {stats.skippedCount > 2 
                  ? "Observed frequency shift in bypass operations. Engaging priority compression logic." 
                  : "Behavior stable. System observing focus patterns."}
              </p>
            </div>
          </section>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={loading || !goal.trim()}
          className="mt-8 w-full bg-zinc-100 text-black py-4 rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-300 transition-all disabled:bg-zinc-800 disabled:text-zinc-600 flex items-center justify-center gap-2 group"
        >
          {loading ? <Loader2 className="animate-spin" size={14} /> : <BrainCircuit size={14} />}
          {loading ? "Re-Architecting..." : "Re-Architect Plan"}
        </button>
      </aside>

      {/* Main Content / Schedule View */}
      <main className="flex-1 flex flex-col p-6 md:p-12 bg-zinc-950 overflow-y-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-serif text-zinc-100 mb-1">Daily Dossier</h2>
            <div className="flex items-center gap-4">
              <p className="text-zinc-500 text-xs italic">
                {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' })} — Cycle Snapshot
              </p>
              <button 
                onClick={addTask}
                className="flex items-center gap-1 text-[9px] uppercase tracking-widest text-emerald-500/70 hover:text-emerald-500 transition-colors border border-emerald-500/20 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(16,185,129,0.05)]"
              >
                <Plus size={10} /> Add Entry
              </button>
            </div>
          </div>
          <div className="flex gap-4 text-[9px] uppercase tracking-widest font-mono">
            <div className="flex items-center gap-2">
              <span className="w-1 h-1 bg-red-500"></span> <span className="text-zinc-400">High</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1 h-1 bg-zinc-600"></span> <span className="text-zinc-500">Others</span>
            </div>
          </div>
        </header>

        <div className="flex-1 space-y-px">
          <AnimatePresence mode="popLayout">
            {tasks.length === 0 && !loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-64 border border-dashed border-zinc-900 rounded flex flex-col items-center justify-center text-zinc-700 gap-3"
              >
                <Plus size={24} strokeWidth={1} />
                <p className="text-[10px] uppercase tracking-[0.2em]">Pending Initiation</p>
              </motion.div>
            )}

            {aiThinking && (
              <div className="space-y-px border-t border-zinc-900">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="py-8 px-4 grid grid-cols-[80px_1fr_120px] items-center border-b border-zinc-900 animate-pulse">
                    <div className="w-8 h-2 bg-zinc-900 rounded" />
                    <div className="space-y-2">
                      <div className="w-48 h-3 bg-zinc-900 rounded" />
                      <div className="w-32 h-2 bg-zinc-900/50 rounded" />
                    </div>
                    <div className="flex justify-end pr-2">
                      <div className="w-12 h-4 bg-zinc-900 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tasks.map((task, idx) => (
              <motion.div
                key={task.name + idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: idx * 0.05 }}
                className={cn(
                  "grid grid-cols-[80px_1fr_120px] md:grid-cols-[140px_1fr_120px] items-center py-6 border-b border-zinc-900 transition-colors px-4 group relative",
                  (task.completed || task.skipped) ? "bg-zinc-900/10" : "hover:bg-zinc-900/30",
                  task.skipped && "opacity-40"
                )}
              >
                <span className="font-mono text-[9px] text-zinc-600 group-hover:text-zinc-400 transition-colors">
                  {task.start} - {task.end}
                </span>
                
                <div className="flex items-center gap-4">
                  <div className="flex flex-col shrink-0">
                    <button 
                      disabled={(task as any).skipped}
                      onClick={() => handleAction(task.id, "complete")}
                      className={cn(
                        "shrink-0 transition-all",
                        task.completed ? "text-zinc-500" : "text-zinc-700 hover:text-zinc-300"
                      )}
                    >
                      {task.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                  </div>
                  
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h3 className={cn(
                        "text-lg font-serif transition-all",
                        task.completed ? "text-zinc-500 line-through" : "text-zinc-200",
                        (task as any).skipped && "text-zinc-600 line-through italic"
                      )}>
                        {task.name}
                      </h3>
                      {task.locked && <Lock size={10} className="text-zinc-700" title="Manual Lock Enforced" />}
                    </div>
                    {task.completed ? (
                      <p className="text-[10px] text-zinc-600 italic mt-0.5 uppercase tracking-widest">Completed Transaction</p>
                    ) : (task as any).skipped ? (
                      <p className="text-[10px] text-zinc-700 italic mt-0.5 uppercase tracking-widest">Bypassed Operation</p>
                    ) : (
                      <p className="text-xs text-zinc-500 italic mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">Execution Ready</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 pr-2">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => setEditingTask(task)} className="p-1 text-zinc-600 hover:text-zinc-300"><Edit3 size={12} /></button>
                    <button onClick={() => updateTask(task.id, { locked: !task.locked })} className="p-1 text-zinc-600 hover:text-zinc-300">
                      {task.locked ? <Lock size={12} /> : <Unlock size={12} />}
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="p-1 text-zinc-600 hover:text-red-400"><Trash2 size={12} /></button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-[8px] px-2 py-0.5 rounded uppercase tracking-tighter border",
                      task.priority === "high" ? "bg-red-500/5 text-red-500 border-red-500/20" :
                      "bg-zinc-800/50 text-zinc-500 border-zinc-800"
                    )}>
                      {task.priority}
                    </span>
                    {!task.completed && !(task as any).skipped && (
                      <button 
                        onClick={() => handleAction(task.id, "skip")}
                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-zinc-300 transition-all flex items-center gap-1"
                      >
                        <SkipForward size={10} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bottom Stats Bar */}
        <footer className="mt-12 flex border-t border-zinc-900 pt-8 gap-12 items-end">
          <div>
            <div className="text-zinc-600 text-[9px] uppercase tracking-widest mb-2 font-mono">Completion Score</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-zinc-100">{efficiencyRatio}<span className="text-sm italic opacity-50 ml-0.5">%</span></span>
              <span className="text-[9px] font-mono text-emerald-500 uppercase">Stable</span>
            </div>
          </div>
          <div className="hidden sm:block">
            <div className="text-zinc-600 text-[9px] uppercase tracking-widest mb-2 font-mono">Cycle Metrics</div>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-serif text-zinc-400">{stats.completedCount}<span className="text-xs italic opacity-40 ml-1">Success</span></span>
              <span className="text-2xl font-serif text-zinc-600">{stats.skippedCount}<span className="text-xs italic opacity-40 ml-1">Skip</span></span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4 border-l border-zinc-900 pl-12 h-12">
            <div className="text-right">
              <div className="text-zinc-100 text-[10px] uppercase tracking-widest font-mono">System Active</div>
              <div className="text-zinc-600 text-[9px] font-mono italic">Gemini-3 Flash Optimized</div>
            </div>
            <div className="w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

function Metric({ label, value, color }: { label: string, value: string | number, color: "emerald" | "amber" | "zinc" }) {
  const colors = {
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    zinc: "text-zinc-400"
  };
  return (
    <div className="flex justify-between items-center bg-black/40 p-3 rounded-lg border border-white/5">
      <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">{label}</span>
      <span className={cn("text-xs font-mono font-bold", colors[color])}>{value}</span>
    </div>
  );
}
