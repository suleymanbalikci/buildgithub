export interface ObjectiveItem {
  id: string;
  text: string;
  done: boolean;
}

export interface LessonSummary {
  id: string;
  className: string;
  subject: string;
  teacherName: string;
  topic: string;
  summary: string;
  objectives: ObjectiveItem[];
  keyNotes: string[];
  nextStep: string;
}

export interface BellPeriod {
  id: string;
  label: string;
  start: string; // "HH:MM"
  end: string;   // "HH:MM"
}

export interface MilestoneTarget {
  label: string;
  date: string; // "YYYY-MM-DD"
  startDate: string; // "YYYY-MM-DD" for progress bar calculation
}

export interface DailyQuote {
  id: string;
  text: string;
  author: string;
  theme: string;
}

export type TimerMode = 'manual' | 'schedule';

export interface ManualTimerState {
  durationMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  lastTickMs: number | null;
}

export interface ClassroomBoardState {
  activeLesson: LessonSummary;
  savedPresets: LessonSummary[];
  periods: BellPeriod[];
  milestone: MilestoneTarget;
  selectedQuoteIndex: number;
  customDailyNote: string;
  timerMode: TimerMode;
  manualTimer: ManualTimerState;
  theme: 'light' | 'dark';
}
