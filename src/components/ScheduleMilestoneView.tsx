import React, { useState } from 'react';
import { Plus, Trash2, Check, Save } from 'lucide-react';
import { BellPeriod, ClassroomBoardState, MilestoneTarget } from '../types/classroom';

interface ScheduleMilestoneViewProps {
  state: ClassroomBoardState;
  onUpdatePeriods: (periods: BellPeriod[]) => void;
  onUpdateMilestone: (milestone: MilestoneTarget) => void;
  onBackToBoard: () => void;
}

export const ScheduleMilestoneView: React.FC<ScheduleMilestoneViewProps> = ({
  state,
  onUpdatePeriods,
  onUpdateMilestone,
  onBackToBoard,
}) => {
  const [periods, setPeriods] = useState<BellPeriod[]>(state.periods);
  const [milestone, setMilestone] = useState<MilestoneTarget>(state.milestone);
  const [saved, setSaved] = useState(false);

  const handleAddPeriod = () => {
    const nextNum = periods.length + 1;
    setPeriods((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, label: `${nextNum}. Ders`, start: '15:00', end: '15:40' },
    ]);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePeriods(periods);
    onUpdateMilestone(milestone);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            Zil Programı ve Hedef Geri Sayım Ayarları
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Okulun ders saatlerini ve dönem sonu / sınav geri sayım hedefini yapılandırın.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToBoard}
          className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Tahtaya Dön
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Günlük Ders ve Zil Saatleri
            </h2>
            <button
              type="button"
              onClick={handleAddPeriod}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ders Saati Ekle</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {periods.map((p, idx) => (
              <div
                key={p.id}
                className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
              >
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    value={p.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPeriods((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: val } : item))
                      );
                    }}
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="time"
                    value={p.start}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPeriods((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, start: val } : item))
                      );
                    }}
                    className="w-full px-3 py-1.5 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="time"
                    value={p.end}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPeriods((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, end: val } : item))
                      );
                    }}
                    className="w-full px-3 py-1.5 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPeriods((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    aria-label="Dersi sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Dönem / Sınav Hedef Geri Sayımı
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Hedef Adı
              </label>
              <input
                type="text"
                value={milestone.label}
                onChange={(e) => setMilestone({ ...milestone, label: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                placeholder="Örn: 1. Dönem Sonu"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Dönem Başlangıç Tarihi
              </label>
              <input
                type="date"
                value={milestone.startDate}
                onChange={(e) => setMilestone({ ...milestone, startDate: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Hedef Bitiş Tarihi
              </label>
              <input
                type="date"
                value={milestone.date}
                onChange={(e) => setMilestone({ ...milestone, date: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Ayarlar Kaydedildi</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Programı ve Hedefi Kaydet</span>
                </>
              )}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
};
