import React, { useMemo, useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import { ClassroomBoardState } from '../types/classroom';
import { generateStandaloneHtml } from '../utils/standaloneHtml';

interface HtmlExportViewProps {
  state: ClassroomBoardState;
  onBackToBoard: () => void;
}

export const HtmlExportView: React.FC<HtmlExportViewProps> = ({ state, onBackToBoard }) => {
  const [copied, setCopied] = useState(false);

  const htmlCode = useMemo(() => generateStandaloneHtml(state), [state]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
      const area = document.createElement('textarea');
      area.value = htmlCode;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'akilli-tahta-panosu.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            Tek Dosya HTML Uygulama Çıktısı
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            İnternet bağlantısı olmadan akıllı tahtada çift tıklayıp açabileceğiniz bağımsız HTML dosyası.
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

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Bu HTML dosyası, mevcut ders özetinizi, zil saatlerinizi, derinlemesine kalan süre sayacını ve günün sözünü tek bir dosyada içerir.
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>HTML Kodu Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tüm HTML Kodunu Kopyala</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>.html Dosyası İndir</span>
            </button>
          </div>
        </div>

        <pre className="w-full max-h-[540px] overflow-auto p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono-tabular text-slate-800 dark:text-slate-200 leading-relaxed select-all">
          <code>{htmlCode}</code>
        </pre>
      </section>
    </div>
  );
};
