import React from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Download,
  Clock,
  HardDrive,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { getBookDescription, getBookTitle } from '../data/i18n';

export default function BookCard({
  book,
  lang = 'en',
  t,
  isOffline,
  isDownloaded,
  isDownloading,
  isBookmarked,
  progressPct,
  liteMode,
  onOpen,
  onToggleDownload,
  onToggleBookmark,
}) {
  const lockedOffline = isOffline && !isDownloaded;
  const displayTitle = getBookTitle(book, lang);
  const displayDesc = getBookDescription(book, lang);
  const displaySubject = t.subjects?.[book.subject] || book.subject;
  const displayType = t.types?.[book.type] || book.type;
  const displayLang = t.languageNames?.[book.language] || book.languageLabel;

  return (
    <article
      className={`group flex flex-col rounded-2xl border transition-all duration-200 overflow-hidden bg-white ${
        lockedOffline
          ? 'border-stone-200/80 opacity-75'
          : 'border-[#E7E2D8] hover:border-[#0F5C56]/40 hover:shadow-[0_10px_28px_-12px_rgba(15,92,86,0.18)]'
      }`}
    >
      {/* Tactile Book Cover Banner */}
      <button
        type="button"
        onClick={() => onOpen(book)}
        className="relative text-left w-full p-4 h-36 flex flex-col justify-between overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0F5C56]"
        style={{
          background: liteMode
            ? book.coverColor
            : `linear-gradient(135deg, ${book.coverColor} 0%, ${book.coverColor}DD 70%, ${book.coverColor}B8 100%)`,
        }}
      >
        {/* Decorative subtle spine & circle */}
        {!liteMode && (
          <>
            <div
              className="absolute -right-8 -top-8 w-28 h-28 rounded-full opacity-20"
              style={{ backgroundColor: book.coverAccent }}
            />
            <div className="absolute left-0 top-0 bottom-0 w-2 bg-black/15" />
          </>
        )}

        <div className="relative flex items-center justify-between gap-2 pl-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/18 text-white backdrop-blur-xs">
            {t.gradeLabel} {book.grade}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/25 text-white">
            {displayLang}
          </span>
        </div>

        <div className="relative pl-1">
          <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold mb-0.5">
            {displaySubject} · {displayType}
          </p>
          <h3 className="text-white font-bold text-base leading-snug line-clamp-2">
            {displayTitle}
          </h3>
        </div>
      </button>

      {/* Body Details */}
      <div className="flex-1 flex flex-col p-4 gap-3">
        <p className="text-xs text-[#5A6478] line-clamp-2 leading-relaxed">
          {displayDesc}
        </p>

        {/* Compact metadata row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#5A6478]">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#0F5C56]" />
            {book.readMinutes} {t.minLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5 text-[#D97706]" />
            {book.sizeKb} KB
          </span>
          <span>
            {book.chapters.length} {t.chLabel}
          </span>
          {isDownloaded && (
            <span className="inline-flex items-center gap-1 text-[#0F5C56] font-semibold ml-auto">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.savedOffline}
            </span>
          )}
        </div>

        {/* Reading Progress Bar */}
        {progressPct > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold text-[#0F5C56]">
              <span>{t.progressLabel}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EAF4F2] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0F5C56] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="mt-auto pt-2 border-t border-[#F0ECE4] flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(book)}
            disabled={lockedOffline}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              lockedOffline
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                : 'bg-[#0F5C56] text-white hover:bg-[#0B4843]'
            }`}
          >
            {lockedOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                Offline
              </>
            ) : (
              <>
                <BookOpen className="w-3.5 h-3.5" />
                {progressPct > 0 && progressPct < 100 ? t.resumeReading : t.openBook}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleDownload(book)}
            disabled={isDownloading || (isOffline && !isDownloaded)}
            title={isDownloaded ? 'Remove offline copy' : t.saveOffline}
            aria-label={isDownloaded ? 'Remove offline copy' : t.saveOffline}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              isDownloaded
                ? 'bg-[#EAF4F2] border-[#0F5C56]/30 text-[#0F5C56]'
                : 'bg-white border-[#E7E2D8] text-[#5A6478] hover:text-[#0F5C56] hover:border-[#0F5C56]/40'
            } ${isOffline && !isDownloaded ? 'opacity-40 cursor-not-allowed' : ''}`}
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#0F5C56]" />
            ) : isDownloaded ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(book.id)}
            title={isBookmarked ? t.bookmarked : t.bookmark}
            aria-label={isBookmarked ? t.bookmarked : t.bookmark}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              isBookmarked
                ? 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#D97706]'
                : 'bg-white border-[#E7E2D8] text-[#5A6478] hover:text-[#D97706] hover:border-[#F59E0B]/40'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
