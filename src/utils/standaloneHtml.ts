import { DAILY_QUOTES } from '../data/defaults';
import { ClassroomBoardState } from '../types/classroom';

function escapeJsonForScriptTag(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function generateStandaloneHtml(state: ClassroomBoardState): string {
  const embeddedConfig = {
    activeLesson: state.activeLesson,
    periods: state.periods,
    milestone: state.milestone,
    selectedQuoteIndex: state.selectedQuoteIndex,
    customDailyNote: state.customDailyNote,
    timerMode: state.timerMode,
    manualDurationMinutes: state.manualTimer.durationMinutes,
    theme: state.theme,
    quotes: DAILY_QUOTES,
  };

  const configJson = escapeJsonForScriptTag(embeddedConfig);

  return `<!DOCTYPE html>
<html lang="tr"${state.theme === 'dark' ? ' class="dark"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DersTahta — Akıllı Tahta Ders Panosu</title>
  <style>
    :root {
      --bg: #F8FAFC;
      --surface: #FFFFFF;
      --surface-muted: #F1F5F9;
      --border: #E2E8F0;
      --text: #0F172A;
      --text-muted: #475569;
      --text-soft: #64748B;
      --accent: #1D4ED8;
      --accent-soft: #EFF6FF;
      --ok: #059669;
      --warn: #D97706;
      --danger: #DC2626;
    }
    html.dark {
      --bg: #0B1120;
      --surface: #111827;
      --surface-muted: #1E293B;
      --border: #1E293B;
      --text: #F8FAFC;
      --text-muted: #CBD5E1;
      --text-soft: #94A3B8;
      --accent: #3B82F6;
      --accent-soft: #172554;
      --ok: #10B981;
      --warn: #F59E0B;
      --danger: #EF4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      min-height: 100vh;
    }
    .mono {
      font-family: ui-monospace, 'Cascadia Mono', 'Segoe UI Mono', monospace;
      font-variant-numeric: tabular-nums;
    }
    .shell {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px 28px 36px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
      flex-wrap: wrap;
    }
    .brand {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    button {
      font: inherit;
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
      transition: opacity 0.15s ease, background-color 0.15s ease;
    }
    button:hover { opacity: 0.88; }
    button.primary {
      background: var(--accent);
      color: #FFFFFF;
      border-color: var(--accent);
    }
    .date-strip {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 24px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }
    .date-main {
      font-size: clamp(26px, 3vw, 38px);
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .date-meta {
      font-size: 14px;
      color: var(--text-soft);
      margin-top: 4px;
    }
    .clock-big {
      font-size: clamp(32px, 4vw, 52px);
      font-weight: 700;
      letter-spacing: -0.03em;
    }
    .grid {
      display: grid;
      grid-template-columns: 1.25fr 1fr;
      gap: 24px;
      align-items: stretch;
    }
    @media (max-width: 980px) {
      .grid { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .kicker {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-soft);
    }
    .title-lg {
      font-size: clamp(22px, 2.2vw, 28px);
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.015em;
    }
    .summary-text {
      font-size: 16px;
      color: var(--text-muted);
      line-height: 1.65;
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border);
    }
    .obj-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .obj-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 15px;
      cursor: pointer;
    }
    .obj-item input {
      margin-top: 4px;
      width: 17px;
      height: 17px;
      accent-color: var(--accent);
    }
    .obj-done {
      text-decoration: line-through;
      color: var(--text-soft);
    }
    .notes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
    }
    .note-item {
      background: var(--surface-muted);
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      font-weight: 600;
    }
    .timer-big {
      font-size: clamp(46px, 5.5vw, 72px);
      font-weight: 700;
      letter-spacing: -0.04em;
      line-height: 1;
    }
    .progress-track {
      height: 12px;
      background: var(--surface-muted);
      border-radius: 999px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: var(--accent);
      transition: width 0.4s ease;
    }
    .progress-fill.warn { background: var(--warn); }
    .progress-fill.danger { background: var(--danger); }
    .metrics-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .metric-label { font-size: 12px; color: var(--text-soft); }
    .metric-val { font-size: 18px; font-weight: 700; margin-top: 2px; }
    .quote-row {
      margin-top: 24px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 22px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
    }
    .quote-text {
      font-size: 18px;
      font-weight: 600;
      line-height: 1.5;
    }
    .quote-author {
      font-size: 14px;
      color: var(--text-soft);
      margin-top: 6px;
    }
    .timeline-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(95px, 1fr));
      gap: 8px;
      margin-top: 4px;
    }
    .period-cell {
      padding: 8px 10px;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 12px;
    }
    .period-cell.active {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .period-cell.done { opacity: 0.55; }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.55);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 50;
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      max-width: 680px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .field label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 5px;
      color: var(--text-muted);
    }
    .field input, .field textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg);
      color: var(--text);
      font: inherit;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="shell">
    <header class="topbar">
      <div class="brand">DersTahta</div>
      <div class="toolbar">
        <button id="btn-mode" type="button">Mod: Serbest Sayaç</button>
        <button id="btn-theme" type="button">Tema Değiştir</button>
        <button id="btn-edit" type="button">Tahtayı Düzenle</button>
        <button id="btn-fullscreen" class="primary" type="button">Tam Ekran</button>
      </div>
    </header>

    <section class="date-strip">
      <div>
        <div id="date-full" class="date-main">8 Aralık 2026, Salı</div>
        <div id="date-meta" class="date-meta">2026–2027 Eğitim Yılı · Yılın 50. Haftası</div>
      </div>
      <div id="live-clock" class="clock-big mono">00:00:00</div>
    </section>

    <main class="grid">
      <section class="card">
        <div id="lesson-kicker" class="kicker">10-A · Matematik</div>
        <h1 id="lesson-topic" class="title-lg"></h1>
        <p id="lesson-summary" class="summary-text"></p>
        <hr class="divider" />
        <div>
          <div class="kicker" style="margin-bottom: 10px;">Ders Kazanımları ve Akış</div>
          <ul id="objectives-list" class="obj-list"></ul>
        </div>
        <hr class="divider" />
        <div>
          <div class="kicker" style="margin-bottom: 10px;">Temel Kavramlar ve Formüller</div>
          <div id="notes-grid" class="notes-grid"></div>
        </div>
        <hr class="divider" />
        <div>
          <div class="kicker" style="margin-bottom: 4px;">Sonraki Adım ve Ödev</div>
          <div id="lesson-next" style="font-size: 15px; font-weight: 500;"></div>
        </div>
      </section>

      <section class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div id="timer-status" class="kicker">Sayaç Hazır</div>
          <div id="timer-phase" class="kicker"></div>
        </div>

        <div id="timer-display" class="timer-big mono">40:00</div>

        <div class="progress-track">
          <div id="timer-bar" class="progress-fill" style="width: 0%;"></div>
        </div>

        <div id="manual-controls" class="toolbar">
          <button id="btn-toggle" class="primary" type="button">Başlat</button>
          <button id="btn-reset" type="button">Sıfırla</button>
          <button id="btn-add5" type="button">+5 dk</button>
        </div>

        <div class="metrics-row">
          <div>
            <div class="metric-label">Ders İçi Durum</div>
            <div id="m-percent" class="metric-val mono">%100 Kaldı</div>
          </div>
          <div>
            <div class="metric-label">Sonraki Zil</div>
            <div id="m-nextbell" class="metric-val mono">—</div>
          </div>
          <div>
            <div class="metric-label">Gün Sonuna</div>
            <div id="m-dayleft" class="metric-val mono">—</div>
          </div>
        </div>

        <hr class="divider" />

        <div>
          <div id="milestone-title" class="kicker" style="margin-bottom: 6px;">Hedef Geri Sayımı</div>
          <div id="milestone-countdown" class="mono" style="font-size: 20px; font-weight: 700;">—</div>
          <div id="milestone-sub" class="metric-label" style="margin-top: 4px;">—</div>
        </div>

        <hr class="divider" />

        <div>
          <div class="kicker" style="margin-bottom: 8px;">Günlük Zil Akışı</div>
          <div id="timeline-row" class="timeline-row"></div>
        </div>
      </section>
    </main>

    <section class="quote-row">
      <div style="flex:1; min-width: 260px;">
        <div class="kicker" style="margin-bottom: 4px;">Günün Özlü Sözü ve Sınıf Notu</div>
        <div id="quote-text" class="quote-text"></div>
        <div id="quote-author" class="quote-author"></div>
        <div id="daily-note" style="font-size: 14px; color: var(--text-muted); margin-top: 8px;"></div>
      </div>
      <button id="btn-next-quote" type="button">Sözü Değiştir</button>
    </section>
  </div>

  <div id="edit-modal" class="modal-backdrop">
    <div class="modal">
      <h2 style="font-size: 20px; font-weight: 700;">Tahta İçeriğini Düzenle</h2>
      <div class="field"><label>Sınıf ve Ders</label><input id="in-class" /><input id="in-subject" style="margin-top:6px;" /></div>
      <div class="field"><label>Ders Konusu</label><input id="in-topic" /></div>
      <div class="field"><label>Ders Özeti</label><textarea id="in-summary" rows="3"></textarea></div>
      <div class="field"><label>Kazanımlar (Her satıra bir madde)</label><textarea id="in-objectives" rows="3"></textarea></div>
      <div class="field"><label>Temel Notlar / Formüller (Her satıra bir madde)</label><textarea id="in-notes" rows="2"></textarea></div>
      <div class="field"><label>Sonraki Adım / Ödev</label><input id="in-next" /></div>
      <div class="field"><label>Günün Sınıf Notu</label><textarea id="in-dailynote" rows="2"></textarea></div>
      <div class="field"><label>Manuel Ders Süresi (Dakika)</label><input id="in-duration" type="number" min="1" max="180" /></div>
      <div class="field"><label>Hedef Başlığı ve Tarihi (YYYY-AA-GG)</label><input id="in-m-label" /><input id="in-m-date" type="date" style="margin-top:6px;" /></div>
      <div class="toolbar" style="justify-content: flex-end; margin-top: 6px;">
        <button id="btn-close-modal" type="button">Vazgeç</button>
        <button id="btn-save-modal" class="primary" type="button">Kaydet ve Uygula</button>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const STORAGE_KEY = 'derstahta_standalone_v1';
      const DEFAULT_CFG = ${configJson};
      let state = loadState();
      let remainingSec = (state.manualDurationMinutes || 40) * 60;
      let isRunning = false;

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            return Object.assign({}, DEFAULT_CFG, JSON.parse(raw));
          }
        } catch (e) {}
        return JSON.parse(JSON.stringify(DEFAULT_CFG));
      }

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {}
      }

      function pad(n) { return String(Math.floor(n)).padStart(2, '0'); }

      function parseHHMM(s) {
        const parts = (s || '00:00').split(':');
        return (Number(parts[0]) || 0) * 3600 + (Number(parts[1]) || 0) * 60;
      }

      function fmtMMSS(sec) {
        const c = Math.max(0, Math.floor(sec));
        const h = Math.floor(c / 3600);
        const m = Math.floor((c % 3600) / 60);
        const s = c % 60;
        return h > 0 ? pad(h) + ':' + pad(m) + ':' + pad(s) : pad(m) + ':' + pad(s);
      }

      function fmtVerbose(sec) {
        const c = Math.max(0, Math.floor(sec));
        const h = Math.floor(c / 3600);
        const m = Math.floor((c % 3600) / 60);
        const s = c % 60;
        if (h > 0) return h + ' sa ' + m + ' dk';
        if (m > 0) return m + ' dk ' + s + ' sn';
        return s + ' sn';
      }

      function renderStatic() {
        const L = state.activeLesson;
        document.getElementById('lesson-kicker').textContent = L.className + ' · ' + L.subject;
        document.getElementById('lesson-topic').textContent = L.topic;
        document.getElementById('lesson-summary').textContent = L.summary;
        document.getElementById('lesson-next').textContent = L.nextStep;

        const objEl = document.getElementById('objectives-list');
        objEl.innerHTML = '';
        (L.objectives || []).forEach(function (item, idx) {
          const li = document.createElement('li');
          li.className = 'obj-item';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = !!item.done;
          cb.addEventListener('change', function () {
            L.objectives[idx].done = cb.checked;
            saveState();
            renderStatic();
          });
          const span = document.createElement('span');
          span.textContent = item.text;
          if (item.done) span.className = 'obj-done';
          li.appendChild(cb);
          li.appendChild(span);
          objEl.appendChild(li);
        });

        const notesEl = document.getElementById('notes-grid');
        notesEl.innerHTML = '';
        (L.keyNotes || []).forEach(function (note) {
          const div = document.createElement('div');
          div.className = 'note-item';
          div.textContent = note;
          notesEl.appendChild(div);
        });

        const q = state.quotes[state.selectedQuoteIndex % state.quotes.length];
        document.getElementById('quote-text').textContent = '“' + q.text + '”';
        document.getElementById('quote-author').textContent = q.author + ' · ' + q.theme;
        document.getElementById('daily-note').textContent = state.customDailyNote ? 'Öğretmen Notu: ' + state.customDailyNote : '';

        document.getElementById('btn-mode').textContent =
          state.timerMode === 'schedule' ? 'Mod: Zil Programı' : 'Mod: Serbest Sayaç';
        document.getElementById('manual-controls').style.display =
          state.timerMode === 'schedule' ? 'none' : 'flex';
      }

      function tick() {
        const now = new Date();
        const months = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
        const days = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
        const startYear = new Date(now.getFullYear(), 0, 1);
        const week = Math.ceil((Math.floor((now - startYear) / 86400000) + startYear.getDay() + 1) / 7);

        document.getElementById('date-full').textContent =
          now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear() + ', ' + days[now.getDay()];
        document.getElementById('date-meta').textContent =
          'Yılın ' + week + '. Haftası · ' + pad(now.getDate()) + '.' + pad(now.getMonth() + 1) + '.' + now.getFullYear();
        document.getElementById('live-clock').textContent =
          pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());

        const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
        const periods = (state.periods || []).slice().sort(function (a, b) { return parseHHMM(a.start) - parseHHMM(b.start); });

        let activeP = null;
        let nextP = null;
        const tl = document.getElementById('timeline-row');
        tl.innerHTML = '';

        periods.forEach(function (p) {
          const s = parseHHMM(p.start);
          const e = parseHHMM(p.end);
          const cell = document.createElement('div');
          cell.className = 'period-cell';
          if (nowSec >= e) {
            cell.classList.add('done');
          } else if (nowSec >= s && nowSec < e) {
            activeP = p;
            cell.classList.add('active');
          } else if (!nextP && nowSec < s) {
            nextP = p;
          }
          const t1 = document.createElement('div');
          t1.style.fontWeight = '700';
          t1.textContent = p.label;
          const t2 = document.createElement('div');
          t2.className = 'mono';
          t2.style.color = 'var(--text-soft)';
          t2.textContent = p.start + '–' + p.end;
          cell.appendChild(t1);
          cell.appendChild(t2);
          tl.appendChild(cell);
        });

        const lastP = periods[periods.length - 1];
        const dayEnd = lastP ? parseHHMM(lastP.end) : null;
        document.getElementById('m-dayleft').textContent =
          dayEnd && nowSec < dayEnd ? fmtVerbose(dayEnd - nowSec) : 'Tamamlandı';

        if (activeP) {
          document.getElementById('m-nextbell').textContent = fmtVerbose(parseHHMM(activeP.end) - nowSec);
        } else if (nextP) {
          document.getElementById('m-nextbell').textContent = fmtVerbose(parseHHMM(nextP.start) - nowSec);
        } else {
          document.getElementById('m-nextbell').textContent = '—';
        }

        let rem = remainingSec;
        let tot = Math.max(60, (state.manualDurationMinutes || 40) * 60);
        let statusTxt = isRunning ? 'Sayaç Çalışıyor' : 'Sayaç Duraklatıldı';

        if (state.timerMode === 'schedule') {
          if (activeP) {
            const s = parseHHMM(activeP.start);
            const e = parseHHMM(activeP.end);
            tot = Math.max(1, e - s);
            rem = Math.max(0, e - nowSec);
            statusTxt = activeP.label + ' İşleniyor';
          } else if (nextP) {
            tot = 600;
            rem = Math.max(0, parseHHMM(nextP.start) - nowSec);
            statusTxt = 'Teneffüs / Sonraki Derse Kalan';
          } else {
            tot = 1;
            rem = 0;
            statusTxt = 'Ders Günü Tamamlandı';
          }
        } else if (isRunning && remainingSec > 0) {
          remainingSec -= 1;
          rem = remainingSec;
        }

        const elapsedPct = Math.min(100, Math.max(0, Math.round(((tot - rem) / tot) * 100)));
        const remPct = 100 - elapsedPct;
        document.getElementById('timer-display').textContent = fmtMMSS(rem);
        document.getElementById('m-percent').textContent = '%' + remPct + ' Kaldı';
        document.getElementById('timer-status').textContent = statusTxt;
        document.getElementById('timer-phase').textContent =
          elapsedPct < 20 ? 'Giriş Aşaması' : elapsedPct < 70 ? 'Ana Anlatım' : elapsedPct < 90 ? 'Uygulama' : 'Özet ve Kapanış';

        const bar = document.getElementById('timer-bar');
        bar.style.width = elapsedPct + '%';
        bar.className = 'progress-fill' + (rem <= 60 ? ' danger' : rem <= 300 ? ' warn' : '');

        // Milestone
        const target = new Date((state.milestone.date || '2027-01-22') + 'T17:00:00');
        const diff = Math.max(0, Math.floor((target - now) / 1000));
        const d = Math.floor(diff / 86400);
        const h = Math.floor((diff % 86400) / 3600);
        const m = Math.floor((diff % 3600) / 60);
        document.getElementById('milestone-title').textContent = state.milestone.label || 'Hedef Geri Sayımı';
        document.getElementById('milestone-countdown').textContent =
          diff === 0 ? 'Hedef Tarihe Ulaşıldı' : d + ' Gün · ' + h + ' Saat · ' + m + ' Dakika';
        document.getElementById('milestone-sub').textContent = 'Hedef Tarihi: ' + (state.milestone.date || '');
      }

      document.getElementById('btn-toggle').addEventListener('click', function () {
        isRunning = !isRunning;
        this.textContent = isRunning ? 'Duraklat' : 'Devam Et';
      });
      document.getElementById('btn-reset').addEventListener('click', function () {
        isRunning = false;
        remainingSec = (state.manualDurationMinutes || 40) * 60;
        document.getElementById('btn-toggle').textContent = 'Başlat';
        tick();
      });
      document.getElementById('btn-add5').addEventListener('click', function () {
        remainingSec += 300;
        tick();
      });
      document.getElementById('btn-mode').addEventListener('click', function () {
        state.timerMode = state.timerMode === 'schedule' ? 'manual' : 'schedule';
        saveState();
        renderStatic();
        tick();
      });
      document.getElementById('btn-theme').addEventListener('click', function () {
        document.documentElement.classList.toggle('dark');
        state.theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        saveState();
      });
      document.getElementById('btn-next-quote').addEventListener('click', function () {
        state.selectedQuoteIndex = (state.selectedQuoteIndex + 1) % state.quotes.length;
        saveState();
        renderStatic();
      });
      document.getElementById('btn-fullscreen').addEventListener('click', function () {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(function () {});
        } else {
          document.exitFullscreen().catch(function () {});
        }
      });

      const modal = document.getElementById('edit-modal');
      document.getElementById('btn-edit').addEventListener('click', function () {
        const L = state.activeLesson;
        document.getElementById('in-class').value = L.className;
        document.getElementById('in-subject').value = L.subject;
        document.getElementById('in-topic').value = L.topic;
        document.getElementById('in-summary').value = L.summary;
        document.getElementById('in-objectives').value = (L.objectives || []).map(function (o) { return o.text; }).join('\\n');
        document.getElementById('in-notes').value = (L.keyNotes || []).join('\\n');
        document.getElementById('in-next').value = L.nextStep;
        document.getElementById('in-dailynote').value = state.customDailyNote || '';
        document.getElementById('in-duration').value = state.manualDurationMinutes || 40;
        document.getElementById('in-m-label').value = state.milestone.label || '';
        document.getElementById('in-m-date').value = state.milestone.date || '';
        modal.classList.add('open');
      });
      document.getElementById('btn-close-modal').addEventListener('click', function () {
        modal.classList.remove('open');
      });
      document.getElementById('btn-save-modal').addEventListener('click', function () {
        const L = state.activeLesson;
        L.className = document.getElementById('in-class').value.trim() || L.className;
        L.subject = document.getElementById('in-subject').value.trim() || L.subject;
        L.topic = document.getElementById('in-topic').value.trim() || L.topic;
        L.summary = document.getElementById('in-summary').value.trim();
        L.objectives = document.getElementById('in-objectives').value
          .split('\\n').map(function (s) { return s.trim(); }).filter(Boolean)
          .map(function (t, i) { return { id: 'o' + i, text: t, done: false }; });
        L.keyNotes = document.getElementById('in-notes').value
          .split('\\n').map(function (s) { return s.trim(); }).filter(Boolean);
        L.nextStep = document.getElementById('in-next').value.trim();
        state.customDailyNote = document.getElementById('in-dailynote').value.trim();
        state.manualDurationMinutes = Math.max(1, Number(document.getElementById('in-duration').value) || 40);
        remainingSec = state.manualDurationMinutes * 60;
        isRunning = false;
        state.milestone.label = document.getElementById('in-m-label').value.trim() || state.milestone.label;
        state.milestone.date = document.getElementById('in-m-date').value || state.milestone.date;
        saveState();
        modal.classList.remove('open');
        renderStatic();
        tick();
      });

      renderStatic();
      tick();
      setInterval(tick, 1000);
    })();
  </script>
</body>
</html>`;
}
