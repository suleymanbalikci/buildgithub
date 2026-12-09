import { BellPeriod, MilestoneTarget, TimerMode } from '../types/classroom';

export interface ActiveTimerSnapshot {
  statusLabel: string;
  phaseLabel: string;
  urgency: 'normal' | 'warning' | 'critical' | 'idle';
  remainingSeconds: number;
  totalSeconds: number;
  elapsedSeconds: number;
  progressPercent: number;
  remainingPercent: number;
  currentPeriodLabel: string;
  nextBellLabel: string;
  nextBellSeconds: number | null;
  schoolDayRemainingSeconds: number | null;
  completedPeriodsCount: number;
  totalPeriodsCount: number;
  periodTimeline: Array<{
    id: string;
    label: string;
    start: string;
    end: string;
    status: 'completed' | 'active' | 'upcoming';
    progress: number;
  }>;
}

export interface MilestoneSnapshot {
  label: string;
  targetDateFormatted: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDaysLeft: number;
  progressPercent: number;
  isPast: boolean;
}

export function parseTimeToSecondsOfDay(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  return h * 3600 + m * 60;
}

export function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationVerbose(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;

  if (hrs > 0) {
    return `${hrs} sa ${mins} dk`;
  }
  if (mins > 0) {
    return `${mins} dk ${secs} sn`;
  }
  return `${secs} sn`;
}

export function formatTurkishDate(now: Date): {
  fullDate: string;
  dayName: string;
  shortDate: string;
  clock: string;
  weekOfYear: number;
} {
  const months = [
    'Ocak',
    'Şubat',
    'Mart',
    'Nisan',
    'Mayıs',
    'Haziran',
    'Temmuz',
    'Ağustos',
    'Eylül',
    'Ekim',
    'Kasım',
    'Aralık',
  ];
  const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  const day = now.getDate();
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  const dayName = days[now.getDay()];

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const startOfYear = new Date(year, 0, 1);
  const pastDays = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
  const weekOfYear = Math.ceil((pastDays + startOfYear.getDay() + 1) / 7);

  return {
    fullDate: `${day} ${month} ${year}`,
    dayName,
    shortDate: `${String(day).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${year}`,
    clock: `${hh}:${mm}:${ss}`,
    weekOfYear,
  };
}

export function computeLessonPhase(progressPercent: number): string {
  if (progressPercent < 20) return '1. Aşama · Giriş ve Hazırlık';
  if (progressPercent < 70) return '2. Aşama · Ana Anlatım ve Örnekler';
  if (progressPercent < 90) return '3. Aşama · Uygulama ve Pekiştirme';
  return '4. Aşama · Özet ve Kapanış';
}

export function computeTimerSnapshot(
  now: Date,
  mode: TimerMode,
  manualDurationMinutes: number,
  manualRemainingSeconds: number,
  manualRunning: boolean,
  periods: BellPeriod[]
): ActiveTimerSnapshot {
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const sorted = [...periods].sort(
    (a, b) => parseTimeToSecondsOfDay(a.start) - parseTimeToSecondsOfDay(b.start)
  );

  let activePeriod: BellPeriod | null = null;
  let nextPeriod: BellPeriod | null = null;
  let completedCount = 0;

  const periodTimeline = sorted.map((p) => {
    const startSec = parseTimeToSecondsOfDay(p.start);
    const endSec = parseTimeToSecondsOfDay(p.end);
    if (nowSec >= endSec) {
      completedCount += 1;
      return { ...p, status: 'completed' as const, progress: 100 };
    }
    if (nowSec >= startSec && nowSec < endSec) {
      activePeriod = p;
      const total = Math.max(1, endSec - startSec);
      const progress = Math.min(100, Math.max(0, ((nowSec - startSec) / total) * 100));
      return { ...p, status: 'active' as const, progress };
    }
    if (!nextPeriod && nowSec < startSec) {
      nextPeriod = p;
    }
    return { ...p, status: 'upcoming' as const, progress: 0 };
  });

  const lastPeriod = sorted[sorted.length - 1];
  const schoolDayEndSec = lastPeriod ? parseTimeToSecondsOfDay(lastPeriod.end) : null;
  const schoolDayRemainingSeconds =
    schoolDayEndSec !== null && nowSec < schoolDayEndSec ? schoolDayEndSec - nowSec : null;

  let nextBellLabel = 'Günlük ders programı tamamlandı';
  let nextBellSeconds: number | null = null;

  if (activePeriod) {
    const endSec = parseTimeToSecondsOfDay((activePeriod as BellPeriod).end);
    nextBellLabel = `${(activePeriod as BellPeriod).label} bitiş ziline`;
    nextBellSeconds = Math.max(0, endSec - nowSec);
  } else if (nextPeriod) {
    const startSec = parseTimeToSecondsOfDay((nextPeriod as BellPeriod).start);
    nextBellLabel = `${(nextPeriod as BellPeriod).label} başlangıç ziline`;
    nextBellSeconds = Math.max(0, startSec - nowSec);
  }

  if (mode === 'schedule') {
    if (activePeriod) {
      const p = activePeriod as BellPeriod;
      const startSec = parseTimeToSecondsOfDay(p.start);
      const endSec = parseTimeToSecondsOfDay(p.end);
      const totalSeconds = Math.max(1, endSec - startSec);
      const remainingSeconds = Math.max(0, endSec - nowSec);
      const elapsedSeconds = totalSeconds - remainingSeconds;
      const progressPercent = Math.round((elapsedSeconds / totalSeconds) * 100);
      const remainingPercent = 100 - progressPercent;

      let urgency: ActiveTimerSnapshot['urgency'] = 'normal';
      let statusLabel = 'Ders İşleniyor';
      if (remainingSeconds <= 60) {
        urgency = 'critical';
        statusLabel = 'Son 1 Dakika · Kapanış';
      } else if (remainingSeconds <= 300) {
        urgency = 'warning';
        statusLabel = 'Son 5 Dakika · Toparlama';
      }

      return {
        statusLabel,
        phaseLabel: computeLessonPhase(progressPercent),
        urgency,
        remainingSeconds,
        totalSeconds,
        elapsedSeconds,
        progressPercent,
        remainingPercent,
        currentPeriodLabel: `${p.label} (${p.start}–${p.end})`,
        nextBellLabel,
        nextBellSeconds,
        schoolDayRemainingSeconds,
        completedPeriodsCount: completedCount,
        totalPeriodsCount: sorted.length,
        periodTimeline,
      };
    }

    if (nextPeriod) {
      const np = nextPeriod as BellPeriod;
      const startSec = parseTimeToSecondsOfDay(np.start);
      const remainingSeconds = Math.max(0, startSec - nowSec);
      return {
        statusLabel: completedCount === 0 ? 'Ders Öncesi Hazırlık' : 'Teneffüs Arası',
        phaseLabel: `${np.label} ${np.start} itibarıyla başlıyor`,
        urgency: remainingSeconds <= 60 ? 'warning' : 'idle',
        remainingSeconds,
        totalSeconds: Math.max(600, remainingSeconds),
        elapsedSeconds: 0,
        progressPercent: 0,
        remainingPercent: 100,
        currentPeriodLabel: completedCount === 0 ? 'Okul Başlangıcı Bekleniyor' : 'Teneffüs',
        nextBellLabel,
        nextBellSeconds,
        schoolDayRemainingSeconds,
        completedPeriodsCount: completedCount,
        totalPeriodsCount: sorted.length,
        periodTimeline,
      };
    }

    return {
      statusLabel: 'Ders Günü Tamamlandı',
      phaseLabel: 'Tüm ders saatleri sona erdi',
      urgency: 'idle',
      remainingSeconds: 0,
      totalSeconds: 1,
      elapsedSeconds: 1,
      progressPercent: 100,
      remainingPercent: 0,
      currentPeriodLabel: 'Program Dışı',
      nextBellLabel,
      nextBellSeconds: null,
      schoolDayRemainingSeconds: null,
      completedPeriodsCount: completedCount,
      totalPeriodsCount: sorted.length,
      periodTimeline,
    };
  }

  // Manual mode
  const totalSeconds = Math.max(60, manualDurationMinutes * 60);
  const remainingSeconds = Math.max(0, Math.min(totalSeconds, manualRemainingSeconds));
  const elapsedSeconds = totalSeconds - remainingSeconds;
  const progressPercent = Math.round((elapsedSeconds / totalSeconds) * 100);
  const remainingPercent = 100 - progressPercent;

  let urgency: ActiveTimerSnapshot['urgency'] = manualRunning ? 'normal' : 'idle';
  let statusLabel = manualRunning ? 'Sayaç Çalışıyor' : 'Sayaç Duraklatıldı';

  if (remainingSeconds === 0) {
    urgency = 'critical';
    statusLabel = 'Süre Doldu';
  } else if (remainingSeconds <= 60) {
    urgency = 'critical';
    statusLabel = 'Son 1 Dakika · Kapanış';
  } else if (remainingSeconds <= 300) {
    urgency = 'warning';
    statusLabel = 'Son 5 Dakika · Toparlama';
  }

  return {
    statusLabel,
    phaseLabel: computeLessonPhase(progressPercent),
    urgency,
    remainingSeconds,
    totalSeconds,
    elapsedSeconds,
    progressPercent,
    remainingPercent,
    currentPeriodLabel: activePeriod
      ? `${(activePeriod as BellPeriod).label} (${(activePeriod as BellPeriod).start}–${(activePeriod as BellPeriod).end})`
      : `${manualDurationMinutes} Dakikalık Ders Sayacı`,
    nextBellLabel,
    nextBellSeconds,
    schoolDayRemainingSeconds,
    completedPeriodsCount: completedCount,
    totalPeriodsCount: sorted.length,
    periodTimeline,
  };
}

export function computeMilestoneSnapshot(now: Date, milestone: MilestoneTarget): MilestoneSnapshot {
  const target = new Date(`${milestone.date}T17:00:00`);
  const start = new Date(`${milestone.startDate}T08:30:00`);
  const diffMs = target.getTime() - now.getTime();
  const isPast = diffMs <= 0;
  const clampedMs = Math.max(0, diffMs);

  const totalSeconds = Math.floor(clampedMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const spanMs = Math.max(86400000, target.getTime() - start.getTime());
  const elapsedMs = Math.max(0, Math.min(spanMs, now.getTime() - start.getTime()));
  const progressPercent = isPast ? 100 : Math.round((elapsedMs / spanMs) * 100);

  const months = [
    'Ocak',
    'Şubat',
    'Mart',
    'Nisan',
    'Mayıs',
    'Haziran',
    'Temmuz',
    'Ağustos',
    'Eylül',
    'Ekim',
    'Kasım',
    'Aralık',
  ];
  const targetDateFormatted = `${target.getDate()} ${months[target.getMonth()]} ${target.getFullYear()}`;

  return {
    label: milestone.label,
    targetDateFormatted,
    days,
    hours,
    minutes,
    seconds,
    totalDaysLeft: Math.ceil(clampedMs / 86400000),
    progressPercent,
    isPast,
  };
}
