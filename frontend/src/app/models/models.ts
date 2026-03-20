export interface Habit {
  id: number;
  title: string;
  description: string;
  color: string;
  createdAt: string;
  logCount: number;
  completedToday: boolean;
}

export interface HabitLog {
  id: number;
  habitId: number;
  date: string;
}

export interface Stats {
  totalHabits: number;
  todayCompleted: number;
  currentStreak: number;
}

export interface DayActivity {
  date: string;
  count: number;
}
