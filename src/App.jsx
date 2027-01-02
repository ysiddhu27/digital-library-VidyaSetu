import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  Globe,
  HardDrive,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  Wifi,
  WifiOff,
  X,
  Zap,
  GraduationCap,
} from 'lucide-react';
import { UI_STRINGS, LANGUAGE_OPTIONS, getBookTitle } from './data/i18n';
import {
  GRADES,
  INITIAL_BOOKS,
  INITIAL_FORUM_POSTS,
  INITIAL_QUIZZES,
  INITIAL_SCHOOLS,
  INITIAL_TEACHER_RESOURCES,
  SUBJECTS,
} from './data/libraryData';
import AuthPage from './components/AuthPage';
import BookCard from './components/BookCard';
import BookReader from './components/BookReader';
import QuizCenter from './components/QuizCenter';
import ForumView from './components/ForumView';
import TeacherHub from './components/TeacherHub';
import AdminDashboard from './components/AdminDashboard';

const STORAGE_KEY = 'vidyasetu_state_v1';

const DEFAULT_ACCOUNTS = [
  {
    id: 'acc-student-1',
    name: 'Aarav M.',
    identifier: 'aarav@school.in',
    password: '1234',
    role: 'student',
    grade: 8,
    school: 'GHS Tumakuru Rural',
  },
  {
    id: 'acc-teacher-1',
    name: 'Ramesh Gowda',
    identifier: 'ramesh@school.in',
    password: '1234',
    role: 'teacher',
    grade: 8,
    school: 'GHS Tumakuru Rural',
  },
  {
    id: 'acc-admin-1',
    name: 'Siddhu (DEO)',
    identifier: 'deo@district.gov.in',
    password: '1234',
    role: 'admin',
    grade: 8,
    school: 'District Education Office',
  },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [accounts, setAccounts] = useState(saved?.accounts || DEFAULT_ACCOUNTS);
  const [sessionUser, setSessionUser] = useState(saved?.sessionUser || null);
  const [guestMode, setGuestMode] = useState(saved?.guestMode || false);
  const [authScreenMode, setAuthScreenMode] = useState('signin');
  const [showAuthScreen, setShowAuthScreen] = useState(
    !(saved?.sessionUser || saved?.guestMode)
  );

  const [role, setRole] = useState(saved?.sessionUser?.role || 'student');
  const [activeTab, setActiveTab] = useState(
    saved?.sessionUser?.role === 'teacher'
      ? 'teacherHub'
      : saved?.sessionUser?.role === 'admin'
      ? 'analytics'
      : 'home'
  );
  const [lang, setLang] = useState(saved?.lang || 'en');
  const [studentGrade, setStudentGrade] = useState(
    saved?.sessionUser?.grade || saved?.studentGrade || 8
  );
  const [liteMode, setLiteMode] = useState(saved?.liteMode || false);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [browserOffline, setBrowserOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const isOffline = simulatedOffline || browserOffline;

  const [books] = useState(INITIAL_BOOKS);
  const [downloadedIds, setDownloadedIds] = useState(
    saved?.downloadedIds || INITIAL_BOOKS.filter((b) => b.defaultOffline).map((b) => b.id)
  );
  const [downloadingId, setDownloadingId] = useState(null);
  const [bookmarkedIds, setBookmarkedIds] = useState(saved?.bookmarkedIds || ['sci-8-force']);
  const [completedChapters, setCompletedChapters] = useState(
    saved?.completedChapters || ['sci-8-force:ch-1']
  );
  const [lastReadBookId, setLastReadBookId] = useState(saved?.lastReadBookId || 'sci-8-force');
  const [quizHistory, setQuizHistory] = useState(saved?.quizHistory || []);
  const [forumPosts, setForumPosts] = useState(saved?.forumPosts || INITIAL_FORUM_POSTS);
  const [teacherResources, setTeacherResources] = useState(
    saved?.teacherResources || INITIAL_TEACHER_RESOURCES
  );
  const [schools, setSchools] = useState(INITIAL_SCHOOLS);
  const [pendingSyncCount, setPendingSyncCount] = useState(saved?.pendingSyncCount || 0);
  const [isSyncingSchools, setIsSyncingSchools] = useState(false);

  // Filters & navigation
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGrade, setFilterGrade] = useState('All');
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterLanguage, setFilterLanguage] = useState('All');
  const [filterOfflineOnly, setFilterOfflineOnly] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active modals/flows
  const [readingBook, setReadingBook] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [toast, setToast] = useState(null);

  const t = UI_STRINGS[lang] || UI_STRINGS.en;

  const notify = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist user data locally for true offline continuity
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          accounts,
          sessionUser,
          guestMode,
          lang,
          studentGrade,
          liteMode,
          downloadedIds,
          bookmarkedIds,
          completedChapters,
          lastReadBookId,
          quizHistory,
          forumPosts,
          teacherResources,
          pendingSyncCount,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    accounts,
    sessionUser,
    guestMode,
    lang,
    studentGrade,
    liteMode,
    downloadedIds,
    bookmarkedIds,
    completedChapters,
    lastReadBookId,
    quizHistory,
    forumPosts,
    teacherResources,
    pendingSyncCount,
  ]);

  // Real browser connectivity listeners
  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Auto-sync queued changes when reconnecting
  useEffect(() => {
    if (!isOffline && pendingSyncCount > 0) {
      const timer = setTimeout(() => {
        setPendingSyncCount(0);
        setForumPosts((prev) => prev.map((p) => ({ ...p, pendingSync: false })));
        notify(t.syncedToast, 'success');
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [isOffline, pendingSyncCount, notify, t.syncedToast]);

  // Lite mode body class
  useEffect(() => {
    document.documentElement.classList.toggle('lite-mode', liteMode);
  }, [liteMode]);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setActiveQuiz(null);
    if (nextRole === 'student') setActiveTab('home');
    else if (nextRole === 'teacher') setActiveTab('teacherHub');
    else setActiveTab('analytics');
  };

  const handleSignIn = (account) => {
    setSessionUser(account);
    setGuestMode(false);
    setShowAuthScreen(false);
    if (account.grade) setStudentGrade(account.grade);
    handleRoleSwitch(account.role || 'student');
    notify(`Welcome back, ${account.name}!`, 'success');
  };

  const handleSignUp = (newAccountPayload) => {
    const newAccount = {
      id: `acc-${Date.now()}`,
      ...newAccountPayload,
    };
    setAccounts((prev) => [newAccount, ...prev]);
    setSessionUser(newAccount);
    setGuestMode(false);
    setShowAuthScreen(false);
    if (newAccount.grade) setStudentGrade(newAccount.grade);
    handleRoleSwitch(newAccount.role || 'student');
    notify(`Account created! Welcome to VidyaSetu, ${newAccount.name}.`, 'success');
  };

  const handleContinueGuest = () => {
    setSessionUser(null);
    setGuestMode(true);
    setShowAuthScreen(false);
    handleRoleSwitch('student');
  };

  const handleSignOut = () => {
    setSessionUser(null);
    setGuestMode(false);
    setAuthScreenMode('signin');
    setShowAuthScreen(true);
    notify('Signed out safely.', 'info');
  };

  const getBookProgress = (book) => {
    if (!book?.chapters?.length) return 0;
    const done = book.chapters.filter((ch) =>
      completedChapters.includes(`${book.id}:${ch.id}`)
    ).length;
    return Math.round((done / book.chapters.length) * 100);
  };

  const offlineStorageKb = useMemo(() => {
    return books
      .filter((b) => downloadedIds.includes(b.id))
      .reduce((sum, b) => sum + b.sizeKb, 0);
  }, [books, downloadedIds]);

  const handleOpenBook = (book) => {
    if (isOffline && !downloadedIds.includes(book.id)) {
      notify(t.noBooksOffline, 'warning');
      return;
    }
    setLastReadBookId(book.id);
    setReadingBook(book);
  };

  const handleToggleDownload = (book) => {
    if (downloadedIds.includes(book.id)) {
      setDownloadedIds((prev) => prev.filter((id) => id !== book.id));
      notify(`Removed "${book.titleEn || book.title}" from offline shelf.`, 'info');
      return;
    }
    if (isOffline) {
      notify('Connect online to download new books for offline use.', 'warning');
      return;
    }
    setDownloadingId(book.id);
    setTimeout(() => {
      setDownloadedIds((prev) => (prev.includes(book.id) ? prev : [...prev, book.id]));
      setDownloadingId(null);
      notify(`Saved "${book.titleEn || book.title}" (${book.sizeKb} KB) for offline reading!`, 'success');
    }, liteMode ? 120 : 480);
  };

  const handleToggleBookmark = (bookId) => {
    const exists = bookmarkedIds.includes(bookId);
    setBookmarkedIds((prev) =>
      exists ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
    if (isOffline) {
      setPendingSyncCount((c) => c + 1);
      notify(t.queuedOfflineToast, 'warning');
    } else {
      notify(exists ? 'Bookmark removed.' : 'Book added to your bookmarks.', 'info');
    }
  };

  const handleToggleCompleteChapter = (bookId, chapterId) => {
    const key = `${bookId}:${chapterId}`;
    const already = completedChapters.includes(key);
    setCompletedChapters((prev) =>
      already ? prev.filter((k) => k !== key) : [...prev, key]
    );
    if (!already) {
      if (isOffline) {
        setPendingSyncCount((c) => c + 1);
        notify(`Chapter marked done! ${t.queuedOfflineToast}`, 'warning');
      } else {
        notify('Chapter completed! Progress & daily goal updated.', 'success');
      }
    }
  };

  const handleFinishQuiz = (quiz, score, total) => {
    const percent = Math.round((score / total) * 100);
    setQuizHistory((prev) => [
      {
        quizId: quiz.id,
        title: quiz.title,
        score,
        total,
        percent,
        date: 'Just now',
      },
      ...prev,
    ]);
    if (isOffline) {
      setPendingSyncCount((c) => c + 1);
      notify(`Quiz saved offline (${percent}%). Will sync when online.`, 'warning');
    } else {
      notify(`Quiz completed — ${score}/${total} (${percent}%)!`, 'success');
    }
  };

  const handleAskQuestion = ({ title, body, subject, grade }) => {
    const newPost = {
      id: `fp-${Date.now()}`,
      title,
      body,
      subject,
      grade,
      author:
        sessionUser?.name || (role === 'teacher' ? 'Ramesh Gowda' : 'Aarav M.'),
      role: role === 'teacher' ? 'Teacher' : 'Student',
      time: 'Just now',
      upvotes: 1,
      answers: [],
      pendingSync: isOffline,
    };
    setForumPosts((prev) => [newPost, ...prev]);
    if (isOffline) {
      setPendingSyncCount((c) => c + 1);
      notify(t.queuedOfflineToast, 'warning');
    } else {
      notify('Your doubt is live for teachers & peers!', 'success');
    }
  };

  const handleAddAnswer = (postId, text) => {
    const isTeacher = role === 'teacher';
    setForumPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              answers: [
                ...p.answers,
                {
                  id: `ans-${Date.now()}`,
                  author:
                    sessionUser?.name ||
                    (isTeacher ? 'Ramesh Gowda' : 'Aarav M.'),
                  role: isTeacher ? 'Teacher' : 'Student',
                  verified: isTeacher,
                  time: 'Just now',
                  text,
                },
              ],
            }
          : p
      )
    );
    if (isOffline) {
      setPendingSyncCount((c) => c + 1);
      notify(t.queuedOfflineToast, 'warning');
    } else {
      notify(isTeacher ? 'Verified teacher answer posted!' : 'Answer added!', 'success');
    }
  };

  const handleUpvotePost = (postId) => {
    setForumPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p))
    );
  };

  const handleShareResource = (payload) => {
    const newRes = {
      id: `tr-${Date.now()}`,
      ...payload,
      author: sessionUser?.name || 'Ramesh Gowda',
      upvotes: 1,
      downloads: 0,
      sizeKb: Math.max(64, Math.min(180, Math.round(payload.summary.length * 0.9))),
      status: 'pending',
      date: 'Just now',
    };
    setTeacherResources((prev) => [newRes, ...prev]);
    notify('Submitted! Your resource is now in the DEO Moderation queue.', 'success');
    setActiveTab('teacherHub');
  };

  const handleUpvoteResource = (resId) => {
    setTeacherResources((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, upvotes: r.upvotes + 1 } : r))
    );
  };

  const handleModerate = (resId, nextStatus) => {
    setTeacherResources((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, status: nextStatus } : r))
    );
    notify(
      nextStatus === 'approved'
        ? 'Resource approved & published across all schools!'
        : 'Marked as needing revision.',
      nextStatus === 'approved' ? 'success' : 'info'
    );
  };

  const handleSyncAllSchools = () => {
    setIsSyncingSchools(true);
    setTimeout(() => {
      setSchools((prev) =>
        prev.map((s) => ({
          ...s,
          status: 'Healthy',
          lastSync: 'Just now',
          offlinePacks: Math.min(s.students, s.offlinePacks + 14),
        }))
      );
      setIsSyncingSchools(false);
      notify('Delta textbook packs synced to all 5 rural schools!', 'success');
    }, 900);
  };

  // Navigation items by role
  const navItems =
    role === 'student'
      ? [
          { id: 'home', label: t.nav.home, icon: Home },
          { id: 'explore', label: t.nav.explore, icon: Compass },
          { id: 'quizzes', label: t.nav.quizzes, icon: Award },
          { id: 'offline', label: t.nav.offline, icon: HardDrive, badge: downloadedIds.length },
          { id: 'forum', label: t.nav.forum, icon: MessageSquare },
        ]
      : role === 'teacher'
      ? [
          { id: 'teacherHub', label: t.nav.teacherHub, icon: Share2 },
          { id: 'shareResource', label: t.nav.shareResource, icon: Upload },
          { id: 'forum', label: t.nav.forum, icon: MessageSquare },
          { id: 'explore', label: t.nav.explore, icon: BookOpen },
        ]
      : [
          { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
          {
            id: 'moderation',
            label: t.nav.moderation,
            icon: ShieldCheck,
            badge: teacherResources.filter((r) => r.status === 'pending').length || undefined,
          },
          { id: 'sync', label: t.nav.sync, icon: RefreshCw },
        ];

  // Filtered books for Explore
  const filteredBooks = useMemo(() => {
    const matched = books.filter((b) => {
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        b.title.toLowerCase().includes(q) ||
        (b.titleEn || '').toLowerCase().includes(q) ||
        (b.titleHi || '').toLowerCase().includes(q) ||
        (b.titleKn || '').toLowerCase().includes(q) ||
        b.subject.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q);
      const matchG = filterGrade === 'All' || b.grade === Number(filterGrade);
      const matchS = filterSubject === 'All' || b.subject === filterSubject;
      // When site UI is Hindi or Kannada and filterLanguage is 'All', hide unrelated regional-only scripts
      const matchL =
        filterLanguage === 'All'
          ? lang === 'hi'
            ? b.language !== 'kn'
            : lang === 'kn'
            ? b.language !== 'hi'
            : true
          : b.language === filterLanguage;
      const matchO = !filterOfflineOnly || downloadedIds.includes(b.id);
      return matchQ && matchG && matchS && matchL && matchO;
    });
    if (lang === 'hi' || lang === 'kn') {
      return [...matched].sort((a, b) => (a.language === lang ? -1 : b.language === lang ? 1 : 0));
    }
    return matched;
  }, [books, searchQuery, filterGrade, filterSubject, filterLanguage, filterOfflineOnly, downloadedIds, lang]);

  const recommendedBooks = useMemo(() => {
    const pool = books.filter((b) =>
      lang === 'hi' ? b.language !== 'kn' : lang === 'kn' ? b.language !== 'hi' : true
    );
    const prioritized = [...pool].sort((a, b) => {
      const aNative = a.language === lang ? 0 : 1;
      const bNative = b.language === lang ? 0 : 1;
      if (aNative !== bNative) return aNative - bNative;
      const aGrade = a.grade === studentGrade ? 0 : 1;
      const bGrade = b.grade === studentGrade ? 0 : 1;
      return aGrade - bGrade;
    });
    return prioritized.slice(0, 6);
  }, [books, studentGrade, lang]);

  const rawLastRead = books.find((b) => b.id === lastReadBookId);
  const lastReadBook =
    rawLastRead &&
    !(lang === 'hi' && rawLastRead.language === 'kn') &&
    !(lang === 'kn' && rawLastRead.language === 'hi')
      ? rawLastRead
      : recommendedBooks[0] || books[0];
  const dailyGoalDone = Math.min(3, completedChapters.length);
  const dailyGoalPct = Math.round((dailyGoalDone / 3) * 100);
  const activeDisplayName = sessionUser?.name ? sessionUser.name.split(' ')[0] : 'Aarav';

  if (showAuthScreen) {
    return (
      <>
        <AuthPage
          lang={lang}
          onChangeLang={setLang}
          t={t}
          accounts={accounts}
          initialMode={authScreenMode}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onContinueGuest={handleContinueGuest}
        />
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-sm">
            <div
              className={`px-4 py-3 rounded-2xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 ${
                toast.tone === 'success'
                  ? 'bg-[#0F5C56] text-white border-[#0F5C56]'
                  : toast.tone === 'warning'
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/50'
                  : 'bg-[#1C2434] text-white border-[#1C2434]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1C2434]">
      {/* Top Utility Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E2D8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Menu + Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E7E2D8] text-[#1C2434] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('student');
                setActiveTab('home');
                setActiveQuiz(null);
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#0F5C56] flex items-center justify-center shadow-xs shrink-0">
                <BookOpen className="w-5 h-5 text-[#FAF8F4]" />
              </div>
              <div className="leading-tight hidden sm:block">
                <div className="font-extrabold text-base tracking-tight text-[#0F5C56]">
                  VidyaSetu
                </div>
                <div className="text-[10px] font-semibold text-[#5A6478] tracking-wide">
                  {t.brandSubtitle}
                </div>
              </div>
            </button>
          </div>

          {/* Center: Role Switcher */}
          <div className="hidden md:flex items-center p-1 rounded-2xl bg-[#FAF8F4] border border-[#E7E2D8]">
            {[
              { id: 'student', label: t.roles.student, icon: GraduationCap },
              { id: 'teacher', label: t.roles.teacher, icon: Share2 },
              { id: 'admin', label: t.roles.admin, icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRoleSwitch(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#0F5C56] text-white shadow-xs'
                      : 'text-[#5A6478] hover:text-[#1C2434]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right: Network, Lite Mode, Language */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Offline / Online Demo Toggle */}
            <button
              type="button"
              onClick={() => {
                setSimulatedOffline((v) => {
                  const next = !v;
                  notify(
                    next
                      ? 'Offline Mode active — test reading saved books or queuing actions!'
                      : 'Back Online! Checking sync queue...',
                    next ? 'warning' : 'success'
                  );
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                isOffline
                  ? 'bg-[#FEF3C7] border-[#F59E0B]/50 text-[#92400E]'
                  : 'bg-[#EAF4F2] border-[#0F5C56]/20 text-[#0F5C56]'
              }`}
              title="Toggle Offline Mode simulation"
            >
              {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isOffline ? t.offline : t.online}</span>
              {pendingSyncCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#D97706] text-white text-[10px]">
                  {pendingSyncCount}
                </span>
              )}
            </button>

            {/* Lite Mode Toggle */}
            <button
              type="button"
              onClick={() => {
                setLiteMode((v) => {
                  notify(!v ? 'Lite Mode ON — faster UI for 2G/3G phones.' : 'Lite Mode OFF.', 'info');
                  return !v;
                });
              }}
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                liteMode
                  ? 'bg-[#1C2434] border-[#1C2434] text-white'
                  : 'bg-white border-[#E7E2D8] text-[#5A6478] hover:text-[#1C2434]'
              }`}
              title="Low-bandwidth Lite Mode"
            >
              <Zap className="w-3.5 h-3.5" />
              {liteMode ? t.liteOn : t.liteMode}
            </button>

            {/* Language Switcher */}
            <div className="flex items-center rounded-xl border border-[#E7E2D8] bg-white p-0.5">
              <Globe className="w-3.5 h-3.5 text-[#5A6478] ml-1.5 mr-0.5 hidden sm:block" />
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                    lang === opt.code
                      ? 'bg-[#0F5C56] text-white'
                      : 'text-[#5A6478] hover:text-[#1C2434]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Account / Sign In / Sign Out */}
            {sessionUser ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E7E2D8] text-[11px] font-bold text-[#1C2434]">
                  <User className="w-3.5 h-3.5 text-[#0F5C56]" />
                  {sessionUser.name}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title={t.auth.signOut}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E7E2D8] bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-[11px] font-bold text-[#5A6478] transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.auth.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthScreenMode('signin');
                  setShowAuthScreen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F5C56] text-white text-[11px] font-bold hover:bg-[#0B4843] transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.auth.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-[#E7E2D8] bg-[#FAF8F4] px-3 py-6 justify-between sticky top-16 h-[calc(100vh-4rem)]">
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setActiveQuiz(null);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0F5C56] text-white shadow-xs'
                      : 'text-[#5A6478] hover:bg-white hover:text-[#1C2434]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-[#EAF4F2] text-[#0F5C56]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Offline Storage Widget */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#E7E2D8] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1C2434] flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-[#0F5C56]" />
                {t.offlineCache}
              </span>
              <span className="font-bold text-[#0F5C56]">
                {(offlineStorageKb / 1024).toFixed(2)} MB
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EAF4F2] overflow-hidden">
              <div
                className="h-full bg-[#0F5C56] rounded-full transition-all"
                style={{ width: `${Math.min(100, (offlineStorageKb / 2048) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#5A6478]">
              {downloadedIds.length} {t.cacheBudgetNote}
            </p>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-50 w-72 bg-[#FAF8F4] h-full p-5 flex flex-col gap-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="font-extrabold text-lg text-[#0F5C56]">VidyaSetu</div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg border border-[#E7E2D8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-[#E7E2D8]">
                {['student', 'teacher', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      handleRoleSwitch(r);
                      setMobileMenuOpen(false);
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-bold ${
                      role === r ? 'bg-[#0F5C56] text-white' : 'text-[#5A6478]'
                    }`}
                  >
                    {t.roles[r]}
                  </button>
                ))}
              </div>

              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setActiveQuiz(null);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                        active ? 'bg-[#0F5C56] text-white' : 'text-[#5A6478]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 min-w-0">
          {/* Offline Banner */}
          {isOffline && (
            <div className="mb-5 px-4 py-3 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/40 flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E]">
              <div className="flex items-center gap-2 font-semibold">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>
                  Offline Mode active — your {downloadedIds.length} downloaded books & quizzes still work. New actions queue automatically.
                </span>
              </div>
              {pendingSyncCount > 0 && (
                <span className="font-bold px-2.5 py-0.5 rounded-full bg-[#D97706] text-white">
                  {pendingSyncCount} {t.syncPending}
                </span>
              )}
            </div>
          )}

          {/* STUDENT HOME VIEW */}
          {activeTab === 'home' && role === 'student' && (
            <div className="space-y-8">
              {/* Warm Student Hero + Resume Reading */}
              <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                <div
                  className="xl:col-span-2 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden decorative-gradient"
                  style={{
                    background:
                      'linear-gradient(135deg, #0F5C56 0%, #0C4B47 58%, #16655E 100%)',
                  }}
                >
                  {!liteMode && (
                    <div className="absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-[#F59E0B]/15 blur-2xl pointer-events-none" />
                  )}

                  <div className="relative space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
                        {t.welcomePrefix}, {activeDisplayName}
                      </span>

                      <label className="inline-flex items-center gap-2 text-xs font-semibold bg-black/20 px-3 py-1 rounded-full">
                        <span>{t.classLabel}</span>
                        <select
                          value={studentGrade}
                          onChange={(e) => setStudentGrade(Number(e.target.value))}
                          className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                        >
                          {GRADES.map((g) => (
                            <option key={g} value={g} className="text-[#1C2434]">
                              {t.gradeLabel} {g}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight max-w-xl">
                        {t.heroTagline}
                      </h1>
                      <p className="mt-2 text-sm text-white/80 max-w-xl leading-relaxed">
                        {t.heroSub}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenBook(lastReadBook)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#1C2434] text-sm font-bold hover:bg-[#FBBF24] transition cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" />
                        {t.resumeReading}: {getBookTitle(lastReadBook, lang)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('explore')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition cursor-pointer"
                      >
                        <Compass className="w-4 h-4" />
                        {t.nav.explore}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Daily Progress & Stats Card */}
                <div className="bg-white border border-[#E7E2D8] rounded-3xl p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5A6478]">
                        {t.dailyGoal}
                      </span>
                      <span className="text-xs font-bold text-[#0F5C56]">
                        {dailyGoalDone} / 3 {t.chaptersLabel}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#EAF4F2] overflow-hidden mb-1">
                      <div
                        className="h-full bg-[#0F5C56] rounded-full transition-all duration-300"
                        style={{ width: `${dailyGoalPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#5A6478]">
                      {dailyGoalPct >= 100
                        ? t.goalCrushed
                        : `${3 - dailyGoalDone} ${t.goalRemaining}`}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-2xl bg-[#FEF3C7]/60 text-center">
                      <Flame className="w-4 h-4 text-[#D97706] mx-auto mb-1" />
                      <div className="text-lg font-extrabold text-[#1C2434]">7</div>
                      <div className="text-[10px] font-semibold text-[#5A6478]">{t.streak}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#EAF4F2] text-center">
                      <CheckCircle2 className="w-4 h-4 text-[#0F5C56] mx-auto mb-1" />
                      <div className="text-lg font-extrabold text-[#1C2434]">
                        {completedChapters.length}
                      </div>
                      <div className="text-[10px] font-semibold text-[#5A6478]">{t.completed}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#EEF2FF] text-center">
                      <Download className="w-4 h-4 text-[#4338CA] mx-auto mb-1" />
                      <div className="text-lg font-extrabold text-[#1C2434]">
                        {downloadedIds.length}
                      </div>
                      <div className="text-[10px] font-semibold text-[#5A6478]">{t.savedBooks}</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Recommended Books Grid */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2434]">
                      {t.recommendedForYou} {studentGrade}
                    </h2>
                    <p className="text-xs text-[#5A6478]">
                      {t.recommendedSub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('explore')}
                    className="text-xs font-bold text-[#0F5C56] hover:underline cursor-pointer"
                  >
                    {t.viewAll} →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {recommendedBooks.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      lang={lang}
                      t={t}
                      isOffline={isOffline}
                      isDownloaded={downloadedIds.includes(book.id)}
                      isDownloading={downloadingId === book.id}
                      isBookmarked={bookmarkedIds.includes(book.id)}
                      progressPct={getBookProgress(book)}
                      liteMode={liteMode}
                      onOpen={handleOpenBook}
                      onToggleDownload={handleToggleDownload}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </div>
              </section>

              {/* Quick Practice Quizzes Strip */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2434]">
                    {t.quickQuizzes}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('quizzes')}
                    className="text-xs font-bold text-[#0F5C56] hover:underline cursor-pointer"
                  >
                    {t.viewAll} →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {INITIAL_QUIZZES.slice(0, 2).map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setActiveQuiz(q);
                        setActiveTab('quizzes');
                      }}
                      className="text-left bg-white border border-[#E7E2D8] hover:border-[#D97706]/50 rounded-2xl p-5 flex items-center justify-between gap-4 transition cursor-pointer"
                    >
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] mb-1.5">
                          {q.subject} · Grade {q.grade}
                        </span>
                        <h3 className="font-bold text-[#1C2434]">{q.title}</h3>
                        <p className="text-xs text-[#5A6478] mt-0.5">
                          {q.questions.length} MCQs · {q.durationMins} min · Instant explanation
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* EXPLORE LIBRARY VIEW */}
          {activeTab === 'explore' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.explore}</h1>
                <p className="text-sm text-[#5A6478]">
                  Filter by grade, subject, language, or offline availability — optimized for low-data reading.
                </p>
              </div>

              {/* Search & Filter Bar */}
              <div className="bg-white border border-[#E7E2D8] rounded-2xl p-4 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#5A6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/25"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={filterGrade}
                    onChange={(e) => setFilterGrade(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
                  >
                    <option value="All">{t.allGrades}</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        Grade {g}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
                  >
                    <option value="All">{t.allSubjects}</option>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterLanguage}
                    onChange={(e) => setFilterLanguage(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
                  >
                    <option value="All">{t.allLanguages}</option>
                    <option value="en">{t.languageNames.en}</option>
                    <option value="hi">{t.languageNames.hi}</option>
                    <option value="kn">{t.languageNames.kn}</option>
                  </select>

                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filterOfflineOnly}
                      onChange={(e) => setFilterOfflineOnly(e.target.checked)}
                      className="accent-[#0F5C56]"
                    />
                    {t.offlineReadyOnly}
                  </label>

                  <span className="ml-auto text-xs font-semibold text-[#5A6478]">
                    {filteredBooks.length} {t.resourcesLabel}
                  </span>
                </div>
              </div>

              {/* Books Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredBooks.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    lang={lang}
                    t={t}
                    isOffline={isOffline}
                    isDownloaded={downloadedIds.includes(book.id)}
                    isDownloading={downloadingId === book.id}
                    isBookmarked={bookmarkedIds.includes(book.id)}
                    progressPct={getBookProgress(book)}
                    liteMode={liteMode}
                    onOpen={handleOpenBook}
                    onToggleDownload={handleToggleDownload}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>

              {filteredBooks.length === 0 && (
                <div className="text-center py-12 bg-white border border-dashed border-[#D6CFC2] rounded-2xl space-y-2">
                  <p className="text-sm font-semibold text-[#1C2434]">No matching books found.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterGrade('All');
                      setFilterSubject('All');
                      setFilterLanguage('All');
                      setFilterOfflineOnly(false);
                    }}
                    className="text-xs font-bold text-[#0F5C56] hover:underline cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* QUIZZES VIEW */}
          {activeTab === 'quizzes' && (
            <QuizCenter
              quizzes={INITIAL_QUIZZES}
              quizHistory={quizHistory}
              activeQuiz={activeQuiz}
              onSelectQuiz={(q) => setActiveQuiz(q)}
              onFinishQuiz={handleFinishQuiz}
              onExitQuiz={() => setActiveQuiz(null)}
              t={t}
            />
          )}

          {/* OFFLINE SHELF & BOOKMARKS VIEW */}
          {activeTab === 'offline' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.offline}</h1>
                  <p className="text-sm text-[#5A6478]">
                    Your locally stored books & bookmarks — readable even in zero-signal areas.
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-white border border-[#E7E2D8] rounded-2xl px-4 py-2.5">
                  <HardDrive className="w-4 h-4 text-[#0F5C56]" />
                  <div className="text-xs">
                    <span className="font-bold text-[#1C2434]">
                      {(offlineStorageKb / 1024).toFixed(2)} MB
                    </span>{' '}
                    <span className="text-[#5A6478]">used ({downloadedIds.length} books)</span>
                  </div>
                  {downloadedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDownloadedIds([]);
                        notify('Cleared offline cache to free storage.', 'info');
                      }}
                      className="ml-2 text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg cursor-pointer"
                      title="Clear offline cache"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <section className="space-y-3">
                <h2 className="text-lg font-bold text-[#1C2434] flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#0F5C56]" />
                  Downloaded for Offline Reading ({downloadedIds.length})
                </h2>
                {downloadedIds.length === 0 ? (
                  <div className="p-8 bg-white border border-dashed border-[#D6CFC2] rounded-2xl text-center text-sm text-[#5A6478]">
                    No books saved offline yet. Open Explore Books and tap the download icon!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {books
                      .filter((b) => downloadedIds.includes(b.id))
                      .map((book) => (
                        <BookCard
                          key={book.id}
                          book={book}
                          lang={lang}
                          t={t}
                          isOffline={isOffline}
                          isDownloaded
                          isDownloading={false}
                          isBookmarked={bookmarkedIds.includes(book.id)}
                          progressPct={getBookProgress(book)}
                          liteMode={liteMode}
                          onOpen={handleOpenBook}
                          onToggleDownload={handleToggleDownload}
                          onToggleBookmark={handleToggleBookmark}
                        />
                      ))}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <h2 className="text-lg font-bold text-[#1C2434] flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#D97706]" />
                  Bookmarked ({bookmarkedIds.length})
                </h2>
                {bookmarkedIds.length === 0 ? (
                  <div className="p-8 bg-white border border-dashed border-[#D6CFC2] rounded-2xl text-center text-sm text-[#5A6478]">
                    No bookmarks yet. Tap the bookmark icon on any book to save it here.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {books
                      .filter((b) => bookmarkedIds.includes(b.id))
                      .map((book) => (
                        <BookCard
                          key={book.id}
                          book={book}
                          lang={lang}
                          t={t}
                          isOffline={isOffline}
                          isDownloaded={downloadedIds.includes(book.id)}
                          isDownloading={downloadingId === book.id}
                          isBookmarked
                          progressPct={getBookProgress(book)}
                          liteMode={liteMode}
                          onOpen={handleOpenBook}
                          onToggleDownload={handleToggleDownload}
                          onToggleBookmark={handleToggleBookmark}
                        />
                      ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ASK & LEARN FORUM */}
          {activeTab === 'forum' && (
            <ForumView
              posts={forumPosts}
              role={role}
              t={t}
              onAskQuestion={handleAskQuestion}
              onAddAnswer={handleAddAnswer}
              onUpvotePost={handleUpvotePost}
            />
          )}

          {/* TEACHER KNOWLEDGE HUB & SHARE */}
          {(activeTab === 'teacherHub' || activeTab === 'shareResource') && (
            <TeacherHub
              resources={teacherResources}
              mode={activeTab === 'shareResource' ? 'share' : 'hub'}
              t={t}
              onShareResource={handleShareResource}
              onUpvoteResource={handleUpvoteResource}
              onNotify={notify}
            />
          )}

          {/* DEO ADMIN DASHBOARD */}
          {(activeTab === 'analytics' ||
            activeTab === 'moderation' ||
            activeTab === 'sync') && (
            <AdminDashboard
              section={activeTab}
              resources={teacherResources}
              schools={schools}
              onModerate={handleModerate}
              onSyncAllSchools={handleSyncAllSchools}
              isSyncingSchools={isSyncingSchools}
              t={t}
            />
          )}
        </main>
      </div>

      {/* Fullscreen Book Reader */}
      {readingBook && (
        <BookReader
          book={readingBook}
          lang={lang}
          t={t}
          completedChapters={completedChapters}
          isDownloaded={downloadedIds.includes(readingBook.id)}
          isBookmarked={bookmarkedIds.includes(readingBook.id)}
          linkedQuiz={INITIAL_QUIZZES.find((q) => q.bookId === readingBook.id)}
          onClose={() => setReadingBook(null)}
          onToggleCompleteChapter={handleToggleCompleteChapter}
          onToggleDownload={handleToggleDownload}
          onToggleBookmark={handleToggleBookmark}
          onStartQuiz={(quiz) => {
            setReadingBook(null);
            setActiveQuiz(quiz);
            setActiveTab('quizzes');
          }}
          onNotify={notify}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 ${
              toast.tone === 'success'
                ? 'bg-[#0F5C56] text-white border-[#0F5C56]'
                : toast.tone === 'warning'
                ? 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/50'
                : 'bg-[#1C2434] text-white border-[#1C2434]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
