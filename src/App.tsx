import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { HtmlExportView } from './components/HtmlExportView';
import { LessonEditorView } from './components/LessonEditorView';
import { ScheduleMilestoneView } from './components/ScheduleMilestoneView';
import { SmartboardView } from './components/SmartboardView';
import { DAILY_QUOTES, INITIAL_STATE } from './data/defaults';
import { BellPeriod, ClassroomBoardState, LessonSummary, MilestoneTarget, TimerMode } from './types/classroom';
import { computeMilestoneSnapshot, computeTimerSnapshot } from './utils/timeEngine';

type ActiveTab = 'board' | 'lesson' | 'schedule' | 'html';

const STORAGE_KEY = 'derstahta_app_state_v1';

function loadInitialState(): ClassroomBoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ClassroomBoardState>;
      return {
        ...INITIAL_STATE,
        ...parsed,
        manualTimer: {
          ...INITIAL_STATE.manualTimer,
          ...(parsed.manualTimer || {}),
          isRunning: false,
          lastTickMs: null,
        },
      };
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_STATE;
}

export default function App() {
  const [state, setState] = useState<ClassroomBoardState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('board');
  const [now, setNow] = useState<Date>(() => new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  // Live 1-second clock & manual timer tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
      setState((prev) => {
        if (!prev.manualTimer.isRunning || prev.timerMode !== 'manual') {
          return prev;
        }
        if (prev.manualTimer.remainingSeconds <= 0) {
          return {
            ...prev,
            manualTimer: { ...prev.manualTimer, isRunning: false, remainingSeconds: 0 },
          };
        }
        return {
          ...prev,
          manualTimer: {
            ...prev.manualTimer,
            remainingSeconds: Math.max(0, prev.manualTimer.remainingSeconds - 1),
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Listen to fullscreen state changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const timerSnapshot = computeTimerSnapshot(
    now,
    state.timerMode,
    state.manualTimer.durationMinutes,
    state.manualTimer.remainingSeconds,
    state.manualTimer.isRunning,
    state.periods
  );

  const milestoneSnapshot = computeMilestoneSnapshot(now, state.milestone);

  const handleSelectPreset = (preset: LessonSummary) => {
    setState((prev) => ({
      ...prev,
      activeLesson: preset,
    }));
  };

  const handleToggleObjective = (objId: string) => {
    setState((prev) => {
      const updatedObjectives = prev.activeLesson.objectives.map((o) =>
        o.id === objId ? { ...o, done: !o.done } : o
      );
      const updatedActive = { ...prev.activeLesson, objectives: updatedObjectives };
      return {
        ...prev,
        activeLesson: updatedActive,
        savedPresets: prev.savedPresets.map((p) => (p.id === updatedActive.id ? updatedActive : p)),
      };
    });
  };

  const handleSetTimerMode = (mode: TimerMode) => {
    setState((prev) => ({ ...prev, timerMode: mode }));
  };

  const handleToggleManualTimer = () => {
    setState((prev) => ({
      ...prev,
      manualTimer: {
        ...prev.manualTimer,
        isRunning: !prev.manualTimer.isRunning,
      },
    }));
  };

  const handleResetManualTimer = () => {
    setState((prev) => ({
      ...prev,
      manualTimer: {
        ...prev.manualTimer,
        isRunning: false,
        remainingSeconds: prev.manualTimer.durationMinutes * 60,
      },
    }));
  };

  const handleAdjustManualMinutes = (deltaMinutes: number) => {
    setState((prev) => ({
      ...prev,
      manualTimer: {
        ...prev.manualTimer,
        remainingSeconds: Math.max(0, prev.manualTimer.remainingSeconds + deltaMinutes * 60),
      },
    }));
  };

  const handleSetManualDuration = (minutes: number) => {
    setState((prev) => ({
      ...prev,
      manualTimer: {
        durationMinutes: minutes,
        remainingSeconds: minutes * 60,
        isRunning: false,
        lastTickMs: null,
      },
    }));
  };

  const handleNextQuote = () => {
    setState((prev) => ({
      ...prev,
      selectedQuoteIndex: (prev.selectedQuoteIndex + 1) % DAILY_QUOTES.length,
    }));
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleUpdateLesson = (lesson: LessonSummary) => {
    setState((prev) => ({
      ...prev,
      activeLesson: lesson,
      savedPresets: prev.savedPresets.map((p) => (p.id === lesson.id ? lesson : p)),
    }));
  };

  const handleSaveAsPreset = (lesson: LessonSummary) => {
    setState((prev) => ({
      ...prev,
      activeLesson: lesson,
      savedPresets: [...prev.savedPresets, lesson],
    }));
  };

  const handleDeletePreset = (id: string) => {
    setState((prev) => {
      const remaining = prev.savedPresets.filter((p) => p.id !== id);
      const nextActive =
        prev.activeLesson.id === id && remaining.length > 0 ? remaining[0] : prev.activeLesson;
      return {
        ...prev,
        activeLesson: nextActive,
        savedPresets: remaining,
      };
    });
  };

  const handleUpdatePeriods = (periods: BellPeriod[]) => {
    setState((prev) => ({ ...prev, periods }));
  };

  const handleUpdateMilestone = (milestone: MilestoneTarget) => {
    setState((prev) => ({ ...prev, milestone }));
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'board', label: 'Tahta Panosu' },
    { id: 'lesson', label: 'Ders İçeriği' },
    { id: 'schedule', label: 'Zaman & Zil' },
    { id: 'html', label: 'HTML Kodu' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            DersTahta
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-slate-50 border-blue-700 dark:border-sky-400'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tam Ekrandan Çık</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tam Ekran</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {activeTab === 'board' && (
          <SmartboardView
            now={now}
            state={state}
            timerSnapshot={timerSnapshot}
            milestoneSnapshot={milestoneSnapshot}
            onSelectPreset={handleSelectPreset}
            onToggleObjective={handleToggleObjective}
            onSetTimerMode={handleSetTimerMode}
            onToggleManualTimer={handleToggleManualTimer}
            onResetManualTimer={handleResetManualTimer}
            onAdjustManualMinutes={handleAdjustManualMinutes}
            onSetManualDuration={handleSetManualDuration}
            onNextQuote={handleNextQuote}
            onToggleTheme={handleToggleTheme}
            onOpenEditor={() => setActiveTab('lesson')}
          />
        )}

        {activeTab === 'lesson' && (
          <LessonEditorView
            state={state}
            onUpdateLesson={handleUpdateLesson}
            onSaveAsPreset={handleSaveAsPreset}
            onDeletePreset={handleDeletePreset}
            onUpdateDailyNote={(note) =>
              setState((prev) => ({ ...prev, customDailyNote: note }))
            }
            onSelectQuote={(idx) =>
              setState((prev) => ({ ...prev, selectedQuoteIndex: idx }))
            }
            onBackToBoard={() => setActiveTab('board')}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleMilestoneView
            state={state}
            onUpdatePeriods={handleUpdatePeriods}
            onUpdateMilestone={handleUpdateMilestone}
            onBackToBoard={() => setActiveTab('board')}
          />
        )}

        {activeTab === 'html' && (
          <HtmlExportView state={state} onBackToBoard={() => setActiveTab('board')} />
        )}
      </main>
    </div>
  );
}
