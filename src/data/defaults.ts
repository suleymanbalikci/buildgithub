import { BellPeriod, ClassroomBoardState, DailyQuote, LessonSummary } from '../types/classroom';

export const DAILY_QUOTES: DailyQuote[] = [
  {
    id: 'q1',
    text: 'Hayatta en hakiki mürşit ilimdir, fendir.',
    author: 'Mustafa Kemal Atatürk',
    theme: 'Bilim ve Akıl',
  },
  {
    id: 'q2',
    text: 'Bir şeyi gerçekten anlamak istiyorsan, onu başkasına sade bir dille anlatabilmelisin.',
    author: 'Richard Feynman',
    theme: 'Derin Öğrenme',
  },
  {
    id: 'q3',
    text: 'Küçük adımların sürekliliği, büyük sıçramaların tesadüfünden daha güçlüdür.',
    author: 'Cahit Arf',
    theme: 'Sabır ve Çalışma',
  },
  {
    id: 'q4',
    text: 'İlim ilim bilmektir, ilim kendin bilmektir; sen kendini bilmezsin, ya nice okumaktır.',
    author: 'Yunus Emre',
    theme: 'Öz Farkındalık',
  },
  {
    id: 'q5',
    text: 'Zekâdan çok çalışmaya inanırım; başarı, merakla birleşen disiplinin sonucudur.',
    author: 'Aziz Sancar',
    theme: 'Azim ve Merak',
  },
  {
    id: 'q6',
    text: 'Dünle beraber gitti cancağızım, ne kadar söz varsa düne ait. Şimdi yeni şeyler söylemek lazım.',
    author: 'Mevlânâ Celâleddîn-i Rûmî',
    theme: 'Yenilenme',
  },
  {
    id: 'q7',
    text: 'Soru sormaktan çekinmeyen öğrenci, cevabı zaten yarılamış demektir.',
    author: 'Eğitim Atasözü',
    theme: 'Sorgulama',
  },
  {
    id: 'q8',
    text: 'Kitaplar, sessiz öğretmenlerdir; dikkatle dinleyene her gün yeni bir ufuk açarlar.',
    author: 'Ali Fuat Başgil',
    theme: 'Okuma Kültürü',
  },
];

export const DEFAULT_PERIODS: BellPeriod[] = [
  { id: 'p1', label: '1. Ders', start: '08:30', end: '09:10' },
  { id: 'p2', label: '2. Ders', start: '09:20', end: '10:00' },
  { id: 'p3', label: '3. Ders', start: '10:10', end: '10:50' },
  { id: 'p4', label: '4. Ders', start: '11:00', end: '11:40' },
  { id: 'p5', label: '5. Ders', start: '11:50', end: '12:30' },
  { id: 'p6', label: '6. Ders', start: '13:20', end: '14:00' },
  { id: 'p7', label: '7. Ders', start: '14:10', end: '14:50' },
];

export const DEFAULT_PRESETS: LessonSummary[] = [
  {
    id: 'preset-math-10a',
    className: '10-A',
    subject: 'Matematik',
    teacherName: 'Ders Panosu',
    topic: 'İkinci Dereceden Denklemler ve Diskriminant Analizi',
    summary:
      'Bugünkü derste ax² + bx + c = 0 biçimindeki denklemlerin çözüm kümelerini diskriminant (Δ) işaretine göre inceliyor, gerçek kök varlığını örnek problemler üzerinden yorumluyoruz.',
    objectives: [
      { id: 'o1', text: 'Δ > 0, Δ = 0 ve Δ < 0 durumlarında kök sayısını belirlemek', done: true },
      { id: 'o2', text: 'Kökler toplamı ve kökler çarpımı bağıntılarını türetmek', done: false },
      { id: 'o3', text: 'Günlük yaşam modelleme sorularını denklem kurarak çözmek', done: false },
    ],
    keyNotes: [
      'Δ = b² − 4ac',
      'x₁ + x₂ = −b / a',
      'x₁ · x₂ = c / a',
    ],
    nextStep: 'Ders kitabı sayfa 118–120 arası 4. ve 7. soruları deftere çözünüz.',
  },
  {
    id: 'preset-lit-11b',
    className: '11-B',
    subject: 'Türk Dili ve Edebiyatı',
    teacherName: 'Ders Panosu',
    topic: 'Cumhuriyet Dönemi Hikâyesinde Bireyin İç Dünyası',
    summary:
      'İnsan psikolojisini ve iç çatışmaları merkeze alan anlatım tekniklerini (iç monolog, bilinç akışı) örnek metin kesitleri üzerinden çözümlüyoruz.',
    objectives: [
      { id: 'o1', text: 'Bilinç akışı ve iç çözümleme tekniklerini metinde ayırt etmek', done: false },
      { id: 'o2', text: 'Bakış açısı ve anlatıcı tutumunun okur üzerindeki etkisini tartışmak', done: false },
      { id: 'o3', text: 'Kısa bir paragrafta aynı olayı iki farklı anlatıcıyla yeniden kurgulamak', done: false },
    ],
    keyNotes: [
      'İç Monolog · Bilinç Akışı',
      'Hâkim ve Kahraman Bakış Açısı',
      'Peyami Safa · Tarık Buğra',
    ],
    nextStep: 'Seçilen öyküden iki anlatım tekniği örneğini işaretleyerek geliniz.',
  },
  {
    id: 'preset-sci-8c',
    className: '8-C',
    subject: 'Fen Bilimleri',
    teacherName: 'Ders Panosu',
    topic: 'Basınç: Katı, Sıvı ve Gaz Basıncının Günlük Uygulamaları',
    summary:
      'Yüzey alanı ile kuvvet arasındaki ilişkiyi katılarda inceliyor, Pascal prensibinin hidrolik sistemlerdeki çalışma mantığını deneysel örneklerle pekiştiriyoruz.',
    objectives: [
      { id: 'o1', text: 'Katı basıncının ağırlık ve yüzey alanına bağlılığını açıklamak', done: false },
      { id: 'o2', text: 'Sıvı basıncının derinlik ve yoğunlukla değişimini gözlemlemek', done: false },
      { id: 'o3', text: 'Açık hava basıncının günlük yaşamdaki 3 örneğini yorumlamak', done: false },
    ],
    keyNotes: [
      'P = F / S (Pascal · N/m²)',
      'Sıvı Basıncı: P = h · d · g',
      'Pascal Prensibi: Basınç her yöne iletilir',
    ],
    nextStep: 'Çalışma föyündeki basınç karşılaştırma tablosunu tamamlayınız.',
  },
];

export const INITIAL_STATE: ClassroomBoardState = {
  activeLesson: DEFAULT_PRESETS[0],
  savedPresets: DEFAULT_PRESETS,
  periods: DEFAULT_PERIODS,
  milestone: {
    label: '1. Dönem Sonu ve Karne Günü',
    startDate: '2026-09-07',
    date: '2027-01-22',
  },
  selectedQuoteIndex: 0,
  customDailyNote:
    'Derse başlamadan önce masaların üzerindeki gereksiz eşyaları kaldıralım; sadece defter, kalem ve merakımız açık kalsın.',
  timerMode: 'manual',
  manualTimer: {
    durationMinutes: 40,
    remainingSeconds: 40 * 60,
    isRunning: false,
    lastTickMs: null,
  },
  theme: 'light',
};
