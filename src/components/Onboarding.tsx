import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, DEFAULT_PROFILE } from '../lib/userProfile';
import { Clock, Moon, Sun, Coffee, Dumbbell, Calendar, ArrowRight, BrainCircuit } from 'lucide-react';
import { cn } from '../lib/utils';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [formData, setFormData] = useState<UserProfile>(DEFAULT_PROFILE);
  const [step, setStep] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(formData);
  };

  const updateField = (category: keyof UserProfile, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [category]: typeof prev[category] === 'object' && prev[category] !== null
        ? { ...prev[category], [field]: value }
        : value
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(24,24,27,1)_0%,rgba(0,0,0,1)_100%)] opacity-80" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-2xl p-8 shadow-2xl"
      >
        <div className="flex items-center gap-2 mb-8">
          <BrainCircuit className="text-zinc-400" size={20} />
          <h2 className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">System Initialization</h2>
        </div>

        <div className="mb-10">
          <h1 className="text-3xl font-serif italic text-zinc-100 mb-2">Configure Your Secretary</h1>
          <p className="text-sm text-zinc-500">Tell us about your daily dossier cycle to optimize scheduling.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Weekday Core */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
                <Clock size={14} /> Routine Focus
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="time" 
                  value={formData.weekdaySchedule.start}
                  onChange={(e) => updateField('weekdaySchedule', 'start', e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                />
                <input 
                  type="time" 
                  value={formData.weekdaySchedule.end}
                  onChange={(e) => updateField('weekdaySchedule', 'end', e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                />
              </div>
              <input 
                type="text" 
                placeholder="Activity (e.g. College)" 
                value={formData.weekdaySchedule.activity}
                onChange={(e) => updateField('weekdaySchedule', 'activity', e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
              />
            </div>

            {/* Sleep Cycle */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
                <Moon size={14} /> Sleep Window
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="time" 
                  value={formData.sleepSchedule.sleep}
                  onChange={(e) => updateField('sleepSchedule', 'sleep', e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                />
                <input 
                  type="time" 
                  value={formData.sleepSchedule.wake}
                  onChange={(e) => updateField('sleepSchedule', 'wake', e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                />
              </div>
            </div>

            {/* Commute & Preference */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
                <Coffee size={14} /> Preferences
              </label>
              <select 
                value={formData.preferredStudyTime}
                onChange={(e) => setFormData(prev => ({ ...prev, preferredStudyTime: e.target.value as any }))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
              >
                <option value="morning">Morning Study</option>
                <option value="afternoon">Afternoon Study</option>
                <option value="evening">Evening Study</option>
                <option value="night">Night Study</option>
              </select>
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded p-2">
                <span className="text-xs text-zinc-500">Commute:</span>
                <input 
                  type="number" 
                  value={formData.commuteTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, commuteTime: parseInt(e.target.value) }))}
                  className="w-full bg-transparent outline-none text-sm text-zinc-200"
                />
                <span className="text-[10px] text-zinc-600 uppercase font-mono">Min</span>
              </div>
            </div>

            {/* Gym & Activities */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
                <Dumbbell size={14} /> Physical Activity
              </label>
              <div className="flex items-center justify-between p-2 bg-zinc-900 border border-zinc-800 rounded">
                <span className="text-xs text-zinc-400 italic">Enable Gym Flow</span>
                <input 
                  type="checkbox" 
                  checked={formData.gymSchedule.enabled}
                  onChange={(e) => updateField('gymSchedule', 'enabled', e.target.checked)}
                  className="accent-zinc-100"
                />
              </div>
              {formData.gymSchedule.enabled && (
                <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded p-2">
                  <span className="text-xs text-zinc-500 font-mono">Duration:</span>
                  <input 
                    type="number" 
                    value={formData.gymSchedule.duration}
                    onChange={(e) => updateField('gymSchedule', 'duration', parseInt(e.target.value))}
                    className="w-full bg-transparent outline-none text-sm text-zinc-200"
                  />
                  <span className="text-[10px] text-zinc-600 uppercase font-mono">Min</span>
                </div>
              )}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-zinc-100 text-black py-4 rounded-xl text-xs font-bold uppercase tracking-[0.2em] hover:bg-zinc-300 transition-all flex items-center justify-center gap-3 mt-4"
          >
            Start Personalized Cycle <ArrowRight size={16} />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
