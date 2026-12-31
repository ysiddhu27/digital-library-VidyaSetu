import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  RotateCcw,
  XCircle,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export default function QuizCenter({
  quizzes,
  quizHistory,
  activeQuiz,
  onSelectQuiz,
  onFinishQuiz,
  onExitQuiz,
  t,
}) {
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  const resetRunner = () => {
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setShowSummary(false);
  };

  if (activeQuiz) {
    const q = activeQuiz.questions[qIndex];
    const total = activeQuiz.questions.length;
    const pct = Math.round(((qIndex + (selected !== null ? 1 : 0)) / total) * 100);

    const handleChoose = (idx) => {
      if (selected !== null) return;
      setSelected(idx);
      if (idx === q.answer) {
        setScore((s) => s + 1);
      }
    };

    const handleNext = () => {
      if (qIndex + 1 < total) {
        setQIndex((i) => i + 1);
        setSelected(null);
      } else {
        setShowSummary(true);
        onFinishQuiz(activeQuiz, score, total);
      }
    };

    if (showSummary) {
      const percent = Math.round((score / total) * 100);
      const passed = percent >= 60;
      return (
        <div className="max-w-xl mx-auto bg-white border border-[#E7E2D8] rounded-3xl p-8 text-center shadow-sm">
          <div
            className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
              passed ? 'bg-[#EAF4F2] text-[#0F5C56]' : 'bg-[#FEF3C7] text-[#D97706]'
            }`}
          >
            <Award className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#1C2434] mb-1">
            {passed ? 'Great job!' : 'Keep practicing!'}
          </h2>
          <p className="text-sm text-[#5A6478] mb-6">{activeQuiz.title}</p>

          <div className="inline-flex items-baseline gap-1 px-6 py-3 rounded-2xl bg-[#FAF8F4] border border-[#E7E2D8] mb-6">
            <span className="text-4xl font-extrabold text-[#0F5C56]">{score}</span>
            <span className="text-lg font-semibold text-[#5A6478]">/ {total}</span>
            <span className="ml-2 text-sm font-bold text-[#D97706]">({percent}%)</span>
          </div>

          <p className="text-xs text-[#5A6478] mb-6">
            {passed
              ? 'Mastery badge earned! Your score is saved locally and syncs automatically.'
              : 'Re-read the chapter summary and retry anytime to boost your mastery score.'}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetRunner}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F5C56] text-white text-sm font-semibold hover:bg-[#0B4843] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Quiz
            </button>
            <button
              type="button"
              onClick={() => {
                resetRunner();
                onExitQuiz();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E7E2D8] text-sm font-semibold text-[#1C2434] hover:bg-[#FAF8F4] cursor-pointer"
            >
              All Quizzes
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => {
              resetRunner();
              onExitQuiz();
            }}
            className="text-xs font-semibold text-[#5A6478] hover:text-[#0F5C56] cursor-pointer"
          >
            ← Back to Quizzes
          </button>
          <span className="text-xs font-bold text-[#0F5C56]">
            Question {qIndex + 1} of {total}
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-[#E7E2D8] overflow-hidden mb-6">
          <div
            className="h-full bg-[#0F5C56] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF4F2] text-[#0F5C56]">
              {activeQuiz.subject} · Grade {activeQuiz.grade}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-[#1C2434] leading-snug mb-6">
            {q.q}
          </h2>

          <div className="space-y-3">
            {q.options.map((opt, idx) => {
              const isCorrect = idx === q.answer;
              const isPicked = selected === idx;
              let cls =
                'border-[#E7E2D8] bg-[#FAF8F4]/50 hover:border-[#0F5C56]/50 hover:bg-[#EAF4F2]/40 text-[#1C2434]';
              if (selected !== null) {
                if (isCorrect) {
                  cls = 'border-[#0F5C56] bg-[#EAF4F2] text-[#0F5C56]';
                } else if (isPicked && !isCorrect) {
                  cls = 'border-rose-400 bg-rose-50 text-rose-800';
                } else {
                  cls = 'border-[#E7E2D8] opacity-60';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  disabled={selected !== null}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-semibold flex items-center justify-between gap-3 transition cursor-pointer ${cls}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-white border border-current/20 flex items-center justify-center text-xs font-bold shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </span>
                  {selected !== null && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#0F5C56] shrink-0" />
                  )}
                  {selected !== null && isPicked && !isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-6 p-4 rounded-2xl bg-[#FCF9F2] border border-[#E7E2D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#0F5C56] flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {selected === q.answer ? 'Spot on!' : 'Quick Explanation'}
                </p>
                <p className="text-xs text-[#5A6478] leading-relaxed">{q.explanation}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] cursor-pointer"
              >
                {qIndex + 1 < total ? 'Next' : 'Finish'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.quizzes}</h1>
          <p className="text-sm text-[#5A6478]">
            Self-paced chapter quizzes with instant explanations — works 100% offline.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
          <Award className="w-4 h-4 text-[#D97706]" />
          {quizHistory.length} quizzes completed
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quizzes.map((quiz) => {
          const attempts = quizHistory.filter((h) => h.quizId === quiz.id);
          const best = attempts.length
            ? Math.max(...attempts.map((a) => a.percent))
            : null;
          return (
            <div
              key={quiz.id}
              className="bg-white border border-[#E7E2D8] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#0F5C56]/40 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF4F2] text-[#0F5C56]">
                    {quiz.subject} · Grade {quiz.grade}
                  </span>
                  <span className="text-[11px] font-semibold text-[#5A6478] inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {quiz.durationMins} min
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#1C2434] mb-1">{quiz.title}</h3>
                <p className="text-xs text-[#5A6478]">
                  {quiz.questions.length} MCQs · Difficulty: {quiz.difficulty}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#F0ECE4]">
                {best !== null ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F5C56]">
                    <Award className="w-4 h-4 text-[#D97706]" />
                    Best: {best}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#5A6478]">
                    <BookOpen className="w-3.5 h-3.5" />
                    Not attempted yet
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    resetRunner();
                    onSelectQuiz(quiz);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] cursor-pointer"
                >
                  {best !== null ? 'Retry' : t.takeQuiz}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Attempts */}
      {quizHistory.length > 0 && (
        <div className="bg-white border border-[#E7E2D8] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#1C2434] mb-3">Recent Quiz Scores</h3>
          <div className="divide-y divide-[#F0ECE4]">
            {quizHistory.slice(0, 5).map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-[#1C2434]">{item.title}</span>
                  <span className="ml-2 text-[#5A6478]">{item.date}</span>
                </div>
                <span className="font-bold text-[#0F5C56]">
                  {item.score}/{item.total} ({item.percent}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
