import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Search,
  Sparkles,
} from 'lucide-react';
import { GRADES, SUBJECTS } from '../data/libraryData';

export default function ForumView({
  posts,
  role,
  t,
  onAskQuestion,
  onAddAnswer,
  onUpvotePost,
}) {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftSubject, setDraftSubject] = useState('Science');
  const [draftGrade, setDraftGrade] = useState(8);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [openReplyId, setOpenReplyId] = useState(null);

  const filtered = posts.filter((p) => {
    const matchSub = subjectFilter === 'All' || p.subject === subjectFilter;
    const matchQ =
      !query.trim() ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.body.toLowerCase().includes(query.toLowerCase());
    return matchSub && matchQ;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onAskQuestion({
      title: draftTitle.trim(),
      body: draftBody.trim() || 'Looking for a simple explanation with an example.',
      subject: draftSubject,
      grade: Number(draftGrade),
    });
    setDraftTitle('');
    setDraftBody('');
    setShowForm(false);
  };

  const handleReply = (postId) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    onAddAnswer(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    setOpenReplyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C2434]">{t.nav.forum}</h1>
          <p className="text-sm text-[#5A6478]">
            {role === 'teacher'
              ? 'Help government school students with clear, verified answers.'
              : 'Ask doubts from any chapter and get verified answers from teachers.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.askQuestion}
        </button>
      </div>

      {/* Ask Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#0F5C56]/30 rounded-2xl p-5 space-y-4 shadow-sm"
        >
          <h3 className="text-sm font-bold text-[#0F5C56] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            Post a New Doubt
          </h3>

          <input
            type="text"
            required
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="e.g., Why does ice float on water?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
          />

          <textarea
            rows={3}
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            placeholder="Share which chapter or step you got stuck on..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30 resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <select
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={draftGrade}
                onChange={(e) => setDraftGrade(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    Grade {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl border border-[#E7E2D8] text-xs font-semibold text-[#5A6478] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {t.submit}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Subject Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5A6478] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doubts by keyword..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E2D8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/25"
          />
        </div>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-white text-xs font-semibold text-[#1C2434]"
        >
          <option value="All">{t.allSubjects}</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {filtered.map((post) => (
          <article
            key={post.id}
            className="bg-white border border-[#E7E2D8] rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF4F2] text-[#0F5C56]">
                    {post.subject} · Grade {post.grade}
                  </span>
                  <span className="text-[11px] text-[#5A6478]">
                    {post.author} ({post.role}) · {post.time}
                  </span>
                  {post.pendingSync && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF3C7] text-[#92400E]">
                      Queued Offline
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-[#1C2434]">{post.title}</h3>
                <p className="text-sm text-[#5A6478] leading-relaxed">{post.body}</p>
              </div>

              <button
                type="button"
                onClick={() => onUpvotePost(post.id)}
                className="shrink-0 flex flex-col items-center justify-center w-12 py-2 rounded-xl border border-[#E7E2D8] hover:border-[#0F5C56]/40 hover:bg-[#EAF4F2] text-[#0F5C56] transition cursor-pointer"
              >
                <ThumbsUp className="w-4 h-4 mb-0.5" />
                <span className="text-xs font-bold">{post.upvotes}</span>
              </button>
            </div>

            {/* Answers */}
            {post.answers.length > 0 && (
              <div className="space-y-2.5 pt-3 border-t border-[#F0ECE4]">
                {post.answers.map((ans) => (
                  <div
                    key={ans.id}
                    className={`p-3.5 rounded-xl border ${
                      ans.verified
                        ? 'bg-[#EAF4F2]/60 border-[#0F5C56]/25'
                        : 'bg-[#FAF8F4] border-[#E7E2D8]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-[#1C2434]">{ans.author}</span>
                      <span className="text-[11px] text-[#5A6478]">
                        {ans.role} · {ans.time}
                      </span>
                      {ans.verified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F5C56] text-white text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Teacher
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#1F2937] leading-relaxed">{ans.text}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Answer Toggle */}
            <div className="pt-1">
              {openReplyId === post.id ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyDrafts[post.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Write a clear, helpful explanation..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0F5C56]/30"
                  />
                  <button
                    type="button"
                    onClick={() => handleReply(post.id)}
                    className="px-4 py-2 rounded-xl bg-[#0F5C56] text-white text-xs font-semibold hover:bg-[#0B4843] cursor-pointer"
                  >
                    {t.postAnswer}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenReplyId(post.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C56] hover:underline cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {post.answers.length === 0 ? 'Be the first to answer' : 'Add an answer'}
                </button>
              )}
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white border border-dashed border-[#D6CFC2] rounded-2xl">
            <p className="text-sm text-[#5A6478]">No matching doubts found. Ask the first question!</p>
          </div>
        )}
      </div>
    </div>
  );
}
