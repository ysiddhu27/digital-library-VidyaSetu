import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  HelpCircle,
  List,
  Minus,
  Plus,
  Sparkles,
  Volume2,
  Square,
  X,
} from 'lucide-react';
import { downloadBookPdf } from '../utils/pdfExport';
import { getBookTitle } from '../data/i18n';

const READER_THEMES = {
  paper: {
    label: 'Paper',
    bg: 'bg-[#FCF9F2]',
    text: 'text-[#1F2937]',
    muted: 'text-[#5A6478]',
    border: 'border-[#E7E2D8]',
    card: 'bg-[#F5EFE2]',
  },
  white: {
    label: 'Light',
    bg: 'bg-white',
    text: 'text-[#111827]',
    muted: 'text-[#6B7280]',
    border: 'border-stone-200',
    card: 'bg-stone-50',
  },
  night: {
    label: 'Night',
    bg: 'bg-[#141A23]',
    text: 'text-[#E5E9F0]',
    muted: 'text-[#9CA8B8]',
    border: 'border-[#273142]',
    card: 'bg-[#1E2735]',
  },
};

export default function BookReader({
  book,
  lang = 'en',
  t,
  completedChapters,
  isDownloaded,
  isBookmarked,
  linkedQuiz,
  onClose,
  onToggleCompleteChapter,
  onToggleDownload,
  onToggleBookmark,
  onStartQuiz,
  onNotify,
}) {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [fontSize, setFontSize] = useState(18);
  const [themeKey, setThemeKey] = useState('paper');
  const [showToc, setShowToc] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const chapter = book.chapters[chapterIndex] || book.chapters[0];
  const chapterKey = `${book.id}:${chapter.id}`;
  const isChapterDone = completedChapters.includes(chapterKey);
  const theme = READER_THEMES[themeKey];

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    stopSpeech();
  }, [chapterIndex, book.id]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify('Read-aloud is not supported in this browser.', 'warning');
      return;
    }
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    const text = [chapter.title, ...chapter.body, ...(chapter.keyPoints || [])].join('. ');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = book.language === 'hi' ? 'hi-IN' : book.language === 'kn' ? 'kn-IN' : 'en-IN';
    utter.rate = 0.95;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  const handlePdfDownload = () => {
    downloadBookPdf(book);
    onNotify(`Downloaded PDF study pack for "${book.titleEn || book.title}".`, 'success');
  };

  const doneCount = book.chapters.filter((ch) =>
    completedChapters.includes(`${book.id}:${ch.id}`)
  ).length;
  const pct = Math.round((doneCount / book.chapters.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FAF8F4]">
      {/* Reader Top Toolbar */}
      <header
        className={`flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b ${theme.border} ${theme.bg} ${theme.text} transition-colors no-print`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${theme.border} hover:bg-[#0F5C56]/10`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t.backToLibrary}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowToc((v) => !v)}
            className={`lg:hidden p-2 rounded-xl border cursor-pointer ${theme.border}`}
            aria-label="Toggle chapters"
          >
            <List className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold truncate">{getBookTitle(book, lang)}</h2>
            <p className={`text-[11px] truncate ${theme.muted}`}>
              {t.gradeLabel} {book.grade} · {t.subjects?.[book.subject] || book.subject} · {doneCount}/{book.chapters.length} ({pct}%)
            </p>
          </div>
        </div>

        {/* Reading Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Font size */}
          <div className={`hidden sm:flex items-center rounded-xl border ${theme.border} overflow-hidden`}>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(14, s - 2))}
              className="px-2 py-1.5 hover:bg-[#0F5C56]/10 cursor-pointer"
              title="Decrease text size"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-semibold">{fontSize}</span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(26, s + 2))}
              className="px-2 py-1.5 hover:bg-[#0F5C56]/10 cursor-pointer"
              title="Increase text size"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Switcher */}
          <div className={`flex items-center rounded-xl border ${theme.border} p-0.5`}>
            {Object.entries(READER_THEMES).map(([k, val]) => (
              <button
                key={k}
                type="button"
                onClick={() => setThemeKey(k)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition ${
                  themeKey === k ? 'bg-[#0F5C56] text-white' : 'hover:bg-[#0F5C56]/10'
                }`}
              >
                {val.label}
              </button>
            ))}
          </div>

          {/* Read Aloud */}
          <button
            type="button"
            onClick={handleToggleSpeech}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              isSpeaking
                ? 'bg-[#D97706] text-white'
                : 'bg-[#EAF4F2] text-[#0F5C56] hover:bg-[#d7ebe7]'
            }`}
          >
            {isSpeaking ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isSpeaking ? t.stopReading : t.readAloud}</span>
          </button>

          {/* Save Offline */}
          <button
            type="button"
            onClick={() => onToggleDownload(book)}
            title={isDownloaded ? t.savedOffline : t.saveOffline}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
              isDownloaded
                ? 'bg-[#EAF4F2] border-[#0F5C56]/30 text-[#0F5C56]'
                : `${theme.border} hover:border-[#0F5C56]/50`
            }`}
          >
            {isDownloaded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{isDownloaded ? t.savedOffline : t.saveOffline}</span>
          </button>

          {/* Real PDF Download */}
          <button
            type="button"
            onClick={handlePdfDownload}
            title={t.downloadPdf}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${theme.border} hover:border-[#0F5C56]/50`}
          >
            <FileDown className="w-3.5 h-3.5 text-[#D97706]" />
            <span className="hidden xl:inline">PDF</span>
          </button>

          {/* Bookmark */}
          <button
            type="button"
            onClick={() => onToggleBookmark(book.id)}
            className={`p-1.5 rounded-xl border cursor-pointer transition ${
              isBookmarked
                ? 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#D97706]'
                : theme.border
            }`}
            aria-label="Bookmark book"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </header>

      {/* Progress hairline */}
      <div className="h-1 w-full bg-[#E7E2D8]">
        <div
          className="h-full bg-[#0F5C56] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Main Reader Body */}
      <div className={`flex-1 flex overflow-hidden ${theme.bg} ${theme.text} transition-colors`}>
        {/* Chapter Sidebar */}
        <aside
          className={`${
            showToc ? 'fixed inset-y-0 left-0 z-50 w-72 shadow-xl' : 'hidden'
          } lg:static lg:block lg:w-72 shrink-0 border-r ${theme.border} ${theme.bg} p-4 overflow-y-auto`}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-xs font-bold uppercase tracking-wider ${theme.muted}`}>
              Chapters ({book.chapters.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowToc(false)}
              className="lg:hidden p-1 rounded-lg hover:bg-black/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {book.chapters.map((ch, idx) => {
              const done = completedChapters.includes(`${book.id}:${ch.id}`);
              const active = idx === chapterIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setChapterIndex(idx);
                    setShowToc(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-start gap-2.5 transition cursor-pointer ${
                    active
                      ? 'bg-[#0F5C56] text-white'
                      : `hover:bg-[#0F5C56]/10 ${theme.text}`
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      done
                        ? active
                          ? 'text-[#FDE047]'
                          : 'text-[#0F5C56]'
                        : active
                        ? 'text-white/50'
                        : 'text-stone-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="leading-snug">{ch.title}</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-white/75' : theme.muted
                      }`}
                    >
                      {ch.minutes} min read
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {linkedQuiz && (
            <div className={`mt-6 p-3.5 rounded-2xl border ${theme.border} ${theme.card}`}>
              <p className="text-xs font-bold flex items-center gap-1.5 text-[#0F5C56] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Ready to check mastery?
              </p>
              <p className={`text-[11px] mb-3 ${theme.muted}`}>
                {linkedQuiz.questions.length} quick questions · {linkedQuiz.durationMins} min
              </p>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onStartQuiz(linkedQuiz);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {t.takeQuiz}
              </button>
            </div>
          )}
        </aside>

        {/* Chapter Reading Canvas */}
        <main className="flex-1 overflow-y-auto px-5 sm:px-10 py-8 sm:py-12">
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF4F2] text-[#0F5C56]">
                {book.subject} · Grade {book.grade}
              </span>
              <span className={`text-xs ${theme.muted}`}>
                {book.author} · {chapter.minutes} min read
              </span>
            </div>

            <h1 className="font-reader text-2xl sm:text-4xl font-bold tracking-tight leading-tight mb-6">
              {chapter.title}
            </h1>

            <div
              className="font-reader space-y-5 leading-relaxed"
              style={{ fontSize: `${fontSize}px`, lineHeight: 1.82 }}
            >
              {chapter.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Key Takeaways Box */}
            {chapter.keyPoints && chapter.keyPoints.length > 0 && (
              <div
                className={`mt-8 p-5 rounded-2xl border-l-4 border-[#0F5C56] ${theme.card}`}
              >
                <h4 className="text-sm font-bold text-[#0F5C56] uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Key Points to Remember
                </h4>
                <ul className="space-y-2 text-sm leading-relaxed">
                  {chapter.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-2 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Complete & Navigation Footer */}
            <div
              className={`mt-10 pt-6 border-t ${theme.border} flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3`}
            >
              <button
                type="button"
                onClick={() => onToggleCompleteChapter(book.id, chapter.id)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isChapterDone
                    ? 'bg-[#EAF4F2] text-[#0F5C56] border border-[#0F5C56]/30'
                    : 'bg-[#0F5C56] text-white hover:bg-[#0B4843]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isChapterDone ? t.chapterCompleted : t.markComplete}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={chapterIndex === 0}
                  onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${theme.border} disabled:opacity-35 disabled:cursor-not-allowed`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  {t.prevChapter}
                </button>
                <button
                  type="button"
                  disabled={chapterIndex === book.chapters.length - 1}
                  onClick={() =>
                    setChapterIndex((i) => Math.min(book.chapters.length - 1, i + 1))
                  }
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${theme.border} disabled:opacity-35 disabled:cursor-not-allowed`}
                >
                  {t.nextChapter}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
