import React, { useState } from 'react';
import { Plus, Trash2, Check, Save } from 'lucide-react';
import { DAILY_QUOTES } from '../data/defaults';
import { ClassroomBoardState, LessonSummary } from '../types/classroom';

interface LessonEditorViewProps {
  state: ClassroomBoardState;
  onUpdateLesson: (lesson: LessonSummary) => void;
  onSaveAsPreset: (lesson: LessonSummary) => void;
  onDeletePreset: (id: string) => void;
  onUpdateDailyNote: (note: string) => void;
  onSelectQuote: (index: number) => void;
  onBackToBoard: () => void;
}

export const LessonEditorView: React.FC<LessonEditorViewProps> = ({
  state,
  onUpdateLesson,
  onSaveAsPreset,
  onDeletePreset,
  onUpdateDailyNote,
  onSelectQuote,
  onBackToBoard,
}) => {
  const [draft, setDraft] = useState<LessonSummary>(state.activeLesson);
  const [noteInput, setNoteInput] = useState(state.customDailyNote);
  const [newObjective, setNewObjective] = useState('');
  const [newKeyNote, setNewKeyNote] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateLesson(draft);
    onUpdateDailyNote(noteInput);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleAddObjective = () => {
    const trimmed = newObjective.trim();
    if (!trimmed) return;
    setDraft((prev) => ({
      ...prev,
      objectives: [
        ...prev.objectives,
        { id: `obj-${Date.now()}`, text: trimmed, done: false },
      ],
    }));
    setNewObjective('');
  };

  const handleRemoveObjective = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      objectives: prev.objectives.filter((o) => o.id !== id),
    }));
  };

  const handleAddKeyNote = () => {
    const trimmed = newKeyNote.trim();
    if (!trimmed) return;
    setDraft((prev) => ({
      ...prev,
      keyNotes: [...prev.keyNotes, trimmed],
    }));
    setNewKeyNote('');
  };

  const handleRemoveKeyNote = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      keyNotes: prev.keyNotes.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            Ders İçeriği ve Günün Özeti Düzenleyici
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sınıfa girmeden önce ders özetini, kazanımları ve günün notunu güncelleyin.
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

      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Sınıf / Şube
            </label>
            <input
              type="text"
              value={draft.className}
              onChange={(e) => setDraft({ ...draft, className: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Örn: 10-A"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Ders Adı
            </label>
            <input
              type="text"
              value={draft.subject}
              onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Örn: Matematik"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Pano Başlığı / Öğretmen
            </label>
            <input
              type="text"
              value={draft.teacherName}
              onChange={(e) => setDraft({ ...draft, teacherName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Örn: Ders Panosu"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Günün Konu Başlığı
          </label>
          <input
            type="text"
            value={draft.topic}
            onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Ders Özeti (Öğrencilerin Tahtada Okuyacağı Kısa Açıklama)
          </label>
          <textarea
            rows={3}
            value={draft.summary}
            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Objectives Editor */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Ders Kazanımları / Akış Maddeleri
          </label>
          <div className="space-y-2">
            {draft.objectives.map((obj, index) => (
              <div key={obj.id} className="flex items-center gap-2">
                <span className="font-mono-tabular text-xs text-slate-400 w-6">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <input
                  type="text"
                  value={obj.text}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((prev) => ({
                      ...prev,
                      objectives: prev.objectives.map((item) =>
                        item.id === obj.id ? { ...item, text: val } : item
                      ),
                    }));
                  }}
                  className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveObjective(obj.id)}
                  className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  aria-label="Kazanımı sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newObjective}
              onChange={(e) => setNewObjective(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddObjective();
                }
              }}
              placeholder="Yeni kazanım maddesi ekle..."
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleAddObjective}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ekle</span>
            </button>
          </div>
        </div>

        {/* Key Notes / Formulas */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Temel Kavramlar ve Formüller
          </label>
          <div className="space-y-2">
            {draft.keyNotes.map((note, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((prev) => ({
                      ...prev,
                      keyNotes: prev.keyNotes.map((n, i) => (i === idx ? val : n)),
                    }));
                  }}
                  className="flex-1 px-3 py-1.5 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveKeyNote(idx)}
                  className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  aria-label="Kavramı sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newKeyNote}
              onChange={(e) => setNewKeyNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddKeyNote();
                }
              }}
              placeholder="Formül veya anahtar kavram ekle..."
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleAddKeyNote}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ekle</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Sonraki Adım ve Ödev Hatırlatması
          </label>
          <input
            type="text"
            value={draft.nextStep}
            onChange={(e) => setDraft({ ...draft, nextStep: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Daily Quote Selector & Teacher Note */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Günün Özlü Sözü Seçimi
            </label>
            <select
              value={state.selectedQuoteIndex}
              onChange={(e) => onSelectQuote(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {DAILY_QUOTES.map((q, idx) => (
                <option key={q.id} value={idx}>
                  {q.author} — “{q.text}”
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Günün Özeti / Öğretmen Sınıf Notu
            </label>
            <textarea
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              placeholder="Sınıfa günün kısa mesajı veya hatırlatması..."
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onSaveAsPreset({ ...draft, id: `preset-${Date.now()}` })}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Yeni Hazır Ders Şablonu Olarak Ekle
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors cursor-pointer"
          >
            {savedFeedback ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Değişiklikler Uygulandı</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Tahtaya Uygula ve Kaydet</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Preset Management */}
      {state.savedPresets.length > 1 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Kayıtlı Ders Şablonları
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.savedPresets.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {p.className} · {p.subject}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 ml-2">— {p.topic}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(p);
                      onUpdateLesson(p);
                    }}
                    className="px-3 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Yükle
                  </button>
                  {state.savedPresets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeletePreset(p.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      aria-label="Şablonu sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
