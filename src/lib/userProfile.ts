export interface UserProfile {
  weekdaySchedule: {
    start: string; // e.g. "09:00"
    end: string;   // e.g. "16:30"
    activity: string; // e.g. "College"
  };
  commuteTime: number; // in minutes
  sleepSchedule: {
    sleep: string; // e.g. "23:00"
    wake: string;  // e.g. "07:00"
  };
  preferredStudyTime: "morning" | "afternoon" | "evening" | "night";
  gymSchedule: {
    enabled: boolean;
    duration: number; // in minutes
  };
  weekendAvailability: "high" | "medium" | "low";
  preferences: string[];
}

export const DEFAULT_PROFILE: UserProfile = {
  weekdaySchedule: { start: "09:00", end: "16:30", activity: "College" },
  commuteTime: 30,
  sleepSchedule: { sleep: "23:00", wake: "07:00" },
  preferredStudyTime: "evening",
  gymSchedule: { enabled: true, duration: 60 },
  weekendAvailability: "medium",
  preferences: ["Deep Work Focus", "No Late Nights"]
};
