import React from 'react';
import {
  CheckSquare,
  Square,
  Play,
  Pause,
  RotateCcw,
  Plus,
  RefreshCw,
  Sun,
  Moon,
  Clock,
  Calendar,
  BookOpen,
  Quote,
} from 'lucide-react';
import { DAILY_QUOTES } from '../data/defaults';
import { ClassroomBoardState, LessonSummary, TimerMode } from '../types/classroom';
import {
  ActiveTimerSnapshot,
  MilestoneSnapshot,
  formatDurationVerbose,
  formatMMSS,
  formatTurkishDate,
} from '../utils/timeEngine';

interface SmartboardViewProps {
  now: Date;
  state: ClassroomBoardState;
  timerSnapshot: ActiveTimerSnapshot;
  milestoneSnapshot: MilestoneSnapshot;
  onSelectPreset: (preset: LessonSummary) => void;
  onToggleObjective: (id: string) => void;
  onSetTimerMode: (mode: TimerMode) => void;
  onToggleManualTimer: () => void;
  onResetManualTimer: () => void;
  onAdjustManualMinutes: (deltaMinutes: number) => void;
  onSetManualDuration: (minutes: number) => void;
  onNextQuote: () => void;
  onToggleTheme: () => void;
  onOpenEditor: () => void;
}

export const SmartboardView: React.FC<SmartboardViewProps> = ({
  now,
  state,
  timerSnapshot,
  milestoneSnapshot,
  onSelectPreset,
  onToggleObjective,
  onSetTimerMode,
  onToggleManualTimer,
  onResetManualTimer,
  onAdjustManualMinutes,
  onSetManualDuration,
  onNextQuote,
  onToggleTheme,
  onOpenEditor,
}) => {
  const dateInfo = formatTurkishDate(now);
  const lesson = state.activeLesson;
  const quote = DAILY_QUOTES[state.selectedQuoteIndex % DAILY_QUOTES.length];
  const completedObjCount = lesson.objectives.filter((o) => o.done).length;

  const urgencyBarColor =
    timerSnapshot.urgency === 'critical'
      ? 'bg-red-600 dark:bg-red-500'
      : timerSnapshot.urgency === 'warning'
      ? 'bg-amber-600 dark:bg-amber-500'
      : 'bg-blue-700 dark:bg-sky-500';

  const urgencyTextColor =
    timerSnapshot.urgency === 'critical'
      ? 'text-red-700 dark:text-red-400'
      : timerSnapshot.urgency === 'warning'
      ? 'text-amber-700 dark:text-amber-400'
      : 'text-blue-700 dark:text-sky-400';

  return (
    <div className="space-y-6">
      {/* Workspace Toolbar (below header) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Hazır Dersler:
          </span>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
            {state.savedPresets.map((preset) => {
              const isActive = preset.id === lesson.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {preset.className} · {preset.subject}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onSetTimerMode('manual')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.timerMode === 'manual'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Serbest Sayaç
            </button>
            <button
              type="button"
              onClick={() => onSetTimerMode('schedule')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.timerMode === 'schedule'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Zil Programı
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {state.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Aydınlık Tahta</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Koyu Tahta</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Date & Live Clock Strip */}
      <section className="flex flex-wrap items-end justify-between gap-6 py-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{dateInfo.shortDate}</span>
            <span aria-hidden="true">·</span>
            <span>Yılın {dateInfo.weekOfYear}. Haftası</span>
            <span aria-hidden="true">·</span>
            <span>{timerSnapshot.currentPeriodLabel}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {dateInfo.fullDate}, {dateInfo.dayName}
          </h1>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Güncel Sınıf Saati
          </div>
          <div className="font-mono-tabular text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {dateInfo.clock}
          </div>
        </div>
      </section>

      {/* Main Two-Column Smartboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Lesson Summary & Checkable Objectives */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                  <BookOpen className="w-4 h-4 text-blue-700 dark:text-sky-400" aria-hidden="true" />
                  <span>{lesson.className}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.teacherName}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-2">
                  {lesson.topic}
                </h2>
              </div>

              <button
                type="button"
                onClick={onOpenEditor}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                İçeriği Düzenle
              </button>
            </div>

            <p className="text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300">
              {lesson.summary}
            </p>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Interactive Objectives */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ders Kazanımları ve İşleniş Sırası
                </h3>
                <span className="font-mono-tabular text-xs font-medium text-slate-500 dark:text-slate-400">
                  {completedObjCount} / {lesson.objectives.length} Tamamlandı
                </span>
              </div>

              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {lesson.objectives.map((obj) => (
                  <li key={obj.id}>
                    <button
                      type="button"
                      onClick={() => onToggleObjective(obj.id)}
                      className="w-full py-3 flex items-start gap-3 text-left group cursor-pointer"
                    >
                      {obj.done ? (
                        <CheckSquare
                          className="w-5 h-5 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="w-5 h-5 mt-0.5 text-slate-400 dark:text-slate-500 group-hover:text-blue-700 dark:group-hover:text-sky-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`text-base leading-snug transition-colors ${
                          obj.done
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {obj.text}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {lesson.keyNotes.length > 0 && (
              <>
                <hr className="border-slate-200 dark:border-slate-800" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Tahtada Kalacak Temel Kavramlar ve Formüller
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {lesson.keyNotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 font-mono-tabular"
                      >
                        {note}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Sonraki Adım ve Ödev Hatırlatması
            </div>
            <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200">
              {lesson.nextStep}
            </p>
          </div>
        </section>

        {/* Right Column: In-Depth Remaining Time */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock className={`w-4 h-4 ${urgencyTextColor}`} aria-hidden="true" />
                <span className={`text-sm font-semibold ${urgencyTextColor}`}>
                  {timerSnapshot.statusLabel}
                </span>
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {timerSnapshot.phaseLabel}
              </span>
            </div>

            {/* Hero Countdown */}
            <div>
              <div className="font-mono-tabular text-6xl sm:text-7xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-none">
                {formatMMSS(timerSnapshot.remainingSeconds)}
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mt-3 font-mono-tabular">
                <span>Geçen: {formatDurationVerbose(timerSnapshot.elapsedSeconds)} (%{timerSnapshot.progressPercent})</span>
                <span>Kalan: %{timerSnapshot.remainingPercent}</span>
              </div>
            </div>

            {/* Progress Track with Phase Reference */}
            <div className="space-y-2">
              <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${urgencyBarColor}`}
                  style={{ width: `${timerSnapshot.progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 dark:text-slate-500 font-mono-tabular">
                <span>Giriş</span>
                <span>Anlatım</span>
                <span>Uygulama</span>
                <span>Özet</span>
              </div>
            </div>

            {/* Manual Timer Controls */}
            {state.timerMode === 'manual' && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleManualTimer}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {state.manualTimer.isRunning ? (
                      <>
                        <Pause className="w-4 h-4" aria-hidden="true" />
                        <span>Duraklat</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>Başlat</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onResetManualTimer}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sıfırla</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAdjustManualMinutes(1)}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>1 dk</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAdjustManualMinutes(5)}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>5 dk</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Hızlı Süre:</span>
                  {[30, 40, 45, 50].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onSetManualDuration(mins)}
                      className={`px-2.5 py-1 rounded-md font-mono-tabular transition-colors cursor-pointer ${
                        state.manualTimer.durationMinutes === mins
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {mins} dk
                    </button>
                  ))}
                </div>
              </div>
            )}

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Multi-Layer Remaining Time Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Sonraki Zile</div>
                <div className="font-mono-tabular text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {timerSnapshot.nextBellSeconds !== null
                    ? formatDurationVerbose(timerSnapshot.nextBellSeconds)
                    : '—'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {timerSnapshot.nextBellLabel}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Gün Sonuna</div>
                <div className="font-mono-tabular text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {timerSnapshot.schoolDayRemainingSeconds !== null
                    ? formatDurationVerbose(timerSnapshot.schoolDayRemainingSeconds)
                    : 'Tamamlandı'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {timerSnapshot.completedPeriodsCount} / {timerSnapshot.totalPeriodsCount} Ders Bitti
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Ders İçi Pay</div>
                <div className="font-mono-tabular text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  %{timerSnapshot.remainingPercent}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Kalan oran
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Deep Milestone / Term Countdown */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {milestoneSnapshot.label}
                </span>
                <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                  {milestoneSnapshot.targetDateFormatted}
                </span>
              </div>

              {milestoneSnapshot.isPast ? (
                <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Hedef tarihe ulaşıldı
                </div>
              ) : (
                <>
                  <div className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-slate-50">
                    {milestoneSnapshot.days} Gün · {String(milestoneSnapshot.hours).padStart(2, '0')} Saat ·{' '}
                    {String(milestoneSnapshot.minutes).padStart(2, '0')} Dakika ·{' '}
                    {String(milestoneSnapshot.seconds).padStart(2, '0')} Sn
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-700 dark:bg-slate-300"
                        style={{ width: `${milestoneSnapshot.progressPercent}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                      Dönem %{milestoneSnapshot.progressPercent}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Daily Bell Timeline */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
              Günlük Ders Akışı
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {timerSnapshot.periodTimeline.map((p) => (
                <div
                  key={p.id}
                  className={`px-2.5 py-2 rounded-lg border text-xs ${
                    p.status === 'active'
                      ? 'border-blue-700 dark:border-sky-500 bg-blue-50/70 dark:bg-sky-950/50 text-slate-900 dark:text-slate-100'
                      : p.status === 'completed'
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-semibold truncate">{p.label}</div>
                  <div className="font-mono-tabular text-[11px] opacity-80">
                    {p.start}–{p.end}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Full-Width Section: Daily Quote & Teacher Essence Note */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-4xl">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Quote className="w-3.5 h-3.5 text-blue-700 dark:text-sky-400" aria-hidden="true" />
            <span>Günün Özlü Sözü</span>
            <span aria-hidden="true">·</span>
            <span>{quote.theme}</span>
          </div>

          <blockquote className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
            “{quote.text}”
          </blockquote>

          <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
            {quote.author}
          </div>

          {state.customDailyNote.trim() && (
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Günün Özeti / Öğretmen Notu: </span>
              {state.customDailyNote}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNextQuote}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sözü Değiştir</span>
          </button>
        </div>
      </section>
    </div>
  );
};
