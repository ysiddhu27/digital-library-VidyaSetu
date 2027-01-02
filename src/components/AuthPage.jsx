import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  School,
  Share2,
  ShieldCheck,
  Sparkles,
  User,
  WifiOff,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { GRADES } from '../data/libraryData';

export default function AuthPage({
  lang,
  onChangeLang,
  t,
  accounts,
  initialMode = 'signin',
  onSignIn,
  onSignUp,
  onContinueGuest,
}) {
  const [mode, setMode] = useState(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('student');
  const [grade, setGrade] = useState(8);
  const [schoolName, setSchoolName] = useState('GHS Tumakuru Rural');
  const [rememberOffline, setRememberOffline] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const a = t.auth;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setError('');
    const idClean = identifier.trim().toLowerCase();
    if (!idClean || !password) {
      setError(a.errMissingFields);
      return;
    }
    const found = accounts.find(
      (acc) => acc.identifier.toLowerCase() === idClean && acc.password === password
    );
    if (!found) {
      setError(a.errInvalidCredentials);
      return;
    }
    onSignIn(found);
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError(a.errNameRequired);
      return;
    }
    if (!identifier.trim()) {
      setError(a.errMissingFields);
      return;
    }
    if (password.length < 4) {
      setError(a.errPasswordShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(a.errPasswordMismatch);
      return;
    }
    const duplicate = accounts.some(
      (acc) => acc.identifier.toLowerCase() === identifier.trim().toLowerCase()
    );
    if (duplicate) {
      setError(a.errDuplicateAccount);
      return;
    }
    onSignUp({
      name: fullName.trim(),
      identifier: identifier.trim(),
      password,
      role,
      grade: Number(grade),
      school: schoolName.trim() || 'Government High School',
    });
  };

  const handleQuickDemo = (demoRole) => {
    const match = accounts.find((acc) => acc.role === demoRole) || accounts[0];
    onSignIn(match);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1C2434] flex flex-col">
      {/* Top Bar */}
      <header className="px-4 sm:px-8 py-4 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#0F5C56] flex items-center justify-center shadow-xs">
            <BookOpen className="w-5 h-5 text-[#FAF8F4]" />
          </div>
          <div className="leading-tight">
            <div className="font-extrabold text-lg tracking-tight text-[#0F5C56]">VidyaSetu</div>
            <div className="text-[11px] font-semibold text-[#5A6478]">{t.brandSubtitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-[#E7E2D8] bg-white p-0.5">
            <Globe className="w-3.5 h-3.5 text-[#5A6478] ml-1.5 mr-0.5 hidden sm:block" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                  lang === opt.code
                    ? 'bg-[#0F5C56] text-white'
                    : 'text-[#5A6478] hover:text-[#1C2434]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Split Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 pb-10 pt-2">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#E7E2D8] bg-white shadow-[0_20px_50px_-24px_rgba(15,92,86,0.22)]">
          {/* Left Mission Panel */}
          <div
            className="lg:col-span-5 p-7 sm:p-9 text-white flex flex-col justify-between gap-8 relative overflow-hidden"
            style={{
              background: 'linear-gradient(145deg, #0F5C56 0%, #0A433E 65%, #135E58 100%)',
            }}
          >
            <div className="space-y-4 relative">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
                {a.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
                {a.headline}
              </h1>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">{a.subhead}</p>
            </div>

            <div className="space-y-3.5 relative">
              {[
                { icon: WifiOff, title: a.feature1Title, desc: a.feature1Desc },
                { icon: Globe, title: a.feature2Title, desc: a.feature2Desc },
                { icon: ShieldCheck, title: a.feature3Title, desc: a.feature3Desc },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="flex items-start gap-3 p-3 rounded-2xl bg-white/10 border border-white/10"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#F59E0B]/20 text-[#FDE047] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{feat.title}</div>
                      <div className="text-[11px] text-white/75 leading-snug">{feat.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
            <div>
              {/* Mode Tabs */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FAF8F4] border border-[#E7E2D8] mb-6">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-[#0F5C56] text-white shadow-xs'
                      : 'text-[#5A6478] hover:text-[#1C2434]'
                  }`}
                >
                  {a.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-[#0F5C56] text-white shadow-xs'
                      : 'text-[#5A6478] hover:text-[#1C2434]'
                  }`}
                >
                  {a.signUp}
                </button>
              </div>

              {error && (
                <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              {mode === 'signin' ? (
                <form onSubmit={handleSignInSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#1C2434]">
                      {a.identifierLabel}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#5A6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={a.identifierPlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#1C2434]">{a.passwordLabel}</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#5A6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={a.passwordPlaceholder}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6478] hover:text-[#1C2434] cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <label className="inline-flex items-center gap-2 font-medium text-[#5A6478] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberOffline}
                        onChange={(e) => setRememberOffline(e.target.checked)}
                        className="accent-[#0F5C56]"
                      />
                      {a.rememberOffline}
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-bold text-[#0F5C56] hover:underline cursor-pointer"
                    >
                      {a.noAccount} {a.signUp}
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F5C56] text-white text-sm font-bold hover:bg-[#0B4843] transition cursor-pointer"
                  >
                    {a.signInBtn}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#1C2434]">{a.fullNameLabel}</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#5A6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={a.fullNamePlaceholder}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#1C2434]">{a.schoolLabel}</label>
                      <div className="relative">
                        <School className="w-4 h-4 text-[#5A6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={schoolName}
                          onChange={(e) => setSchoolName(e.target.value)}
                          placeholder={a.schoolPlaceholder}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Role & Grade */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#1C2434]">{a.roleLabel}</label>
                    <div className="grid grid-cols-3 gap-2">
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
                            onClick={() => setRole(item.id)}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                              active
                                ? 'bg-[#EAF4F2] border-[#0F5C56] text-[#0F5C56]'
                                : 'bg-white border-[#E7E2D8] text-[#5A6478]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#1C2434]">
                        {a.identifierLabel}
                      </label>
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={a.identifierPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                      />
                    </div>

                    {role === 'student' && (
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#1C2434]">{t.classLabel}</label>
                        <select
                          value={grade}
                          onChange={(e) => setGrade(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                        >
                          {GRADES.map((g) => (
                            <option key={g} value={g}>
                              {t.gradeLabel} {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#1C2434]">{a.passwordLabel}</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={a.passwordPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#1C2434]">
                        {a.confirmPasswordLabel}
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={a.passwordPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end text-xs">
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-bold text-[#0F5C56] hover:underline cursor-pointer"
                    >
                      {a.hasAccount} {a.signIn}
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F5C56] text-white text-sm font-bold hover:bg-[#0B4843] transition cursor-pointer"
                  >
                    {a.createAccountBtn}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Quick 1-Click Demo & Guest Footer */}
            <div className="pt-4 border-t border-[#F0ECE4] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A6478]">
                  {a.quickDemoTitle}
                </span>
                <button
                  type="button"
                  onClick={onContinueGuest}
                  className="text-xs font-bold text-[#D97706] hover:underline cursor-pointer"
                >
                  {a.guestMode} →
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('student')}
                  className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] hover:border-[#0F5C56]/40 hover:bg-[#EAF4F2] text-xs font-bold text-[#1C2434] transition cursor-pointer truncate"
                >
                  {t.roles.student}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('teacher')}
                  className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] hover:border-[#0F5C56]/40 hover:bg-[#EAF4F2] text-xs font-bold text-[#1C2434] transition cursor-pointer truncate"
                >
                  {t.roles.teacher}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] hover:border-[#0F5C56]/40 hover:bg-[#EAF4F2] text-xs font-bold text-[#1C2434] transition cursor-pointer truncate"
                >
                  {t.roles.admin}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
